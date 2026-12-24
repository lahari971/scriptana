import express from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import mammoth from "mammoth";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB decoded limit
const MAX_SCRIPT_CHARS = 180000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function getApiErrorInfo(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err ?? "Unknown error");
  if (msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED") || msg.includes("403")) {
    return {
      status: 403,
      message: "Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429") || msg.toLowerCase().includes("quota")) {
    return {
      status: 429,
      message: "Gemini API quota limit reached. Please retry shortly or check your API plan in Settings > Secrets.",
    };
  }
  if (msg.includes("NOT_FOUND") || msg.includes("404")) {
    return {
      status: 502,
      message: "Requested Gemini model could not be reached. Please check API configuration.",
    };
  }
  return {
    status: 502,
    message: msg.length > 260 ? msg.slice(0, 260) + "..." : msg,
  };
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

function computeLexicalOverlap(query: string, text: string): number {
  const stopWords = new Set([
    "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
    "have", "has", "had", "not", "but", "what", "when", "where", "who", "how",
    "why", "did", "does", "scene", "into", "over", "about", "all", "any", "there",
  ]);
  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2 && !stopWords.has(t));

  const qTokens = new Set(tokenize(query));
  if (qTokens.size === 0) return 0;
  const tTokens = tokenize(text);
  const tSet = new Set(tTokens);
  let hits = 0;
  qTokens.forEach((tok) => {
    if (tSet.has(tok)) hits += 1;
  });
  return hits / Math.sqrt(qTokens.size * Math.max(1, Math.min(tSet.size, 40)));
}

interface IncomingScene {
  id: string;
  sceneNumber: number;
  heading: string;
  location: string;
  timeOfDay: string;
  characters: string[];
  content: string;
  summary?: string;
}

async function retrieveRelevantScenes(
  ai: GoogleGenAI | null,
  scenes: IncomingScene[],
  query: string,
  topK = 4
): Promise<{
  results: Array<{
    sceneId: string;
    sceneNumber: number;
    heading: string;
    excerpt: string;
    similarity: number;
    method: "gemini-embedding-2" | "lexical";
  }>;
  retrievalMethod: "gemini-embedding-2" | "lexical";
  embeddingDimensions: number | null;
}> {
  const safeScenes = scenes.slice(0, 60);
  if (safeScenes.length === 0) {
    return { results: [], retrievalMethod: "lexical", embeddingDimensions: null };
  }

  if (ai) {
    try {
      const chunkTexts = safeScenes.map(
        (s) => `Scene ${s.sceneNumber}: ${s.heading}\nCharacters: ${s.characters.join(", ")}\n${s.content.slice(0, 1200)}`
      );
      const embedResult = await ai.models.embedContent({
        model: "gemini-embedding-2",
        contents: [query.slice(0, 1000), ...chunkTexts],
      });

      const embeddings = embedResult.embeddings ?? [];
      if (embeddings.length === safeScenes.length + 1 && embeddings[0]?.values) {
        const queryVec = embeddings[0].values;
        const ranked = safeScenes
          .map((s, idx) => {
            const vec = embeddings[idx + 1]?.values ?? [];
            const sim = cosineSimilarity(queryVec, vec);
            return {
              sceneId: s.id,
              sceneNumber: s.sceneNumber,
              heading: s.heading,
              excerpt: s.content.slice(0, 280).trim(),
              similarity: Number(Math.max(0, Math.min(1, sim)).toFixed(3)),
              method: "gemini-embedding-2" as const,
            };
          })
          .sort((a, b) => b.similarity - a.similarity)
          .slice(0, topK);

        return {
          results: ranked,
          retrievalMethod: "gemini-embedding-2",
          embeddingDimensions: queryVec.length,
        };
      }
    } catch {
      // Fall back to lexical retrieval while clearly reporting method
    }
  }

  const ranked = safeScenes
    .map((s) => {
      const score = computeLexicalOverlap(
        query,
        `${s.heading} ${s.location} ${s.characters.join(" ")} ${s.content}`
      );
      return {
        sceneId: s.id,
        sceneNumber: s.sceneNumber,
        heading: s.heading,
        excerpt: s.content.slice(0, 280).trim(),
        similarity: Number(Math.min(0.95, Math.max(0.08, score)).toFixed(3)),
        method: "lexical" as const,
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return { results: ranked, retrievalMethod: "lexical", embeddingDimensions: null };
}

function buildCrossSceneRagPairs(scenes: IncomingScene[]) {
  const pairs: Array<{
    currentSceneNumber: number;
    currentHeading: string;
    priorSceneNumber: number;
    priorHeading: string;
    sharedCharacters: string[];
    similarity: number;
  }> = [];

  for (let i = 1; i < Math.min(scenes.length, 40); i++) {
    const curr = scenes[i];
    const currChars = new Set(curr.characters.map((c) => c.toUpperCase()));
    let bestPrior: { scene: IncomingScene; score: number; shared: string[] } | null = null;

    for (let j = 0; j < i; j++) {
      const prev = scenes[j];
      const shared = prev.characters.filter((c) => currChars.has(c.toUpperCase()));
      const lex = computeLexicalOverlap(curr.content, prev.content);
      const score = shared.length * 0.22 + lex * 0.78;
      if (!bestPrior || score > bestPrior.score) {
        bestPrior = { scene: prev, score, shared };
      }
    }

    if (bestPrior && bestPrior.score > 0.14) {
      pairs.push({
        currentSceneNumber: curr.sceneNumber,
        currentHeading: curr.heading,
        priorSceneNumber: bestPrior.scene.sceneNumber,
        priorHeading: bestPrior.scene.heading,
        sharedCharacters: bestPrior.shared.slice(0, 4),
        similarity: Number(Math.min(0.96, 0.45 + bestPrior.score * 0.45).toFixed(2)),
      });
    }
  }

  return pairs.slice(0, 12);
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "12mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    geminiConfigured: Boolean(getGeminiClient()),
  });
});

