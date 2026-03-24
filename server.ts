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

function getGeminiAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in your .env file.");
  }
  return new GoogleGenAI({ apiKey });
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

      // 1. Download File
      const fileResponse = await fetch(fileUrl);
      if (!fileResponse.ok) {
        throw new Error(`Failed to download file: ${fileResponse.statusText}`);
      }
      const contentType = fileResponse.headers.get("content-type") || "application/pdf";
      const arrayBuffer = await fileResponse.arrayBuffer();
      const base64Data = Buffer.from(arrayBuffer).toString('base64');

      // 2. Call Gemini API with native file support
      const ai = getGeminiAI();

      const prompt = `You are a Senior Moroccan Legal Counsel with 20+ years of experience in corporate, labor, and civil law.
Analyze this document (PDF or Image) with extreme precision according to the Moroccan legal framework, specifically:
- Dahir des Obligations et des Contrats (D.O.C)
- Moroccan Labor Code (Code du Travail)
- Law 31-08 (Consumer Protection)
- Moroccan Commercial Code (Code de Commerce)
- Law 17-95 (Sociétés Anonymes) and Law 5-96 (Other Companies)

Your task is to provide a "Maximized Analysis" that includes:
1. A high-level executive summary.
2. Identification of the contract type and parties.
3. A list of key dates and deadlines found in the text.
4. A detailed breakdown of dangerous or unfair clauses with specific legal references to Moroccan articles.
5. A list of CRITICAL MISSING CLAUSES that should be included to protect the user's interests under Moroccan law.
6. An overall risk score (0-10), compliance score (0-100%), and negotiation leverage (0-10).
7. Strategic recommendations for negotiation.
8. Financial terms and obligations.
9. A list of the most important clauses found in the contract for quick review.
10. A list of all Moroccan legal references cited in the analysis.

The document may be in Arabic, French, or English. Your analysis MUST be in English.
`;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            inlineData: {
              mimeType: contentType,
              data: base64Data
            }
          },
          { text: prompt }
        ],
        config: {
          systemInstruction: "You are the ultimate Moroccan Legal AI. You output ONLY valid JSON. Be extremely critical and thorough. Use professional legal terminology. Ensure every dangerous clause has a specific Moroccan legal reference.",
          temperature: 0.1,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              contract_info: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  parties: { type: Type.ARRAY, items: { type: Type.STRING } },
                  jurisdiction: { type: Type.STRING },
                  language: { type: Type.STRING }
                },
                required: ["type", "parties", "jurisdiction", "language"]
              },
              summary: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              key_dates: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    event: { type: Type.STRING },
                    date: { type: Type.STRING },
                    significance: { type: Type.STRING }
                  },
                  required: ["event", "date", "significance"]
                }
              },
              financial_terms: {
                type: Type.OBJECT,
                properties: {
                  total_value: { type: Type.STRING },
                  payment_schedule: { type: Type.STRING },
                  penalties: { type: Type.STRING }
                }
              },
              obligations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    party: { type: Type.STRING },
                    responsibility: { type: Type.STRING }
                  }
                }
              },
              dangerous_clauses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    clause_title: { type: Type.STRING },
                    clause_text: { type: Type.STRING },
                    risk_description: { type: Type.STRING },
                    legal_reference: { type: Type.STRING },
                    severity: { type: Type.STRING, enum: ["danger", "warning", "info"] },
                    mitigation_suggestion: { type: Type.STRING }
                  },
                  required: ["clause_title", "clause_text", "risk_description", "legal_reference", "severity", "mitigation_suggestion"]
                }
              },
              key_clauses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    content: { type: Type.STRING },
                    importance: { type: Type.STRING }
                  }
                }
              },
              missing_clauses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    importance: { type: Type.STRING }
                  },
                  required: ["title", "description", "importance"]
                }
              },
              legal_references: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              scores: {
                type: Type.OBJECT,
                properties: {
                  risk_score: { type: Type.NUMBER },
                  compliance_score: { type: Type.NUMBER },
                  negotiation_leverage: { type: Type.NUMBER }
                },
                required: ["risk_score", "compliance_score", "negotiation_leverage"]
              },
              risk_justification: { type: Type.STRING },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["contract_info", "summary", "key_dates", "dangerous_clauses", "missing_clauses", "scores", "risk_justification", "recommendations"]
          }
        }
      });

      const jsonStr = aiResponse.text;
      if (!jsonStr) {
        throw new Error("Unexpected empty response from Gemini");
      }

      let analysis;
      try {
        analysis = JSON.parse(jsonStr);
      } catch (parseError) {
        console.error("Failed to parse AI response:", jsonStr);
        throw new Error("Invalid JSON response from AI model");
      }

      // 3. Update Firestore directly from the backend
      if (admin.apps.length) {
        const db = admin.firestore();
        await db.collection('contracts').doc(contractId).update({
          status: 'completed',
          analysis: analysis,
          text: "PDF Content Analyzed Natively"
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

      const ai = getGeminiAI();
      const prompt = `You are a Senior Moroccan Legal Counsel. 
A contract of type "${contractType || 'General'}" contains the following dangerous clause:
"${clauseText}"

The identified risk is: "${riskDescription}"

Your task is to rewrite this clause to be "Fair and Protective" for the user while remaining professionally acceptable in the Moroccan legal context (D.O.C, Labor Code, etc.).
Provide the rewritten clause in the same language as the original (French, Arabic, or English).
If the original is in French, provide the French version. If Arabic, provide Arabic.

Output ONLY the rewritten clause text. No preamble, no explanation.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          systemInstruction: "You are a Moroccan Legal Redlining Expert. You only output the rewritten clause text.",
          temperature: 0.2,
        }
      });

      const jsonStr = response.text;
      if (!jsonStr) {
        throw new Error("Unexpected empty response from Gemini");
      }

      res.json({ redlinedText: jsonStr });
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

      // 1. Download both PDFs
      const [res1, res2] = await Promise.all([fetch(fileUrl1), fetch(fileUrl2)]);
      const [buf1, buf2] = await Promise.all([res1.arrayBuffer(), res2.arrayBuffer()]);
      const base64_1 = Buffer.from(buf1).toString('base64');
      const base64_2 = Buffer.from(buf2).toString('base64');

      const ai = getGeminiAI();
      const prompt = `You are a Moroccan Legal Comparison Expert. 
Compare these two versions of the same contract (Version A and Version B).
Identify the key legal differences between them. 
Focus on:
- Changes in liability and indemnity.
- Changes in payment terms or amounts.
- Changes in termination rights.
- Changes in notice periods.
- Any "hidden" traps introduced in Version B.

Explain the "Legal Impact" of each change for the user under Moroccan law.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          { inlineData: { mimeType: "application/pdf", data: base64_1 } },
          { inlineData: { mimeType: "application/pdf", data: base64_2 } },
          { text: prompt }
        ],
        config: {
          systemInstruction: "You are a Moroccan Legal Comparison Expert. You output ONLY valid JSON.",
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overall_summary: { type: Type.STRING },
              differences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    topic: { type: Type.STRING },
                    version_a: { type: Type.STRING },
                    version_b: { type: Type.STRING },
                    legal_impact: { type: Type.STRING },
                    severity: { type: Type.STRING, enum: ["danger", "warning", "info"] }
                  },
                  required: ["topic", "version_a", "version_b", "legal_impact", "severity"]
                }
              },
              recommendation: { type: Type.STRING }
            },
            required: ["overall_summary", "differences", "recommendation"]
          }
        }
      });

      const jsonStr = response.text;
      if (!jsonStr) {
        throw new Error("Unexpected empty response from Gemini comparison");
      }

      let comparison;
      try {
        comparison = JSON.parse(jsonStr);
      } catch (parseError) {
        console.error("Failed to parse comparison response:", jsonStr);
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

      const isThinking = mode === 'thinking';
      const modelName = isThinking ? "gemini-3.1-pro-preview" : "gemini-3.1-flash-lite-preview";

      if (!admin.apps.length) {
        throw new Error("Firebase Admin is not initialized.");
      }

      const contractDoc = await admin.firestore().collection('contracts').doc(contractId).get();
      if (!contractDoc.exists) {
        return res.status(404).json({ error: "Contract not found" });
      }

      const contractData = contractDoc.data();
      const fileUrl = contractData?.fileUrl;

      if (!fileUrl) {
        throw new Error("Contract file URL not found");
      }

      // Download file for context
      const fileResponse = await fetch(fileUrl);
      const contentType = fileResponse.headers.get("content-type") || "application/pdf";
      const arrayBuffer = await fileResponse.arrayBuffer();
      const base64Data = Buffer.from(arrayBuffer).toString('base64');

      const ai = getGeminiAI();

      const contents: any[] = [];
      
      // Add the document as the first user message context
      contents.push({
        role: 'user',
        parts: [
          { inlineData: { mimeType: contentType, data: base64Data } },
          { text: "Here is the contract document for our reference." }
        ]
      });
      contents.push({
        role: 'model',
        parts: [{ text: "Understood. I have reviewed the document. How can I help you?" }]
      });

      // Add history
      const chatHistory = history || [];
      for (const msg of chatHistory) {
        contents.push({
          role: msg.role === 'ai' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      }

      // Add current message
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: modelName,
        contents: contents,
        config: {
          systemInstruction: `You are a Moroccan Legal AI assistant. You are helping a user understand a specific contract.
          Use the provided contract document to answer their questions. 
          If the question is not related to the contract, politely steer them back.
          Always reference Moroccan law (DOC, Law 31-08, etc.) where applicable.
          ${isThinking ? 'Take your time to think deeply and provide a very thorough, high-level legal analysis.' : 'Provide FAST, concise, and accurate responses.'}`,
          thinkingConfig: isThinking ? { thinkingLevel: ThinkingLevel.HIGH } : undefined,
        }
      });
      
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Fast chat error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to get fast AI response",
        details: "An error occurred while communicating with the AI service."
      });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { contractId, message, history } = req.body;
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

      const ai = getGeminiAI();

      const chat = ai.chats.create({
        model: "gemini-3.1-pro-preview",
        config: {
          systemInstruction: `You are a Moroccan Legal AI assistant. You are helping a user understand a specific contract.
          Use the provided contract text to answer their questions. 
          If the question is not related to the contract, politely steer them back.
          Always reference Moroccan law (DOC, Law 31-08, etc.) where applicable.
          
          Contract Context:
          ${contractText.slice(0, 30000)} // Limit context size
          `,
        }
      });

      // Convert history to Gemini format if needed, but for simplicity we'll just send the message
      // or use the chat history if provided.
      const response = await chat.sendMessage({ message });
      
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Chat error:", error);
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

