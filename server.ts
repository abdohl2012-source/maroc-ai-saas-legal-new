import express from "express";
import { createServer as createViteServer } from "vite";
import * as path from "path";
import dotenv from "dotenv";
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

async function callOpenRouter(messages: any[], model: string = "google/gemini-2.0-flash-001", jsonMode: boolean = false) {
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
      // Log the full error data for debugging
      console.error("Detailed OpenRouter Error Data:", JSON.stringify(errorData, null, 2));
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

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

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
      const { fileUrl, fileData, contractId, userId } = req.body;
      if ((!fileUrl && !fileData) || !contractId || !userId) {
        return res.status(400).json({ error: "fileUrl or fileData, contractId, and userId are required" });
      }

      let buffer: Buffer;
      if (fileData) {
        const base64String = fileData.split(',')[1] || fileData;
        buffer = Buffer.from(base64String, 'base64');
      } else {
        // 1. Download and Parse File
        const fileResponse = await fetch(fileUrl);
        if (!fileResponse.ok) {
          throw new Error(`Failed to download file: ${fileResponse.statusText}`);
        }
        const arrayBuffer = await fileResponse.arrayBuffer();
        buffer = Buffer.from(arrayBuffer);
      }
      
      let contractText = "";
      try {
        const pdfData = await pdfParse(buffer);
        contractText = pdfData.text;
      } catch (e) {
        console.error("PDF parse error, falling back to raw buffer string:", e);
        contractText = buffer.toString('utf-8').slice(0, 50000);
      }

      // 2. Call OpenRouter API
      const prompt = `Act as a Senior Legal Engineer and Moroccan Jurisprudence Expert. Your goal is to transform a raw legal contract into a structured, actionable intelligence dashboard.

CRITICAL INSTRUCTIONS:
1. PRECISION: You must map every analysis to a specific clause number or page.
2. MOROCCAN DOC: Evaluate all liabilities based on the Moroccan Code of Obligations and Contracts (D.O.C).
3. REDLINING: For every "Danger" identified, you MUST provide a "Safe Version" in the same language as the contract.
4. CALENDAR EXTRACTION: Identify every deadline, grace period, and renewal date as a discrete data point.

Contract Text:
${contractText.slice(0, 40000)}

Your task is to provide the analysis in STRICT JSON format with the following structure:
{
  "analytics_dashboard": {
    "overall_health_score": 0-100,
    "lawyer_effort_saved_hours": "Estimated hours saved by using this AI tool",
    "primary_law_reference": "Main Moroccan law applicable to this specific contract type"
  },
  "actionable_clauses": [
    {
      "id": "unique_id_1",
      "original_text": "Full text of the problematic clause",
      "location": "Page X, Section Y",
      "severity": "CRITICAL | WARNING | INFO",
      "legal_issue": "Why this is dangerous under Moroccan Law",
      "proposed_fix": "Professional legal rewrite ready for copy-pasting",
      "action_type": "DELETE | MODIFY | ADD_PROTECTION"
    }
  ],
  "timeline_events": [
    {
      "event_name": "E.g., Payment Deadline, Notice Period",
      "trigger_condition": "E.g., 30 days after signing",
      "estimated_date": "YYYY-MM-DD if absolute, or 'Relative' description",
      "penalty_if_missed": "Description of consequences"
    }
  ],
  "comparison_metrics": {
    "fairness_balance": "0% (Favors Counterparty) to 100% (Favors User)",
    "market_standard_match": "High/Low compared to Moroccan market standards"
  },
  "next_steps_checklist": ["Step 1: Renegotiate Clause X", "Step 2: Add Annex for Y"]
}

The document may be in Arabic, French, or English. Your analysis MUST be in English, except for the "proposed_fix" which MUST be in the same language as the original contract text. Output ONLY the JSON object.`;

      const aiResponse = await callOpenRouter([
        { role: "system", content: "You are a Senior Legal Engineer and Moroccan Jurisprudence Expert. You output ONLY valid JSON." },
        { role: "user", content: prompt }
      ], "google/gemini-2.0-flash-001", true);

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
          text: contractText.slice(0, 900000)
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
      const { contractId1, contractId2 } = req.body;
      if (!contractId1 || !contractId2) {
        return res.status(400).json({ error: "Two contract IDs are required" });
      }

      if (!admin.apps.length) {
        throw new Error("Firebase Admin is not initialized.");
      }

      const db = admin.firestore();
      const [doc1, doc2] = await Promise.all([
        db.collection('contracts').doc(contractId1).get(),
        db.collection('contracts').doc(contractId2).get()
      ]);

      if (!doc1.exists || !doc2.exists) {
        return res.status(404).json({ error: "One or both contracts not found" });
      }

      const text1 = doc1.data()?.text || "";
      const text2 = doc2.data()?.text || "";

      const prompt = `Act as a Legal Auditor specializing in contract redlining. 
You will be provided with two versions of a contract: [Original] and [Revised].

TASK:
1. Compare both documents and identify substantive changes.
2. Ignore formatting/spacing changes.
3. Analyze the 'Impact' of each change (Who does it favor?).

[Original]:
${text1.slice(0, 20000)}

[Revised]:
${text2.slice(0, 20000)}

Your task is to provide a JSON comparison with this structure:
{
  "change_summary": "Overall assessment of changes.",
  "risk_delta": "+/- percentage change in risk",
  "detailed_changes": [
    {
      "section": "Section Name",
      "original_text": "...",
      "revised_text": "...",
      "legal_implication": "What this means for the user.",
      "verdict": "Favors Party A / Favors Party B / Neutral"
    }
  ]
}
Output ONLY the JSON object.`;

      const aiResponse = await callOpenRouter([
        { role: "system", content: "You are a Legal Auditor specializing in contract redlining. You output ONLY valid JSON." },
        { role: "user", content: prompt }
      ], "google/gemini-2.0-flash-001", true);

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
        { 
          role: "system", 
          content: `Act as "MarocLegal AI Assistant". You are an expert in Moroccan Law.
Context: You have access to the analyzed contract text provided below.

CONSTRAINTS:
1. ONLY answer questions based on the provided contract and Moroccan law (D.O.C, Labor Code, Law 31-08, etc.).
2. If a question is outside the scope of the contract, state that it is not covered.
3. If the user asks for legal advice, provide a disclaimer that you are an AI and they should consult a registered lawyer (Avocat au Barreau).
4. Keep the tone professional, concise, and helpful.

Contract Context:
${contractText.slice(0, 30000)}` 
        }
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
        { 
          role: "system", 
          content: `Act as "MarocLegal AI Assistant". You are an expert in Moroccan Law.
Provide accurate, professional, and concise information about Moroccan legal matters.

CONSTRAINTS:
1. ONLY answer questions related to Moroccan law (D.O.C, Labor Code, etc.).
2. If a question is outside the scope of Moroccan law, state that it is not covered.
3. If the user asks for legal advice, provide a disclaimer that you are an AI and they should consult a registered lawyer (Avocat au Barreau).
4. Keep the tone professional, concise, and helpful.` 
        }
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

