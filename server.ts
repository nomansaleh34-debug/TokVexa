import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const PORT = 3000;
const CONFIG_FILE = path.join(process.cwd(), "seo-config.json");

// Default SEO and Landing Page configurations
const DEFAULT_CONFIG = {
  title: "TokVexa - TikTok Without Watermark Video Downloader",
  description: "Download TikTok videos without watermark in HD quality for free. Fast, unlimited, and high-speed MP4 video & MP3 audio extractor on TokVexa.",
  keywords: "tiktok downloader, download tiktok without watermark, tokvexa, tiktok video downloader, tiktok to mp3, tiktok mp4 download, free tiktok downloader hd",
  verificationCode: "google1234567890abcdef",
  robotsRules: "User-agent: *\nAllow: /\nDisallow: /api/",
  sitemapPages: ["/", "/download", "/faq", "/privacy"],
  landingPageContent: {
    heroTitle: "TikTok Without Watermark Video Downloader",
    heroSubtitle: "Download your favorite TikTok videos in high-definition without watermark. Simply paste the TikTok video link, choose MP4 or MP3, and download instantly with TokVexa!",
    features: [
      { id: "f1", title: "No Watermark HD MP4", desc: "Pristine, crystal-clear high-definition MP4 downloads completely free of distracting watermarks." },
      { id: "f2", title: "Direct MP3 Extractor", desc: "Instantly extract the background audio or original soundtrack from any TikTok video as a high-quality audio file." },
      { id: "f3", title: "Fast & Unlimited Downloads", desc: "Enjoy rapid servers and unlimited downloads with no subscription fees, sign-ups, or annoying popups." }
    ],
    faq: [
      { id: "q1", q: "Is there any fee to use TokVexa?", a: "No, TokVexa is a 100% free video downloader. You can download unlimited videos without any watermark and payments." },
      { id: "q2", q: "Can I convert or download the video in MP3 audio format?", a: "Yes, absolutely! TokVexa parses the TikTok link and allows you to download the original background audio as a high-quality MP3 file separately." }
    ]
  }
};

// Load or initialize config
function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = fs.readFileSync(CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      // Upgrade old config if title doesn't match TokVexa
      if (!parsed.title || !parsed.title.includes("TokVexa")) {
        console.log("Upgrading existing config to TokVexa defaults...");
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(DEFAULT_CONFIG, null, 2), "utf-8");
        return DEFAULT_CONFIG;
      }
      return parsed;
    }
  } catch (err) {
    console.error("Error reading config file, falling back to default:", err);
  }
  // Initialize with default
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(DEFAULT_CONFIG, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write initial config:", err);
  }
  return DEFAULT_CONFIG;
}

const activeConfig = loadConfig();

