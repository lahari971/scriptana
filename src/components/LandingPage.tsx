import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  FileSearch,
  GitBranch,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import type { AppRoute } from "../types";
import { AnimatedCounter } from "./ui/AnimatedCounter";

interface LandingPageProps {
  onNavigate: (route: AppRoute) => void;
  onJumpToIssue: (sceneNumber: number) => void;
}

const HERO_IMAGE = "/src/assets/images/hero_continuity_stage_1798091397782.jpg";

const SAMPLE_CARDS = [
  {
    sceneNumber: 4,
    label: "Character contradiction",
    title: "Zurich tribunal denied in Scene 4",
    evidence: "Contradicts Scene 1 dialogue with Maya.",
    similarity: "0.91",
    severityColor: "text-red-400",
  },
  {
    sceneNumber: 9,
    label: "RAG prop verification",
    title: "Silver pelican case ownership jump",
    evidence: "Last tracked in Marcus's possession in Scene 2.",
    similarity: "0.93",
    severityColor: "text-cyan-400",
  },
];

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Ingest & Parse",
    detail: "Upload PDF, TXT, or DOCX screenplays. Deterministic parser segments INT./EXT. headers, dialogue cues, locations, and timestamps.",
  },
  {
    step: "02",
    title: "Chunk & Embed",
    detail: "Scenes are chunked and encoded into dense semantic vectors using Gemini Embedding 2 for cross-act recall beyond sliding windows.",
  },
  {
    step: "03",
    title: "Retrieve Context",
    detail: "Cosine similarity surfaces earlier scenes referencing the same props, timelines, relationships, or factual claims.",
  },
  {
    step: "04",
    title: "Verify & Report",
    detail: "Gemini evaluates retrieved pairs, producing severity-ranked findings with verbatim evidence quotes and rewrite suggestions.",
  },
];

