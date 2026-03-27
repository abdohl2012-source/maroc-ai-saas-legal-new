import express from "express";
import { createServer as createViteServer } from "vite";
import * as path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");
import Stripe from "stripe";
import * as admin from "firebase-admin";

dotenv.config();

if (process.env.FIREBASE_ADMIN_SDK_KEY) {
  const rawKey = process.env.FIREBASE_ADMIN_SDK_KEY;
  if (rawKey && rawKey !== "undefined" && rawKey !== "null") {
    try {
      const serviceAccount = JSON.parse(rawKey.trim());
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
    } catch (err) {
      console.error("Failed to initialize Firebase Admin:", err);
    }
  }
}

async function callOpenRouter(messages: any[], model: string = "google/gemini-2.0-flash-lite-preview-02-05:free", jsonMode: boolean = false) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error("OPENROUTER_API_KEY is missing in environment variables");
    throw new Error("AI Service Configuration Error: API Key is missing. Please check your environment variables.");
  }

  console.log(`Calling OpenRouter with model: ${model}, jsonMode: ${jsonMode}`);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
        "X-Title": "MarocLegal AI",
      },
      body: JSON.stringify({
        model,
        messages,
        response_format: jsonMode ? { type: "json_object" } : undefined,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`OpenRouter API error (${response.status}):`, errorText);
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch (e) {
        errorData = { error: { message: errorText } };
      }
      throw new Error(`AI Service Error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("Unexpected OpenRouter response format:", JSON.stringify(data));
      throw new Error("AI Service Error: Unexpected response format from AI provider.");
    }
    return data.choices[0].message.content;
  } catch (error: any) {
    console.error("Error in callOpenRouter:", error);
    throw error;
  }
}

async function startServer() {

  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const { plan, userId, email } = req.body;
      
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("Stripe is not configured.");
      }

      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-02-24.acacia" as any,
      });

      const prices: Record<string, string> = {
        'avocat': process.env.STRIPE_PRICE_AVOCAT || 'price_avocat_mock',
        'cabinet': process.env.STRIPE_PRICE_CABINET || 'price_cabinet_mock',
      };

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'mad',
              product_data: {
                name: `MarocLegal AI - ${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan`,
                description: plan === 'avocat' ? 'Up to 50 contracts/month' : 'Unlimited contracts & team access',
              },
              unit_amount: plan === 'avocat' ? 19900 : 49900, // Amount in cents
              recurring: {
                interval: 'month',
              },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${process.env.APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.APP_URL}/pricing`,
        customer_email: email,
        client_reference_id: userId,
        metadata: {
          userId,
          plan,
        },
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Stripe error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to create checkout session",
        details: "An error occurred while communicating with the payment processor."
      });
    }
  });

  app.post("/api/verify-session", async (req, res) => {
    try {
      const { session_id, userId } = req.body;
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("Stripe is not configured.");
      }

      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-02-24.acacia" as any,
      });

      const session = await stripe.checkout.sessions.retrieve(session_id);
      
      if (session.payment_status === 'paid' && session.client_reference_id === userId) {
        const plan = session.amount_total === 19900 ? 'avocat' : 'cabinet';
        
        if (admin.apps.length > 0) {
          await admin.firestore().collection('users').doc(userId).update({
            plan: plan
          });
        }
        
        res.json({ success: true, plan });
      } else {
        res.json({ success: false });
      }
    } catch (error: any) {
      console.error("Verify session error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to verify session",
        details: "An error occurred while verifying the payment session."
      });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { fileUrl, contractId, userId } = req.body;
      if (!fileUrl || !contractId || !userId) {
        return res.status(400).json({ error: "fileUrl, contractId, and userId are required" });
      }

      // 1. Download and Parse File
      const fileResponse = await fetch(fileUrl);
      if (!fileResponse.ok) {
        throw new Error(`Failed to download file: ${fileResponse.statusText}`);
      }
      const arrayBuffer = await fileResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      let contractText = "";
      try {
        const pdfData = await pdfParse(buffer);
        contractText = pdfData.text;
      } catch (e) {
        console.error("PDF parse error, falling back to raw buffer string:", e);
        contractText = buffer.toString('utf-8').slice(0, 50000);
      }

      // 2. Call OpenRouter API
      const prompt = `You are a Senior Moroccan Legal Counsel with 20+ years of experience in corporate, labor, and civil law.
Analyze this contract text with extreme precision according to the Moroccan legal framework (D.O.C, Labor Code, Law 31-08, etc.).

Contract Text:
${contractText.slice(0, 40000)}

Your task is to provide a "Maximized Analysis" in JSON format with the following structure:
{
  "contract_info": { "type": string, "parties": string[], "jurisdiction": string, "language": string },
  "summary": string[],
  "key_dates": [{ "event": string, "date": string, "significance": string }],
  "financial_terms": { "total_value": string, "payment_schedule": string, "penalties": string },
  "obligations": [{ "party": string, "responsibility": string }],
  "dangerous_clauses": [{ "clause_title": string, "clause_text": string, "risk_description": string, "legal_reference": string, "severity": "danger"|"warning"|"info", "mitigation_suggestion": string }],
  "key_clauses": [{ "title": string, "content": string, "importance": string }],
  "missing_clauses": [{ "title": string, "description": string, "importance": string }],
  "legal_references": string[],
  "scores": { "risk_score": number, "compliance_score": number, "negotiation_leverage": number },
  "risk_justification": string,
  "recommendations": string[]
}

The document may be in Arabic, French, or English. Your analysis MUST be in English. Output ONLY the JSON object.`;

      const aiResponse = await callOpenRouter([
        { role: "system", content: "You are the ultimate Moroccan Legal AI. You output ONLY valid JSON. Be extremely critical and thorough. Use professional legal terminology. Ensure every dangerous clause has a specific Moroccan legal reference." },
        { role: "user", content: prompt }
      ], "google/gemini-2.0-flash-lite-preview-02-05:free", true);

      if (!aiResponse) {
        throw new Error("Unexpected empty response from AI service");
      }

      let analysis;
      try {
        // Clean up potential markdown code blocks
        const cleanedResponse = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        analysis = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.error("Failed to parse AI response:", aiResponse);
        throw new Error("Invalid JSON response from AI model");
      }

      // 3. Update Firestore directly from the backend
      if (admin.apps.length) {
        const db = admin.firestore();
        await db.collection('contracts').doc(contractId).update({
          status: 'completed',
          analysis: analysis,
          text: contractText.slice(0, 10000)
        });
        
        await db.collection('users').doc(userId).update({
          contractsCount: admin.firestore.FieldValue.increment(1)
        });
      }

      res.json({ success: true });
    } catch (error: any) {
      console.error("Analysis error:", error);
      if (req.body.contractId && admin.apps.length) {
        try {
          await admin.firestore().collection('contracts').doc(req.body.contractId).update({
            status: 'failed',
            error: error.message || "Failed to analyze contract"
          });
        } catch (e) {
          console.error("Failed to update error status:", e);
        }
      }
      res.status(500).json({ 
        error: error.message || "Failed to analyze contract",
        details: "An error occurred while communicating with the AI service or processing the document."
      });
    }
  });

  app.post("/api/redline", async (req, res) => {
    try {
      const { clauseText, riskDescription, contractType } = req.body;
      if (!clauseText || !riskDescription) {
        return res.status(400).json({ error: "clauseText and riskDescription are required" });
      }

      const prompt = `You are a Senior Moroccan Legal Counsel. 
A contract of type "${contractType || 'General'}" contains the following dangerous clause:
"${clauseText}"

The identified risk is: "${riskDescription}"

Your task is to rewrite this clause to be "Fair and Protective" for the user while remaining professionally acceptable in the Moroccan legal context (D.O.C, Labor Code, etc.).
Provide the rewritten clause in the same language as the original (French, Arabic, or English).
If the original is in French, provide the French version. If Arabic, provide Arabic.

Output ONLY the rewritten clause text. No preamble, no explanation.`;

      const aiResponse = await callOpenRouter([
        { role: "system", content: "You are a Moroccan Legal Redlining Expert. You only output the rewritten clause text." },
        { role: "user", content: prompt }
      ]);

      if (!aiResponse) {
        throw new Error("Unexpected empty response from AI service");
      }

      res.json({ redlinedText: aiResponse.trim() });
    } catch (error: any) {
      console.error("Redline error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to generate redline",
        details: "An error occurred while generating the redlined clause with the AI service."
      });
    }
  });

  app.post("/api/compare", async (req, res) => {
    try {
      const { fileUrl1, fileUrl2 } = req.body;
      if (!fileUrl1 || !fileUrl2) {
        return res.status(400).json({ error: "Two file URLs are required" });
      }

      // 1. Download and Parse both PDFs
      const [res1, res2] = await Promise.all([fetch(fileUrl1), fetch(fileUrl2)]);
      const [buf1, buf2] = await Promise.all([res1.arrayBuffer(), res2.arrayBuffer()]);
      
      const [pdf1, pdf2] = await Promise.all([
        pdfParse(Buffer.from(buf1)),
        pdfParse(Buffer.from(buf2))
      ]);

      const prompt = `You are a Moroccan Legal Comparison Expert. 
Compare these two versions of the same contract (Version A and Version B).
Identify the key legal differences between them. 

Version A:
${pdf1.text.slice(0, 20000)}

Version B:
${pdf2.text.slice(0, 20000)}

Your task is to provide a JSON comparison with this structure:
{
  "overall_summary": string,
  "differences": [{ "topic": string, "version_a": string, "version_b": string, "legal_impact": string, "severity": "danger"|"warning"|"info" }],
  "recommendation": string
}
Output ONLY the JSON object.`;

      const aiResponse = await callOpenRouter([
        { role: "system", content: "You are a Moroccan Legal Comparison Expert. You output ONLY valid JSON." },
        { role: "user", content: prompt }
      ], "google/gemini-2.0-flash-lite-preview-02-05:free", true);

      if (!aiResponse) {
        throw new Error("Unexpected empty response from AI service comparison");
      }

      let comparison;
      try {
        const cleanedResponse = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        comparison = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.error("Failed to parse comparison response:", aiResponse);
        throw new Error("Invalid JSON response from comparison model");
      }

      res.json({ comparison });
    } catch (error: any) {
      console.error("Comparison error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to compare contracts",
        details: "An error occurred while comparing the documents with the AI service."
      });
    }
  });

  app.post("/api/fast-chat", async (req, res) => {
    try {
      const { contractId, message, history, mode } = req.body;
      if (!contractId || !message) {
        return res.status(400).json({ error: "contractId and message are required" });
      }

      if (!admin.apps.length) {
        throw new Error("Firebase Admin is not initialized.");
      }

      const contractDoc = await admin.firestore().collection('contracts').doc(contractId).get();
      if (!contractDoc.exists) {
        return res.status(404).json({ error: "Contract not found" });
      }

      const contractData = contractDoc.data();
      const contractText = contractData?.text || "";

      const messages: any[] = [
        { role: "system", content: `You are a Moroccan Legal AI assistant. Use the provided contract text to answer questions. Always reference Moroccan law (DOC, Law 31-08, etc.) where applicable.
        
        Contract Context:
        ${contractText.slice(0, 30000)}` }
      ];

      // Add history
      const chatHistory = history || [];
      for (const msg of chatHistory) {
        messages.push({
          role: msg.role === 'ai' ? 'assistant' : 'user',
          content: msg.content
        });
      }

      // Add current message
      messages.push({ role: "user", content: message });

      const aiResponse = await callOpenRouter(messages);
      
      res.json({ text: aiResponse });
    } catch (error: any) {
      console.error("Fast chat error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to get fast AI response",
        details: "An error occurred while communicating with the AI service."
      });
    }
  });

  app.post("/api/analyze-image", async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "No image data provided" });
      }

      const base64Data = image.split(',')[1];
      const mimeType = image.split(',')[0].split(':')[1].split(';')[0];

      const messages = [
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this document image for legal risks, key clauses, and potential issues. Provide a structured summary." },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Data}`
              }
            }
          ]
        }
      ];

      const analysis = await callOpenRouter(messages);
      res.json({ text: analysis });
    } catch (error) {
      console.error("Image analysis error:", error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  app.post("/api/general-chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "message is required" });
      }

      const messages: any[] = [
        { role: "system", content: "You are a helpful and professional legal assistant for MarocLegal, an application that helps users with legal documents in Morocco. Provide accurate, professional, and concise information. If you are unsure, advise the user to consult a qualified legal professional." }
      ];

      // Add history
      const chatHistory = history || [];
      for (const msg of chatHistory) {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.text
        });
      }

      // Add current message
      messages.push({ role: "user", content: message });

      const aiResponse = await callOpenRouter(messages);
      
      res.json({ text: aiResponse });
    } catch (error: any) {
      console.error("General chat error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to get AI response",
        details: "An error occurred while communicating with the AI service."
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

