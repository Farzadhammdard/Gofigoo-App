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

// Server-side Gemini AI setup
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

// WebSocket Server for Real-Time Online Transport
const wss = new WebSocketServer({ server, path: "/ws" });
const connectedClients = new Map<string, WebSocket>();

wss.on("connection", (ws: WebSocket) => {
  let authenticatedUserId: string | null = null;

  ws.on("message", (rawMessage: string) => {
    try {
      const data = JSON.parse(rawMessage.toString());
      if (data.type === "AUTH") {
        authenticatedUserId = data.userId;
        if (authenticatedUserId) {
          connectedClients.set(authenticatedUserId, ws);
          ws.send(JSON.stringify({ type: "AUTH_ACK", status: "ok", userId: authenticatedUserId }));
        }
      } else if (data.type === "CHAT_MESSAGE") {
        const targetUserId = data.recipientId;
        if (targetUserId && connectedClients.has(targetUserId)) {
          const targetWs = connectedClients.get(targetUserId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify({
              type: "INCOMING_MESSAGE",
              message: data.message,
            }));
          }
        }
        // Echo delivery confirmation back to sender
        ws.send(JSON.stringify({
          type: "DELIVERY_RECEIPT",
          messageId: data.message?.id,
          status: connectedClients.has(targetUserId) ? "delivered" : "sent",
          timestamp: Date.now(),
        }));
      } else if (data.type === "PING") {
        ws.send(JSON.stringify({ type: "PONG", timestamp: Date.now() }));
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

    if (!process.env.GEMINI_API_KEY) {
      // Graceful offline/mock fallback if key not configured
      return res.json({
        translatedText: `[ترجمه]: ${text}`,
        sourceLang: "auto",
        targetLang,
        note: "Default translation service fallback",
      });
    }

    const ai = getGeminiClient();
    const prompt = `You are the linguistic translator for Goftegoo (گفتگو), a premier Afghan communication app.
Translate the following message accurately into ${targetLang}.
Preserve Afghan cultural nuances, colloquial tone, and formatting. Output ONLY the translated text without commentary or prefixes.

Message to translate:
"""${text}"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    const translatedText = response.text?.trim() || text;
    res.json({ translatedText, targetLang });
  } catch (error: any) {
    console.error("AI Translation error:", error);
    res.status(500).json({ error: error.message || "Translation failed" });
  }
});

// AI Message Rewrite / Tone / Summarizer Endpoint
app.post("/api/ai/process", async (req, res) => {
  try {
    const { action, text, context } = req.body;
    if (!text && action !== "summarize_thread") {
      return res.status(400).json({ error: "Text is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        result: action === "summarize" ? `خلاصه: ${text.slice(0, 100)}...` : text,
      });
    }

    const ai = getGeminiClient();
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

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
    });

    let result = response.text?.trim() || "";
    if (action === "smart_replies") {
      try {
        const cleaned = result.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        return res.json({ suggestions: parsed });
      } catch (e) {
        return res.json({ suggestions: ["تشکر و درود", "در اولین فرصت پاسخ می‌دهم", "سلامت باشید"] });
      }
    }

    res.json({ result });
  } catch (error: any) {
    console.error("AI Process error:", error);
    res.status(500).json({ error: error.message || "AI processing failed" });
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