function saveConfig(config: any) {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
    Object.assign(activeConfig, config);
    return true;
  } catch (err) {
    console.error("Failed to save config:", err);
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // 1. Google Search Console Wildcard File Verification Handler
  // No matter what file verification name Google looks for, this handles it dynamically!
  // e.g. /google123456abcdef.html will return "google-site-verification: google123456abcdef.html"
  app.get("/google:id.html", (req, res) => {
    const id = req.params.id;
    res.setHeader("Content-Type", "text/html");
    res.send(`google-site-verification: google${id}.html`);
  });

  // 2. Dynamic XML Sitemap Generator
  app.get("/sitemap.xml", (req, res) => {
    const hostUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    const cleanHost = hostUrl.endsWith("/") ? hostUrl.slice(0, -1) : hostUrl;
    
    let urlElements = activeConfig.sitemapPages
      .map((p: string) => {
        const cleanPath = p.startsWith("/") ? p : `/${p}`;
        return `  <url>
    <loc>${cleanHost}${cleanPath}</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${cleanPath === "/" ? "1.0" : "0.8"}</priority>
  </url>`;
      })
      .join("\n");

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlElements}
</urlset>`;

    res.setHeader("Content-Type", "application/xml");
    res.send(sitemapXml);
  });

  // 3. Dynamic Robots.txt Generator
  app.get("/robots.txt", (req, res) => {
    const hostUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    const cleanHost = hostUrl.endsWith("/") ? hostUrl.slice(0, -1) : hostUrl;
    
    const robotsText = `${activeConfig.robotsRules}

# Sitemap URL for Search Engines
Sitemap: ${cleanHost}/sitemap.xml
`;
    res.setHeader("Content-Type", "text/plain");
    res.send(robotsText);
  });

  // 4. API Endpoints

  // TikTok Downloader Proxy Endpoint
  app.get("/api/tiktok/download", async (req, res) => {
    try {
      const { url } = req.query;
      if (!url || typeof url !== "string") {
        return res.status(400).json({ error: "TikTok video URL is required." });
      }

      // We call the free public tikwm.com API and proxy the result
      const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
      
      const response = await fetch(apiUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "application/json"
        }
      });
      
      const data = await response.json();
      res.json(data);
    } catch (err: any) {
      console.error("TikTok download proxy error:", err);
      res.status(500).json({ error: "Failed to download video. Please make sure the URL is valid." });
    }
  });
  
  // Get active SEO configuration
  app.get("/api/seo/config", (req, res) => {
    res.json(activeConfig);
  });

  // Update SEO configuration
  app.post("/api/seo/config", (req, res) => {
    const success = saveConfig(req.body);
    if (success) {
      res.json({ success: true, message: "Configuration updated successfully", config: activeConfig });
    } else {
      res.status(500).json({ success: false, message: "Failed to write configuration to file" });
    }
  });

  // AI Generation of optimized Meta and Copy using server-side Gemini
  app.post("/api/seo/generate", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Niche prompt is required" });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured in the workspace secrets." });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      // We request a strictly structured JSON response for our schema
      const systemInstruction = `You are a world-class SEO specialist, Copywriter, and web architect.
Given the user's business niche/idea, generate perfectly optimized SEO tags, structured keywords, sitemap layout recommendations, and compelling landing page copy.
The response must be in JSON. Avoid any markdown code fence surrounding the JSON.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Highly optimized SEO title under 60 characters with rich keywords." },
          description: { type: Type.STRING, description: "Highly optimized meta description under 160 characters designed to drive high click-through-rates." },
          keywords: { type: Type.STRING, description: "Comma-separated search keywords targeting high volume/low difficulty queries related to the niche." },
          heroTitle: { type: Type.STRING, description: "Extremely punchy and professional hero heading." },
          heroSubtitle: { type: Type.STRING, description: "Engaging subtitle expanding on value propositions." },
          features: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                desc: { type: Type.STRING }
              },
              required: ["title", "desc"]
            },
            description: "Exactly three high-value features for the landing page highlighting technological or business excellence."
          },
          faq: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                q: { type: Type.STRING },
                a: { type: Type.STRING }
              },
              required: ["q", "a"]
            },
            description: "Exactly two common FAQs related to the user's business niche."
          }
        },
        required: ["title", "description", "keywords", "heroTitle", "heroSubtitle", "features", "faq"]
      };

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Generate optimized SEO configurations and landing page copywriting for a business described as: "${prompt}"`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.7,
        }
      });

      const responseText = aiResponse.text;
      if (!responseText) {
        throw new Error("No response from Gemini API");
      }

      const parsed = JSON.parse(responseText.trim());

      // Map back to our structure and persist if requested, or just return it to the UI
      // We will assign dynamic IDs to features and faq
      const formatted = {
        title: parsed.title,
        description: parsed.description,
        keywords: parsed.keywords,
        landingPageContent: {
          heroTitle: parsed.heroTitle,
          heroSubtitle: parsed.heroSubtitle,
          features: parsed.features.map((f: any, idx: number) => ({ id: `f-ai-${idx}`, title: f.title, desc: f.desc })),
          faq: parsed.faq.map((fq: any, idx: number) => ({ id: `q-ai-${idx}`, q: fq.q, a: fq.a }))
        }
      };

      res.json({ success: true, generated: formatted });
    } catch (err: any) {
      console.error("Gemini SEO Generation failed:", err);
      res.status(500).json({ error: "SEO Content Generation failed: " + (err.message || err) });
    }
  });

  // 5. Mount Vite middleware for dev OR static serve for production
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