// Parse uploaded screenplay file (.txt, .docx, .pdf) strictly in memory
app.post("/api/scripts/parse", async (req, res) => {
  try {
    const { filename, contentBase64, text } = req.body ?? {};
    if (typeof filename !== "string" || !filename.trim()) {
      res.status(400).json({ error: "A valid filename is required." });
      return;
    }

    const safeName = path.basename(filename).slice(0, 120);
    const ext = path.extname(safeName).toLowerCase();

    if (![".txt", ".fountain", ".md", ".docx", ".pdf"].includes(ext)) {
      res.status(400).json({ error: "Unsupported format. Please upload a PDF, TXT, or DOCX screenplay." });
      return;
    }

    if (ext === ".txt" || ext === ".fountain" || ext === ".md") {
      if (typeof text === "string") {
        if (text.length > MAX_SCRIPT_CHARS) {
          res.status(413).json({ error: "Script exceeds the maximum supported length (180,000 characters)." });
          return;
        }
        res.json({ text, filename: safeName, extractionMethod: "plain-text" });
        return;
      }
      if (typeof contentBase64 === "string") {
        const buffer = Buffer.from(contentBase64, "base64");
        if (buffer.byteLength > MAX_FILE_BYTES) {
          res.status(413).json({ error: "File exceeds the 8 MB upload limit." });
          return;
        }
        const extracted = buffer.toString("utf8").slice(0, MAX_SCRIPT_CHARS);
        res.json({ text: extracted, filename: safeName, extractionMethod: "plain-text" });
        return;
      }
      res.status(400).json({ error: "Missing text content for uploaded screenplay." });
      return;
    }

    if (typeof contentBase64 !== "string" || !contentBase64) {
      res.status(400).json({ error: "Missing file payload." });
      return;
    }

    const buffer = Buffer.from(contentBase64, "base64");
    if (buffer.byteLength > MAX_FILE_BYTES) {
      res.status(413).json({ error: "File exceeds the 8 MB upload limit." });
      return;
    }

    if (ext === ".docx") {
      const result = await mammoth.extractRawText({ buffer });
      const extracted = (result.value || "").trim().slice(0, MAX_SCRIPT_CHARS);
      if (!extracted) {
        res.status(400).json({ error: "No readable text found inside the DOCX file." });
        return;
      }
      res.json({ text: extracted, filename: safeName, extractionMethod: "mammoth-docx" });
      return;
    }

    if (ext === ".pdf") {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: "PDF extraction requires Gemini API configuration. Please upload a TXT/DOCX file or configure GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        store: false,
        system_instruction:
          "Extract the complete screenplay text accurately from this PDF. Preserve scene headings (INT./EXT.), character names, dialogue, parentheticals, and action lines cleanly in plain text without commentary or markdown code fences.",
        input: [
          {
            type: "document",
            mime_type: "application/pdf",
            data: contentBase64,
          },
          {
            type: "text",
            text: "Extract the full screenplay text from this document.",
          },
        ],
      });

      const extracted = (interaction.output_text || "").trim().slice(0, MAX_SCRIPT_CHARS);
      if (!extracted) {
        res.status(422).json({ error: "Could not extract text from the uploaded PDF." });
        return;
      }
      res.json({ text: extracted, filename: safeName, extractionMethod: "gemini-pdf-ocr" });
      return;
    }
  } catch (err) {
    const info = getApiErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

// Real embedding retrieval endpoint
app.post("/api/rag/retrieve", async (req, res) => {
  try {
    const { scenes, query, topK } = req.body ?? {};
    if (!Array.isArray(scenes) || typeof query !== "string" || !query.trim()) {
      res.status(400).json({ error: "Both scenes array and a non-empty query are required." });
      return;
    }

    const ai = getGeminiClient();
    const result = await retrieveRelevantScenes(
      ai,
      scenes as IncomingScene[],
      query.trim(),
      Math.min(Math.max(Number(topK) || 4, 1), 10)
    );
    res.json(result);
  } catch (err) {
    const info = getApiErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

// Full RAG-powered script continuity analysis endpoint
app.post("/api/rag/analyze", async (req, res) => {
  try {
    const { title, rawText, scenes } = req.body ?? {};
    if (typeof rawText !== "string" || rawText.trim().length < 80) {
      res.status(400).json({ error: "Please provide a screenplay with at least 80 characters of text." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured. Configure it in Settings > Secrets to run live Gemini RAG analysis.",
      });
      return;
    }

    const sceneList: IncomingScene[] = Array.isArray(scenes) ? scenes.slice(0, 45) : [];
    const crossPairs = buildCrossSceneRagPairs(sceneList);

    // Optional live embedding check for reporting real vector dimension stats
    let embeddingMethod: "gemini-embedding-2" | "lexical-fallback" = "lexical-fallback";
    let embeddingDimensions: number | null = null;
    if (sceneList.length >= 2) {
      try {
        const sampleTexts = sceneList
          .slice(0, 12)
          .map((s) => `Scene ${s.sceneNumber}: ${s.heading}\n${s.content.slice(0, 600)}`);
        const embedRes = await ai.models.embedContent({
          model: "gemini-embedding-2",
          contents: sampleTexts,
        });
        const vecs = embedRes.embeddings ?? [];
        if (vecs.length >= 2 && vecs[0]?.values) {
          embeddingMethod = "gemini-embedding-2";
          embeddingDimensions = vecs[0].values.length;

          // Upgrade pair similarity scores using actual cosine similarity for embedded scenes
          for (const pair of crossPairs) {
            const idxA = pair.currentSceneNumber - 1;
            const idxB = pair.priorSceneNumber - 1;
            if (vecs[idxA]?.values && vecs[idxB]?.values) {
              const sim = cosineSimilarity(vecs[idxA].values, vecs[idxB].values);
              pair.similarity = Number(Math.max(0.1, Math.min(0.99, sim)).toFixed(3));
            }
          }
        }
      } catch {
        embeddingMethod = "lexical-fallback";
      }
    }

    const scriptExcerpt = rawText.slice(0, 32000);
    const contextSummary =
      crossPairs.length > 0
        ? crossPairs
            .map(
              (p) =>
                `- Scene ${p.currentSceneNumber} (${p.currentHeading}) <-> Scene ${p.priorSceneNumber} (${p.priorHeading}) | Shared characters: ${p.sharedCharacters.join(", ") || "none"} | Retrieval similarity: ${p.similarity}`
            )
            .join("\n")
        : "No cross-scene overlap pairs precomputed.";

    const schema = {
      type: "object",
      properties: {
        overallScore: { type: "integer", description: "0 to 100 overall narrative consistency score" },
        characterScore: { type: "integer", description: "0 to 100 character consistency score" },
        sceneScore: { type: "integer", description: "0 to 100 scene continuity score" },
        narrativeScore: { type: "integer", description: "0 to 100 narrative consistency score" },
        executiveSummary: { type: "string", description: "2 to 3 sentence executive summary of continuity findings" },
        aiInsights: {
          type: "array",
          items: { type: "string" },
          description: "3 concise actionable editorial insights for the writer/showrunner",
        },
        issues: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              category: { type: "string", enum: ["character", "scene", "narrative", "rag"] },
              severity: { type: "string", enum: ["critical", "moderate", "minor"] },
              confidence: { type: "integer", description: "0 to 100 confidence score" },
              sceneNumber: { type: "integer", description: "Primary scene number where issue occurs" },
              referenceSceneNumber: { type: "integer", description: "Earlier/related scene number used for RAG evidence" },
              excerpt: { type: "string", description: "Short verbatim excerpt from the primary scene" },
              retrievedExcerpt: { type: "string", description: "Short verbatim excerpt from the reference scene" },
              explanation: { type: "string", description: "Clear explanation of why this is a continuity or narrative inconsistency" },
              suggestion: { type: "string", description: "Concrete rewrite suggestion preserving story intent" },
              ragSimilarity: { type: "number", description: "0.0 to 1.0 similarity score between current and reference scene" },
            },
            required: [
              "title",
              "category",
              "severity",
              "confidence",
              "sceneNumber",
              "referenceSceneNumber",
              "excerpt",
              "retrievedExcerpt",
              "explanation",
              "suggestion",
              "ragSimilarity",
            ],
          },
        },
        characters: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              role: { type: "string" },
              description: { type: "string" },
              traits: { type: "array", items: { type: "string" } },
              relationships: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    target: { type: "string" },
                    relation: { type: "string" },
                    tension: { type: "string", enum: ["ally", "conflict", "evolving", "neutral"] },
                  },
                  required: ["target", "relation", "tension"],
                },
              },
              arcSummary: { type: "string" },
              consistencyRating: { type: "integer", description: "0 to 100" },
            },
            required: ["name", "role", "description", "traits", "relationships", "arcSummary", "consistencyRating"],
          },
        },
      },
      required: [
        "overallScore",
        "characterScore",
        "sceneScore",
        "narrativeScore",
        "executiveSummary",
        "aiInsights",
        "issues",
        "characters",
      ],
    };

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      store: false,
      system_instruction:
        "You are a senior Hollywood script supervisor and narrative continuity analyst using a Retrieval-Augmented Generation (RAG) verification workflow. Carefully inspect the screenplay for genuine character personality shifts, relationship inconsistencies, location/time/costume/prop continuity errors, timeline contradictions, plot holes, dialogue contradictions, and cross-scene RAG verification issues. Ground every issue strictly in verbatim excerpts from the screenplay and cite accurate 1-indexed scene numbers. Return 4 to 10 concrete, high-signal findings spanning character, scene, narrative, and rag categories. Keep scores calibrated realistically (60-96).",
      input: `Screenplay Title: ${typeof title === "string" && title.trim() ? title.trim() : "Untitled Screenplay"}

Pre-retrieved Cross-Scene Context Pairs (RAG Index):
${contextSummary}

Full Screenplay Text:
${scriptExcerpt}

Perform a thorough continuity, character consistency, scene transition, narrative coherence, and RAG-based cross-scene verification analysis.`,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema,
      },
    });

    const jsonText = (interaction.output_text ?? "").trim();
    if (!jsonText) {
      res.status(502).json({ error: "Gemini returned an empty analysis response." });
      return;
    }

    const parsed = JSON.parse(jsonText);
    res.json({
      source: "gemini-live",
      model: "gemini-helium",
      embeddingModel: embeddingMethod,
      embeddingDimensions,
      analyzedAt: new Date().toISOString(),
      retrievedPairs: crossPairs,
      ...parsed,
    });
  } catch (err) {
    const info = getApiErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

// Conversational RAG assistant endpoint
app.post("/api/rag/chat", async (req, res) => {
  try {
    const { question, scriptTitle, scenes, issues, history } = req.body ?? {};
    if (typeof question !== "string" || !question.trim()) {
      res.status(400).json({ error: "Please enter a question about the screenplay." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured. Configure it in Settings > Secrets to ask live RAG questions.",
      });
      return;
    }

    const safeScenes: IncomingScene[] = Array.isArray(scenes) ? scenes.slice(0, 60) : [];
    const retrieval = await retrieveRelevantScenes(ai, safeScenes, question.trim(), 5);

    const retrievedBlock = retrieval.results
      .map(
        (r) =>
          `[Scene ${r.sceneNumber} | ${r.heading} | similarity ${r.similarity}]\n${
            safeScenes.find((s) => s.sceneNumber === r.sceneNumber)?.content.slice(0, 1400) ?? r.excerpt
          }`
      )
      .join("\n\n---\n\n");

    const knownIssues = Array.isArray(issues)
      ? issues
          .slice(0, 12)
          .map(
            (iss: { sceneNumber?: number; referenceSceneNumber?: number; severity?: string; title?: string; explanation?: string }) =>
              `- Scene ${iss.sceneNumber ?? "?"} (ref Scene ${iss.referenceSceneNumber ?? "?"}) [${iss.severity ?? "minor"}]: ${iss.title ?? ""} — ${(iss.explanation ?? "").slice(0, 160)}`
          )
          .join("\n")
      : "";

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m: { role?: string; content?: string }) => `${m.role === "user" ? "User" : "Assistant"}: ${(m.content ?? "").slice(0, 500)}`)
          .join("\n")
      : "";

    const schema = {
      type: "object",
      properties: {
        answer: { type: "string", description: "Clear, authoritative answer citing specific scene numbers and evidence" },
        citedScenes: {
          type: "array",
          items: { type: "integer" },
          description: "1-indexed scene numbers referenced in the answer",
        },
        evidence: {
          type: "array",
          items: {
            type: "object",
            properties: {
              sceneNumber: { type: "integer" },
              heading: { type: "string" },
              quote: { type: "string" },
              relevance: { type: "string" },
            },
            required: ["sceneNumber", "heading", "quote", "relevance"],
          },
        },
        followUpQuestions: {
          type: "array",
          items: { type: "string" },
          description: "2 to 3 crisp follow-up questions the user might ask next",
        },
      },
      required: ["answer", "citedScenes", "evidence", "followUpQuestions"],
    };

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      store: false,
      system_instruction:
        "You are Continuum's RAG script continuity assistant. Answer questions accurately using ONLY the retrieved screenplay scenes and detected continuity issues provided below. Cite scene numbers explicitly and quote brief supporting evidence from the scenes. If the script doesn't contain enough information to answer definitively, state that clearly.",
      input: `Screenplay: ${typeof scriptTitle === "string" ? scriptTitle : "Active Script"}

Retrieved Context (${retrieval.retrievalMethod}):
${retrievedBlock || "No scenes available."}

Previously Detected Issues:
${knownIssues || "None listed."}

Recent Conversation:
${recentHistory || "None."}

User Question: ${question.trim()}`,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema,
      },
    });

    const jsonText = (interaction.output_text ?? "").trim();
    if (!jsonText) {
      res.status(502).json({ error: "Gemini returned an empty assistant response." });
      return;
    }

    const parsed = JSON.parse(jsonText);
    res.json({
      source: "gemini-live",
      retrievalMethod: retrieval.retrievalMethod,
      retrievedScenes: retrieval.results,
      ...parsed,
    });
  } catch (err) {
    const info = getApiErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Continuum server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
