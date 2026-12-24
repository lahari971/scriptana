import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import { useState } from "react";
import type { IssueCategory, IssueSeverity, ScriptProject } from "../types";
import { ResolvedLabel, SeverityLabel } from "./ui/SeverityLabel";

interface AnalysisViewProps {
  project: ScriptProject;
  reanalyzing: boolean;
  onReanalyze: () => void;
  onToggleResolved: (issueId: string) => void;
  onJumpToScene: (sceneNumber: number) => void;
}

const TABS: Array<{ id: IssueCategory | "all"; label: string }> = [
  { id: "all", label: "All Findings" },
  { id: "character", label: "Character" },
  { id: "scene", label: "Scene Continuity" },
  { id: "narrative", label: "Narrative" },
  { id: "rag", label: "RAG Verification" },
];

export function AnalysisView({
  project,
  reanalyzing,
  onReanalyze,
  onToggleResolved,
  onJumpToScene,
}: AnalysisViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | "all">("all");
  const [severityFilter, setSeverityFilter] = useState<IssueSeverity | "all">("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(
    project.analysis.issues[0]?.id ?? null
  );

  const filteredIssues = project.analysis.issues.filter((issue) => {
    if (categoryFilter !== "all" && issue.category !== categoryFilter) return false;
    if (severityFilter !== "all" && issue.severity !== severityFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.explanation.toLowerCase().includes(q) ||
        issue.excerpt.toLowerCase().includes(q) ||
        String(issue.sceneNumber).includes(q)
      );
    }
    return true;
  });

  const resolvedCount = project.analysis.issues.filter((i) => i.resolved).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-1.5">
            {project.analysis.source === "gemini-live"
              ? `Gemini RAG Analysis · ${project.analysis.model} · ${project.analysis.embeddingModel}`
              : "Precomputed Sample Dataset · Click Re-Run for live Gemini RAG"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            AI Script Analysis
          </h1>
        </div>

        <button
          type="button"
          disabled={reanalyzing}
          onClick={onReanalyze}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {reanalyzing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          <span>{reanalyzing ? "Analyzing..." : "Run Live Gemini RAG"}</span>
        </button>
      </div>

      {/* Category score summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Overall score", value: project.analysis.overallScore },
          { label: "Character consistency", value: project.analysis.characterScore },
          { label: "Scene continuity", value: project.analysis.sceneScore },
          { label: "Narrative coherence", value: project.analysis.narrativeScore },
        ].map((metric) => (
          <div
            key={metric.label}
            className="bg-[#121722] border border-white/[0.08] rounded-xl p-4"
          >
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>{metric.label}</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                {metric.value}%
              </span>
            </div>
            <div className="h-1.5 bg-white/[0.07] rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full transition-all duration-500"
                style={{ width: `${metric.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#121722] border border-white/[0.08] rounded-lg overflow-x-auto">
          {TABS.map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-violet-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search findings or scene #..."
              className="w-full bg-[#121722] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as IssueSeverity | "all")}
            aria-label="Filter by severity"
            className="bg-[#121722] border border-white/10 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 cursor-pointer"
          >
            <option value="all" className="bg-[#121722]">All severities</option>
            <option value="critical" className="bg-[#121722]">Critical</option>
            <option value="moderate" className="bg-[#121722]">Moderate</option>
            <option value="minor" className="bg-[#121722]">Minor</option>
          </select>

          <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
            {resolvedCount}/{project.analysis.issues.length} resolved
          </span>
        </div>
      </div>

      {/* Findings list */}
      {filteredIssues.length === 0 ? (
        <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-10 text-center">
          <p className="text-sm text-slate-300 font-medium">
            No continuity issues match your current filters.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing search text or switching back to All Findings.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredIssues.map((issue) => {
            const expanded = expandedId === issue.id;
            return (
              <div
                key={issue.id}
                className="bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden transition-colors hover:border-white/[0.14]"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : issue.id)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mb-1.5">
                      {issue.resolved ? (
                        <ResolvedLabel />
                      ) : (
                        <SeverityLabel severity={issue.severity} />
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">
                        {issue.category === "rag" ? "RAG Verification" : issue.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Scene {issue.sceneNumber} vs Scene {issue.referenceSceneNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {issue.confidence}% confidence
                      </span>
                    </div>
                    <h3 className={`text-base font-semibold ${issue.resolved ? "text-slate-400 line-through" : "text-white"}`}>
                      {issue.title}
                    </h3>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      expanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-white/[0.06]"
                    >
                      <div className="px-5 py-5 space-y-5">
                        {/* Evidence Comparison */}
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="bg-[#0B0D12] border border-white/[0.07] rounded-lg p-4">
                            <p className="text-xs text-slate-400 mb-2 font-mono tabular-nums">
                              Current Scene {issue.sceneNumber} Excerpt
                            </p>
                            <p className="text-xs font-mono text-slate-200 leading-relaxed">
                              &ldquo;{issue.excerpt}&rdquo;
                            </p>
                          </div>
                          <div className="bg-[#0B0D12] border border-cyan-500/20 rounded-lg p-4">
                            <div className="flex items-center justify-between text-xs mb-2 font-mono tabular-nums">
                              <span className="text-cyan-400">
                                Retrieved Scene {issue.referenceSceneNumber} Context
                              </span>
                              <span className="text-slate-500">
                                sim {issue.ragSimilarity.toFixed(2)}
                              </span>
                            </div>
                            <p className="text-xs font-mono text-slate-200 leading-relaxed">
                              &ldquo;{issue.retrievedExcerpt}&rdquo;
                            </p>
                          </div>
                        </div>

                        {/* Explanation & Fix */}
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <p className="text-xs font-medium text-slate-400 mb-1.5">
                              Why this was flagged
                            </p>
                            <p className="text-sm text-slate-300 leading-relaxed">
                              {issue.explanation}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-violet-300 mb-1.5">
                              Suggested correction
                            </p>
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {issue.suggestion}
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onJumpToScene(issue.sceneNumber)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors cursor-pointer"
                          >
                            <span>Open Scene {issue.sceneNumber}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onJumpToScene(issue.referenceSceneNumber)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 border border-white/10 hover:border-white/25 rounded-lg transition-colors cursor-pointer"
                          >
                            <span>Compare Scene {issue.referenceSceneNumber}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleResolved(issue.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-emerald-300 border border-white/10 hover:border-emerald-500/30 rounded-lg transition-colors cursor-pointer ml-auto"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{issue.resolved ? "Reopen Issue" : "Mark Resolved"}</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* RAG Retrieved Context Pairs Index */}
      {project.analysis.retrievedPairs.length > 0 && (
        <div className="bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.07]">
            <h2 className="text-base font-semibold text-white">RAG Retrieved Scene Pairs</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              High-similarity historical comparisons used to ground verification
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-xs text-slate-500 border-b border-white/[0.06]">
                  <th className="py-3 px-6 font-medium">Current Scene</th>
                  <th className="py-3 px-4 font-medium">Retrieved Prior Scene</th>
                  <th className="py-3 px-4 font-medium">Shared Characters</th>
                  <th className="py-3 px-6 font-medium text-right">Similarity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {project.analysis.retrievedPairs.map((pair, idx) => (
                  <tr
                    key={`${pair.currentSceneNumber}-${pair.priorSceneNumber}-${idx}`}
                    onClick={() => onJumpToScene(pair.currentSceneNumber)}
                    className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-6 text-xs font-mono text-white">
                      Scene {pair.currentSceneNumber} · {pair.currentHeading}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-cyan-300">
                      Scene {pair.priorSceneNumber} · {pair.priorHeading}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400">
                      {pair.sharedCharacters.join(", ") || "Scene context"}
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-xs text-emerald-400 tabular-nums">
                      {pair.similarity.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
