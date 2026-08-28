import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;
const server = http.createServer(app);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Server-side Gemini AI setup with resilience and fallback
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Resilient AI generation with retry and multi-model fallbacks (handles 503 / 429 gracefully)
async function callGeminiWithResilience(prompt: string): Promise<string | null> {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  const ai = getGeminiClient();
  const candidateModels = ["gemini-3.7-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite"];

  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });
        const text = response.text?.trim();
        if (text) {
          return text;
        }
      } catch (err: any) {
        const isTransient =
          err?.status === "UNAVAILABLE" ||
          err?.code === 503 ||
          err?.status === 503 ||
          err?.message?.includes("503") ||
          err?.message?.includes("high demand") ||
          err?.message?.includes("RESOURCE_EXHAUSTED") ||
          err?.code === 429;

        console.warn(`[Goftegoo AI] Model ${model} attempt ${attempt + 1} encountered: ${err?.message || err}`);

        if (isTransient && attempt === 0) {
          // brief exponential backoff before retry
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
        // Break out of inner attempt loop to try next fallback model
        break;
      }
    }
  }

  return null;
}

// WebSocket Server for Real-Time Online Transport
const wss = new WebSocketServer({ server, path: "/ws" });
const connectedClients = new Map<string, WebSocket>();

function safeWsSend(ws: WebSocket | undefined, data: any): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(typeof data === "string" ? data : JSON.stringify(data));
    } catch (err) {
      console.warn("Server WS send error:", err);
    }
  }
}

wss.on("connection", (ws: WebSocket) => {
  let authenticatedUserId: string | null = null;

  ws.on("message", (rawMessage: string) => {
    try {
      const data = JSON.parse(rawMessage.toString());
      if (data.type === "AUTH") {
        authenticatedUserId = data.userId;
        if (authenticatedUserId) {
          connectedClients.set(authenticatedUserId, ws);
          safeWsSend(ws, { type: "AUTH_ACK", status: "ok", userId: authenticatedUserId });
        }
      } else if (data.type === "CHAT_MESSAGE") {
        const targetUserId = data.recipientId;
        if (targetUserId && connectedClients.has(targetUserId)) {
          const targetWs = connectedClients.get(targetUserId);
          safeWsSend(targetWs, {
            type: "INCOMING_MESSAGE",
            message: data.message,
          });
        }
        // Echo delivery confirmation back to sender
        safeWsSend(ws, {
          type: "DELIVERY_RECEIPT",
          messageId: data.message?.id,
          status: targetUserId && connectedClients.has(targetUserId) ? "delivered" : "sent",
          timestamp: Date.now(),
        });
      } else if (data.type === "PING") {
        safeWsSend(ws, { type: "PONG", timestamp: Date.now() });
      }
    } catch (err) {
      console.error("WS Message error:", err);
    }
  });

  ws.on("close", () => {
    if (authenticatedUserId) {
      connectedClients.delete(authenticatedUserId);
    }
  });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Goftegoo-Core",
    onlineUsersCount: connectedClients.size,
    timestamp: Date.now(),
    transportsSupported: ["OnlineWebSocket", "LocalNetworkLAN", "NearbyP2PWebRTC", "FutureMesh"],
  });
});

// AI Translation Endpoint
app.post("/api/ai/translate", async (req, res) => {
  try {
    const { text, targetLang = "Persian / Dari (دری / فارسی)" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const prompt = `You are the linguistic translator for Goftegoo (گفتگو), a premier Afghan communication app.
Translate the following message accurately into ${targetLang}.
Preserve Afghan cultural nuances, colloquial tone, and formatting. Output ONLY the translated text without commentary or prefixes.

Message to translate:
"""${text}"""`;

    const generatedText = await callGeminiWithResilience(prompt);
    const translatedText = generatedText || `[ترجمه]: ${text}`;
    
    res.json({ translatedText, targetLang, status: generatedText ? "ok" : "fallback" });
  } catch (error: any) {
    console.warn("AI Translation fallback caught:", error?.message || error);
    res.json({
      translatedText: `[ترجمه]: ${req.body?.text || ""}`,
      targetLang: req.body?.targetLang || "Persian / Dari",
      status: "fallback",
    });
  }
});

// AI Message Rewrite / Tone / Summarizer Endpoint
app.post("/api/ai/process", async (req, res) => {
  const { action, text } = req.body;
  try {
    if (!text && action !== "summarize_thread") {
      return res.status(400).json({ error: "Text is required" });
    }

    let prompt = "";
    if (action === "summarize") {
      prompt = `Summarize this chat message/thread concisely in Dari/Persian (or the original language):\n\n"${text}"`;
    } else if (action === "rewrite_professional") {
      prompt = `Rewrite this message in a polite, respectful, and professional tone in the original language (Persian/Pashto/English):\n\n"${text}"`;
    } else if (action === "rewrite_friendly") {
      prompt = `Rewrite this message in a warm, friendly, and conversational Afghan tone:\n\n"${text}"`;
    } else if (action === "rewrite_concise") {
      prompt = `Make this message shorter and more direct while keeping the key meaning:\n\n"${text}"`;
    } else if (action === "smart_replies") {
      prompt = `Provide 3 short, natural Afghan Dari/Persian smart reply suggestions for this message. Return ONLY a JSON array of strings, e.g. ["تشکر بسیار", "حتماً در خدمتم", "ان‌شاءالله فردا"]:\n\n"${text}"`;
    } else {
      prompt = `Improve and polish this message:\n\n"${text}"`;
    }

    const generated = await callGeminiWithResilience(prompt);

    if (action === "smart_replies") {
      if (generated) {
        try {
          const cleaned = generated.replace(/```json/g, "").replace(/```/g, "").trim();
          const parsed = JSON.parse(cleaned);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return res.json({ suggestions: parsed });
          }
        } catch (e) {
          // fall through to smart Afghan defaults
        }
      }
      return res.json({
        suggestions: ["تشکر بسیار و درود 🇦🇫", "حتماً، در خدمتم", "ان‌شاءالله هماهنگ می‌کنیم"],
      });
    }

    const result = generated || (action === "summarize" ? `خلاصه: ${text.slice(0, 100)}...` : text);
    res.json({ result });
  } catch (error: any) {
    console.warn("AI Process fallback caught:", error?.message || error);
    if (action === "smart_replies") {
      return res.json({
        suggestions: ["تشکر فراوان", "حتماً در اولین فرصت", "سلامت و سرفراز باشید"],
      });
    }
    res.json({ result: text || "" });
  }
});

// Start Express Server with Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Goftegoo Core] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
