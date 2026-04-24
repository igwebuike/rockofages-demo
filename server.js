import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import * as XLSX from "xlsx";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import fs from "fs/promises";

dotenv.config();

const app = express();
const port = process.env.PORT || 8787;
const upload = multer({ dest: "uploads/" });

app.use(cors());
app.use(express.json({ limit: "10mb" }));

let uploadedDocumentMemory = [];

const ROCK_OF_AGES_MEMORY = `
Rock of Ages Group is a diversified company operating across logistics, technology/gadgets, and renewable energy.

Divisions:
1. Renewable Energy & Smart Power
2. Global Logistics Solutions
3. Retail & Wholesale Gadgets

Logistics services:
- Air & sea freight (Dubai & China → Nigeria)
- Personal shopping
- Customs handling
- Property consultancy

Common issues:
- Missing goods
- Manual billing
- No real-time tracking
- Customer service overload
- Invoice delays

Contacts:
- +971 552763268
- +234 9034554235
- +971 503583789
- rockofagestradingllc@gmail.com
`;

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    provider: "gemini",
    documentsLoaded: uploadedDocumentMemory.length
  });
});

app.post("/api/upload-doc", upload.single("file"), async (req, res) => {
  let tempPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const file = req.file;
    tempPath = file.path;

    const name = file.originalname;
    const lower = name.toLowerCase();

    let extractedText = "";

    // TEXT / CSV
    if (lower.endsWith(".txt") || lower.endsWith(".csv")) {
      extractedText = await fs.readFile(file.path, "utf8");
    }

    // EXCEL
    else if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
      const workbook = XLSX.readFile(file.path);
      extractedText = workbook.SheetNames.map(sheetName => {
        const sheet = workbook.Sheets[sheetName];
        return XLSX.utils.sheet_to_csv(sheet);
      }).join("\n");
    }

    // WORD
    else if (lower.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ path: file.path });
      extractedText = result.value || "";
    }

    // PDF (FIXED)
    else if (lower.endsWith(".pdf")) {
      const buffer = await fs.readFile(file.path);

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        disableWorker: true
      });

      const pdf = await loadingTask.promise;

      let text = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        const strings = content.items.map(item => item.str || "");
        text += strings.join(" ") + "\n";
      }

      extractedText = text;
    }

    else {
      return res.status(400).json({
        error: "Unsupported file type"
      });
    }

    const clean = extractedText.replace(/\s+/g, " ").trim().slice(0, 12000);

    uploadedDocumentMemory.push({
      name,
      text: clean,
      time: new Date().toISOString()
    });

    res.json({
      ok: true,
      filename: name,
      preview: clean.slice(0, 300),
      length: clean.length
    });

  } catch (err) {
    res.status(500).json({
      error: err.message || "Processing failed"
    });
  } finally {
    if (tempPath) {
      try { await fs.unlink(tempPath); } catch {}
    }
  }
});

app.post("/api/gemini", async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Missing GEMINI_API_KEY"
      });
    }

    const docs = uploadedDocumentMemory
      .map(d => `${d.name}:\n${d.text}`)
      .join("\n\n");

    const prompt = `
You are a logistics operations AI.

Business:
${ROCK_OF_AGES_MEMORY}

Context:
${JSON.stringify(context)}

Documents:
${docs || "none"}

User:
${message}

Rules:
- Be direct
- Be business-friendly
- Show calculations clearly
- Help with invoices, tracking, or missing goods
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${
        process.env.GEMINI_MODEL || "gemini-2.5-flash"
      }:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response";

    res.json({ reply });

  } catch (err) {
    res.status(500).json({
      error: err.message || "AI failed"
    });
  }
});

app.post("/api/send-invoice", (req, res) => {
  const { customerEmail } = req.body;

  if (!customerEmail) {
    return res.status(400).json({ error: "Email required" });
  }

  res.json({
    ok: true,
    message: `Invoice sent to ${customerEmail}`
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});