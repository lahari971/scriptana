import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import type { ScriptProject } from "../types";
import { extractAllCharacters, parseScreenplay } from "../utils/scriptParser";

interface UploadWorkspaceViewProps {
  projects: ScriptProject[];
  activeProject: ScriptProject;
  geminiConfigured: boolean | null;
  onSelectProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onRunGeminiAnalysis: (payload: {
    title: string;
    genre: string;
    writer: string;
    fileName: string;
    format: ScriptProject["format"];
    rawText: string;
  }) => Promise<void>;
  onSaveDraftProject: (payload: {
    title: string;
    genre: string;
    writer: string;
    fileName: string;
    format: ScriptProject["format"];
    rawText: string;
  }) => void;
  onNotify: (title: string, description: string, tone: "info" | "success" | "warning" | "error") => void;
}

const ANALYSIS_STAGES = [
  "Segmenting scene headings & dialogue cues",
  "Generating scene chunk embeddings (RAG index)",
  "Retrieving high-similarity cross-scene evidence",
  "Evaluating character, timeline & narrative consistency",
];

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export function UploadWorkspaceView({
  projects,
  activeProject,
  geminiConfigured,
  onSelectProject,
  onDeleteProject,
  onRunGeminiAnalysis,
  onSaveDraftProject,
  onNotify,
}: UploadWorkspaceViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [parsing, setParsing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("Drama / Thriller");
  const [writer, setWriter] = useState("");
  const [fileName, setFileName] = useState("");
  const [format, setFormat] = useState<ScriptProject["format"]>("TXT");
  const [rawText, setRawText] = useState("");

  const previewScenes = rawText.trim().length > 30 ? parseScreenplay(rawText) : [];
  const previewCharacters = extractAllCharacters(previewScenes);

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["txt", "fountain", "md", "docx", "pdf"].includes(ext)) {
      setErrorMsg("Unsupported file type. Please upload a PDF, TXT, or DOCX screenplay.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("File exceeds the 8 MB limit. Please upload a smaller draft.");
      return;
    }

    setParsing(true);
    setUploadProgress(22);

    try {
      const detectedFormat: ScriptProject["format"] =
        ext === "pdf" ? "PDF" : ext === "docx" ? "DOCX" : "TXT";
      const baseTitle = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      setFileName(file.name);
      setFormat(detectedFormat);
      if (!title.trim()) {
        setTitle(baseTitle.replace(/\b\w/g, (c) => c.toUpperCase()));
      }

      if (detectedFormat === "TXT") {
        const text = await file.text();
        setUploadProgress(100);
        setRawText(text);
        onNotify("Script loaded", `${file.name} parsed locally.`, "success");
      } else {
        setUploadProgress(50);
        const contentBase64 = await readFileAsBase64(file);
        const res = await fetch("/api/scripts/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            contentBase64,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to extract screenplay text.");
        }
        setUploadProgress(100);
        setRawText(data.text || "");
        onNotify(
          "Document extracted",
          `${file.name} extracted via ${data.extractionMethod}.`,
          "success"
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not process uploaded file.";
      setErrorMsg(msg);
      setUploadProgress(0);
      onNotify("Upload failed", msg, "error");
    } finally {
      setParsing(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleAnalyzeClick = async () => {
    if (rawText.trim().length < 80) {
      setErrorMsg("Add at least 80 characters of screenplay text before running analysis.");
      return;
    }
    setErrorMsg(null);
    setAnalyzing(true);
    setActiveStage(0);

    const timer = window.setInterval(() => {
      setActiveStage((prev) => (prev < ANALYSIS_STAGES.length - 1 ? prev + 1 : prev));
    }, 1800);

    try {
      await onRunGeminiAnalysis({
        title: title.trim() || "Untitled Screenplay",
        genre: genre.trim() || "Feature Screenplay",
        writer: writer.trim() || "Uncredited",
        fileName: fileName || `${(title || "untitled").toLowerCase().replace(/\s+/g, "_")}.txt`,
        format,
        rawText,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Analysis request failed.";
      setErrorMsg(msg);
    } finally {
      window.clearInterval(timer);
      setAnalyzing(false);
    }
  };

  const handleSaveWithoutAi = () => {
    if (rawText.trim().length < 80) {
      setErrorMsg("Add at least 80 characters of screenplay text to save a draft.");
      return;
    }
    setErrorMsg(null);
    onSaveDraftProject({
      title: title.trim() || "Untitled Screenplay",
      genre: genre.trim() || "Feature Screenplay",
      writer: writer.trim() || "Uncredited",
      fileName: fileName || "draft.txt",
      format,
      rawText,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Script Upload &amp; Management
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Upload a PDF, DOCX, or TXT screenplay—or paste scenes directly—to extract structure and
          run Gemini RAG continuity verification.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 flex items-start gap-3 text-sm text-red-200"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 text-red-400 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Upload + Metadata + Paste */}
        <div className="lg:col-span-7 space-y-5">
          {/* Drag and drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border border-dashed p-8 text-center transition-colors cursor-pointer ${
              dragging
                ? "border-violet-400 bg-violet-500/10"
                : "border-white/15 bg-[#121722] hover:border-violet-400/50 hover:bg-[#151B28]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.docx,.fountain,.md"
              onChange={handleInputChange}
              className="hidden"
            />
            {parsing ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
                <p className="text-sm font-medium text-white">Extracting screenplay text...</p>
                <div className="w-full max-w-xs h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-violet-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5">
                <UploadCloud className="w-8 h-8 text-violet-400" aria-hidden="true" />
                <p className="text-base font-semibold text-white">
                  Drop your screenplay here, or click to browse
                </p>
                <p className="text-xs text-slate-400">
                  Supports PDF, DOCX, and TXT up to 8 MB
                  {fileName ? ` · Loaded: ${fileName}` : ""}
                </p>
              </div>
            )}
          </div>

          {/* Metadata fields */}
          <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-5 grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="script-title" className="block text-xs text-slate-400 mb-1.5">
                Script title
              </label>
              <input
                id="script-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Night Freight"
                className="w-full bg-[#0B0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label htmlFor="script-genre" className="block text-xs text-slate-400 mb-1.5">
                Genre
              </label>
              <input
                id="script-genre"
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="Sci-Fi Thriller"
                className="w-full bg-[#0B0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label htmlFor="script-writer" className="block text-xs text-slate-400 mb-1.5">
                Writer
              </label>
              <input
                id="script-writer"
                type="text"
                value={writer}
                onChange={(e) => setWriter(e.target.value)}
                placeholder="Your name"
                className="w-full bg-[#0B0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* Script text editor */}
          <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2.5">
              <label htmlFor="script-body" className="text-sm font-medium text-white">
                Screenplay text preview
              </label>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {rawText.length.toLocaleString()} chars
              </span>
            </div>
            <textarea
              id="script-body"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={11}
              placeholder={`INT. TRAIN PLATFORM - NIGHT\nRain streaks the fluorescent signs. ALEX checks a silver watch reading 11:45 PM.\n\nALEX\nThe express was canceled an hour ago.`}
              className="w-full bg-[#0B0D12] border border-white/10 rounded-lg p-3.5 text-xs font-mono text-slate-200 leading-relaxed placeholder:text-slate-600 focus:outline-none focus:border-violet-500 resize-y"
            />

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={analyzing || parsing}
                onClick={handleAnalyzeClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {analyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{analyzing ? "Running RAG Analysis..." : "Analyze Script with Gemini RAG"}</span>
              </button>

              <button
                type="button"
                disabled={analyzing || parsing}
                onClick={handleSaveWithoutAi}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 border border-white/10 hover:border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save Draft Locally
              </button>
            </div>

            {geminiConfigured === false && (
              <p className="mt-3 text-xs text-amber-300/90">
                Gemini API key is not configured on the server. Saving drafts works locally, and
                sample scripts remain fully interactive.
              </p>
            )}
          </div>
        </div>

        {/* Right: Extraction Preview + Pipeline Progress */}
        <div className="lg:col-span-5 space-y-5">
          {analyzing && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#121722] border border-violet-500/35 rounded-xl p-5 space-y-3"
            >
              <p className="text-sm font-semibold text-white">RAG Pipeline Running</p>
              <ul className="space-y-2.5">
                {ANALYSIS_STAGES.map((label, idx) => {
                  const done = idx < activeStage;
                  const current = idx === activeStage;
                  return (
                    <li key={label} className="flex items-center gap-2.5 text-xs">
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : current ? (
                        <Loader2 className="w-4 h-4 text-violet-400 animate-spin shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-white/15 shrink-0" />
                      )}
                      <span className={done ? "text-slate-300" : current ? "text-white font-medium" : "text-slate-500"}>
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}

          {/* Scene & Character Extraction Preview */}
          <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Extraction Preview</h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {previewScenes.length} scenes · {previewCharacters.length} chars
              </span>
            </div>

            {previewScenes.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Upload or paste a script to preview detected scenes and characters.
              </p>
            ) : (
              <>
                <div>
                  <p className="text-xs text-slate-400 mb-2">Detected characters</p>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {previewCharacters.length > 0
                      ? previewCharacters.slice(0, 10).join(" · ")
                      : "No uppercase dialogue cues detected yet"}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.07] max-h-[260px] overflow-y-auto space-y-2">
                  {previewScenes.map((scene) => (
                    <div
                      key={scene.id}
                      className="flex items-start justify-between gap-3 py-2 border-b border-white/[0.04] last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-slate-200 truncate">
                          {scene.sceneNumber}. {scene.heading}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {scene.characters.length} character cues · {scene.timeOfDay}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
                        {scene.pageEstimate}p
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Library of uploaded / sample scripts */}
          <div className="bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/[0.07]">
              <h2 className="text-sm font-semibold text-white">Recent Scripts</h2>
            </div>
            <div className="divide-y divide-white/[0.05]">
              {projects.map((p) => {
                const isSelected = p.id === activeProject.id;
                const isSample = p.id.startsWith("script-meridian") || p.id.startsWith("script-glass");
                return (
                  <div
                    key={p.id}
                    className={`px-5 py-3 flex items-center justify-between gap-3 transition-colors ${
                      isSelected ? "bg-violet-500/10" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProject(p.id)}
                      className="min-w-0 flex-1 text-left flex items-center gap-3 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{p.title}</p>
                        <p className="text-xs text-slate-500">
                          {p.scenes.length} scenes ·{" "}
                          {p.analysis.source === "gemini-live" ? "Gemini RAG" : "Sample"}
                        </p>
                      </div>
                    </button>
                    {!isSample && projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(p.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition-colors shrink-0 cursor-pointer"
                        aria-label={`Delete ${p.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
