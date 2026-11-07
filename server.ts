import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '20mb' }));

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Route 1: Voice Command & Stock Entry Parsing
app.post('/api/gemini/parse-voice', async (req, res) => {
  try {
    const { transcript } = req.body;
    if (!transcript || typeof transcript !== 'string') {
      return res.status(400).json({ error: 'Valid speech transcript is required' });
    }

    if (!ai) {
      // Fallback rule-based parsing if no API key is provided
      const lower = transcript.toLowerCase();
      const isSale = lower.includes('sold') || lower.includes('sale') || lower.includes('sell') || lower.includes('bika');
      const isCredit = lower.includes('credit') || lower.includes('udhaar') || lower.includes('khata');
      const quantityMatch = transcript.match(/(\d+)\s*(packet|packets|kg|gm|piece|pieces|bottle|pouch)?/i);
      const qty = quantityMatch ? parseInt(quantityMatch[1], 10) : 1;
      const unit = quantityMatch && quantityMatch[2] ? quantityMatch[2] : 'pcs';

      return res.json({
        success: true,
        data: {
          action: isCredit ? 'udhaar_entry' : isSale ? 'quick_sale' : 'stock_in',
          items: [
            {
              productName: transcript.replace(/(add|sold|in stock|packet|kg|pieces|\d+)/gi, '').trim() || 'Scanned Item',
              quantity: qty,
              unit,
              estimatedPrice: 50,
            },
          ],
          notes: transcript,
          parsedConfidence: 0.82,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `You are an AI assistant for Indian local grocery (Kirana) store owners.
A shopkeeper said the following spoken command in English, Hindi, or Hinglish: "${transcript}".
Extract the intent into structured JSON.
Possible actions:
- 'stock_in' (adding inventory / supplier purchase)
- 'quick_sale' (recording a customer sale)
- 'udhaar_entry' (recording customer credit/khata debt)
- 'reorder' (making a distributor reorder list)

Extract products with name, quantity, unit (kg, gm, packets, pcs, liter), estimated MRP/price if mentioned, customer name if udhaar.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            action: {
              type: Type.STRING,
              description: "One of: 'stock_in', 'quick_sale', 'udhaar_entry', 'reorder'",
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productName: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unit: { type: Type.STRING },
                  estimatedPrice: { type: Type.NUMBER },
                },
                required: ['productName', 'quantity'],
              },
            },
            customerName: { type: Type.STRING },
            summary: { type: Type.STRING },
          },
          required: ['action', 'items', 'summary'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error('Gemini Voice parse error:', error);
    return res.status(500).json({ error: error?.message || 'Failed to parse voice command' });
  }
});

// Route 2: Invoice / Wholesale Bill OCR Parsing
app.post('/api/gemini/parse-invoice', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg' } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'imageBase64 is required' });
    }

    if (!ai) {
      // Mock realistic supplier invoice parse for instant preview
      return res.json({
        success: true,
        data: {
          supplierName: 'Metro Cash & Carry / Gupta FMCG Distributors',
          invoiceNumber: 'INV-2026-9812',
          invoiceDate: new Date().toISOString().split('T')[0],
          totalAmount: 4850,
          gstAmount: 242.5,
          items: [
            {
              productName: 'Maggi 2-Minute Masala Noodles (70g pack of 24)',
              barcode: '8901058852312',
              batchNumber: 'MG-2026-B8',
              quantity: 24,
              costPrice: 11.5,
              mrp: 14.0,
              expiryDate: '2027-02-15',
            },
            {
              productName: 'Tata Salt Vacuum Evaporated 1kg',
              barcode: '8904043901005',
              batchNumber: 'TS-JAN-04',
              quantity: 20,
              costPrice: 22.0,
              mrp: 28.0,
              expiryDate: '2028-06-30',
            },
            {
              productName: 'Amul Butter 500g Carton',
              barcode: '8901262010041',
              batchNumber: 'AB-9921',
              quantity: 10,
              costPrice: 248.0,
              mrp: 275.0,
              expiryDate: '2026-12-10',
            },
          ],
        },
      });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: `Analyze this wholesale supplier purchase bill or invoice image for an Indian Kirana/grocery store.
Extract:
- Supplier/Distributor name
- Invoice number & date
- Total amount & GST/tax
- List of line items: product name, approximate barcode/EAN if present, batch number, quantity purchased, cost price, suggested retail price (MRP), and expiration date (YYYY-MM-DD format).`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            supplierName: { type: Type.STRING },
            invoiceNumber: { type: Type.STRING },
            invoiceDate: { type: Type.STRING },
            totalAmount: { type: Type.NUMBER },
            gstAmount: { type: Type.NUMBER },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productName: { type: Type.STRING },
                  barcode: { type: Type.STRING },
                  batchNumber: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  costPrice: { type: Type.NUMBER },
                  mrp: { type: Type.NUMBER },
                  expiryDate: { type: Type.STRING },
                },
                required: ['productName', 'quantity', 'costPrice', 'mrp'],
              },
            },
          },
          required: ['supplierName', 'items', 'totalAmount'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error('Gemini Invoice OCR parse error:', error);
    return res.status(500).json({ error: error?.message || 'Failed to parse invoice image' });
  }
});

// Vite Middleware mounting for full-stack dev and static serve in production
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`KiranaPro server running on http://localhost:${PORT}`);
  });
}

startServer();