export function LandingPage({ onNavigate, onJumpToIssue }: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#0B0D12] text-slate-100 overflow-x-clip">
      {/* Top Bar — Strict 3-zone contract */}
      <header className="sticky top-0 z-40 bg-[#0B0D12]/80 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Continuum
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a
              href="#features"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#architecture"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Pipeline
            </a>
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Workspace
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[680px] flex items-center border-b border-white/[0.07]">
        {/* Ambient background artwork */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Dark cinema post-production and script continuity studio"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-center opacity-45"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#131122] via-[#0B0D12] to-[#0B1620]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D12] via-[#0B0D12]/88 to-[#0B0D12]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-transparent to-[#0B0D12]/50" />
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.18, 0.32, 0.18], scale: [1, 1.06, 1] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-28 right-1/4 w-[520px] h-[520px] rounded-full bg-violet-600/20 blur-[130px]"
          />
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.12, 0.24, 0.12], scale: [1.04, 1, 1.04] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-0 right-10 w-[400px] h-[400px] rounded-full bg-cyan-500/15 blur-[120px]"
          />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto w-full px-6 lg:px-10 py-20 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-violet-300 mb-4">
              Script supervision &amp; Retrieval-Augmented Generation
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.06] text-white max-w-2xl">
              Every Story Deserves Perfect Continuity.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              An intelligent AI-powered platform that detects script inconsistencies, tracks
              character evolution, analyzes scene continuity, and preserves narrative coherence
              using Retrieval-Augmented Generation.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate("dashboard")}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-slate-200 border border-white/15 hover:border-white/30 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-slate-400">
              <span>PDF, DOCX, and TXT ingestion</span>
              <span aria-hidden="true">·</span>
              <span>Scene-level vector retrieval</span>
              <span aria-hidden="true">·</span>
              <span>PDF &amp; JSON continuity reports</span>
            </div>
          </div>

          {/* Interactive Floating Script-Analysis Preview */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {SAMPLE_CARDS.map((card, idx) => (
              <motion.button
                key={card.title}
                type="button"
                onClick={() => onJumpToIssue(card.sceneNumber)}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + idx * 0.12, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -3 }}
                className={`text-left glass-surface rounded-2xl p-5 hover:border-violet-400/40 transition-colors cursor-pointer ${
                  idx === 1 ? "lg:ml-8" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-xs text-slate-400 mb-2">
                  <span className={card.severityColor}>{card.label}</span>
                  <span className="font-mono tabular-nums">
                    Scene {card.sceneNumber} · sim {card.similarity}
                  </span>
                </div>
                <p className="text-base font-semibold text-white">{card.title}</p>
                <p className="text-sm text-slate-400 mt-1.5">{card.evidence}</p>
                <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-violet-300">
                  <span>Inspect in Script Viewer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics Row (Directly below hero for Claim-to-Proof adjacency) */}
      <section className="border-b border-white/[0.07] bg-[#0F131D]/60">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-3xl lg:text-4xl font-bold text-white">
              <AnimatedCounter value={4} />
            </p>
            <p className="mt-1 text-sm text-slate-400">Verification lenses per script</p>
          </div>
          <div>
            <p className="text-3xl lg:text-4xl font-bold text-white">
              <AnimatedCounter value={12} suffix="+" />
            </p>
            <p className="mt-1 text-sm text-slate-400">Sample scenes indexed with anomalies</p>
          </div>
          <div>
            <p className="text-3xl lg:text-4xl font-bold text-white">
              <AnimatedCounter value={100} suffix="%" />
            </p>
            <p className="mt-1 text-sm text-slate-400">Findings tied to scene evidence</p>
          </div>
          <div>
            <p className="text-3xl lg:text-4xl font-bold text-white">
              <AnimatedCounter value={3} />
            </p>
            <p className="mt-1 text-sm text-slate-400">Supported script formats (PDF/DOCX/TXT)</p>
          </div>
        </div>
      </section>

      {/* Asymmetric Features Section */}
      <section id="features" className="max-w-[1280px] mx-auto px-6 lg:px-10 py-24">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-medium text-cyan-400 mb-3">Core capabilities</p>
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Built for script supervisors, writers, and production teams.
          </h2>
          <p className="mt-4 text-slate-400 leading-relaxed">
            Every issue is backed by cross-scene retrieval evidence, exact script excerpts, and
            actionable fixes you can review directly inside the screenplay.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Primary wide feature */}
          <div className="md:col-span-2 bg-[#121722] border border-white/[0.08] rounded-2xl p-8 flex flex-col justify-between">
            <div>
              <FileSearch className="w-6 h-6 text-violet-400 mb-5" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-white">
                01. Cross-Scene RAG Verification
              </h3>
              <p className="mt-3 text-slate-400 leading-relaxed max-w-xl">
                Instead of reading one page at a time, Continuum embeds earlier scenes into a
                semantic retrieval index and automatically compares active dialogue, props, and
                timeline claims against prior history.
              </p>
            </div>
            <div className="mt-8 pt-5 border-t border-white/[0.07] flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                Vector embeddings via Gemini Embedding 2 · Cosine similarity scoring
              </span>
              <button
                type="button"
                onClick={() => onNavigate("analysis")}
                className="text-sm font-medium text-violet-300 hover:text-violet-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Analysis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="bg-[#121722] border border-white/[0.08] rounded-2xl p-8 flex flex-col justify-between">
            <div>
              <Users className="w-6 h-6 text-cyan-400 mb-5" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-white">
                02. Character Tracking
              </h3>
              <p className="mt-3 text-slate-400 leading-relaxed">
                Track personality drift, first appearances, relationship tensions, and consistency
                trajectories across every scene.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("characters")}
              className="mt-8 text-sm font-medium text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Profiles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-[#121722] border border-white/[0.08] rounded-2xl p-8 flex flex-col justify-between">
            <div>
              <BookOpen className="w-6 h-6 text-violet-400 mb-5" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-white">
                03. Split-Screen Script Viewer
              </h3>
              <p className="mt-3 text-slate-400 leading-relaxed">
                Click any detected anomaly to scroll directly to the affected scene with side-by-side
                retrieved context and rewrite notes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("viewer")}
              className="mt-8 text-sm font-medium text-violet-300 hover:text-violet-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Viewer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="md:col-span-2 bg-[#121722] border border-white/[0.08] rounded-2xl p-8 flex flex-col justify-between">
            <div>
              <ShieldCheck className="w-6 h-6 text-emerald-400 mb-5" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-white">
                04. Production Continuity Reports
              </h3>
              <p className="mt-3 text-slate-400 leading-relaxed max-w-xl">
                Export structured PDF and JSON continuity audits summarizing overall, character,
                scene, and narrative scores alongside severity-ranked issues and suggested revisions.
              </p>
            </div>
            <div className="mt-8 pt-5 border-t border-white/[0.07] flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                Client-side PDF generation · Transparent Sample vs. Live AI provenance
              </span>
              <button
                type="button"
                onClick={() => onNavigate("report")}
                className="text-sm font-medium text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works & Pipeline */}
      <section id="how-it-works" className="border-t border-white/[0.07] bg-[#0F131D]/50 py-24">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-medium text-violet-300 mb-3">How it works</p>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Four stages from raw draft to verified continuity.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PIPELINE_STEPS.map((item) => (
              <div key={item.step} className="pt-6 border-t border-white/15">
                <span className="font-mono text-sm text-cyan-400 tabular-nums">{item.step}</span>
                <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology / Architecture Section */}
      <section id="architecture" className="max-w-[1280px] mx-auto px-6 lg:px-10 py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-cyan-400 mb-3">Technology stack</p>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Honest RAG architecture built for real drafts.
            </h2>
            <p className="mt-4 text-slate-400 leading-relaxed">
              Every analysis record clearly labels whether it originates from the precomputed
              sample screenplay dataset or a live server-side Gemini RAG evaluation.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("upload")}
              className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Upload a Script</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
            <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-6">
              <Layers className="w-5 h-5 text-violet-400 mb-3" aria-hidden="true" />
              <h3 className="text-base font-semibold text-white">Server-Side Gemini Pipeline</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Structured JSON evaluation via Gemini Interactions API and PDF document extraction
                run strictly on the Express backend.
              </p>
            </div>
            <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-6">
              <GitBranch className="w-5 h-5 text-cyan-400 mb-3" aria-hidden="true" />
              <h3 className="text-base font-semibold text-white">Semantic Vector Retrieval</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                In-memory cosine similarity over Gemini Embedding 2 vectors ranks relevant prior
                scenes for every continuity check and assistant question.
              </p>
            </div>
            <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-6">
              <FileSearch className="w-5 h-5 text-emerald-400 mb-3" aria-hidden="true" />
              <h3 className="text-base font-semibold text-white">Screenplay Segmentation</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Deterministic parser extracts INT./EXT. headings, time-of-day shifts, locations,
                and dialogue cues from PDF, DOCX, and TXT files.
              </p>
            </div>
            <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-6">
              <ShieldCheck className="w-5 h-5 text-amber-400 mb-3" aria-hidden="true" />
              <h3 className="text-base font-semibold text-white">Provenance Transparency</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Preloaded screenplays display Sample Dataset provenance; live runs display exact
                Gemini model and embedding metadata.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.07] py-10">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-200" style={{ fontFamily: "var(--font-display)" }}>
              Continuum
            </span>
            <span aria-hidden="true">·</span>
            <span>AI Script Continuity &amp; RAG Analysis</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate("upload")}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Upload
            </button>
            <button
              type="button"
              onClick={() => onNavigate("analysis")}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Analysis
            </button>
            <button
              type="button"
              onClick={() => onNavigate("report")}
              className="hover:text-slate-200 transition-colors cursor-pointer"
            >
              Reports
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
