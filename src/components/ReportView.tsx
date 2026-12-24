import { ArrowRight, Download, FileJson } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { ScriptProject } from "../types";
import { exportReportJson, exportReportPdf } from "../utils/reportExport";
import { AnimatedCounter } from "./ui/AnimatedCounter";
import { ResolvedLabel, SeverityLabel } from "./ui/SeverityLabel";

interface ReportViewProps {
  project: ScriptProject;
  onJumpToScene: (sceneNumber: number) => void;
  onNotify: (title: string, description: string, tone: "info" | "success" | "warning" | "error") => void;
}

export function ReportView({ project, onJumpToScene, onNotify }: ReportViewProps) {
  const issues = project.analysis.issues;
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const moderateCount = issues.filter((i) => i.severity === "moderate").length;
  const minorCount = issues.filter((i) => i.severity === "minor").length;

  const pieData = [
    { name: "Critical", value: criticalCount, color: "#F87171" },
    { name: "Moderate", value: moderateCount, color: "#F59E0B" },
    { name: "Minor", value: minorCount, color: "#22D3EE" },
  ].filter((d) => d.value > 0);

  const handleDownloadPdf = () => {
    exportReportPdf(project);
    onNotify("PDF Report downloaded", `${project.title} report exported.`, "success");
  };

  const handleExportJson = () => {
    exportReportJson(project);
    onNotify("JSON Report exported", `Structured findings saved for ${project.title}.`, "success");
  };

  return (
    <div className="space-y-7">
      {/* Header + Export buttons */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-1.5">
            {project.analysis.source === "gemini-live"
              ? `Gemini RAG Analysis · ${project.analysis.model}`
              : "Precomputed Sample Dataset"}{" "}
            · {new Date(project.analysis.analyzedAt).toLocaleDateString()}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Continuity Report — {project.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF Report</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#121722] border border-white/10 hover:border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileJson className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Overall & Sub-category Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-[#121722] border border-white/[0.08] rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            <div>
              <p className="text-xs text-slate-400">Overall consistency</p>
              <p className="mt-1.5 text-3xl font-bold text-white">
                <AnimatedCounter value={project.analysis.overallScore} suffix="%" />
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Character score</p>
              <p className="mt-1.5 text-3xl font-bold text-violet-300">
                <AnimatedCounter value={project.analysis.characterScore} suffix="%" />
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Scene continuity</p>
              <p className="mt-1.5 text-3xl font-bold text-cyan-300">
                <AnimatedCounter value={project.analysis.sceneScore} suffix="%" />
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Narrative score</p>
              <p className="mt-1.5 text-3xl font-bold text-emerald-300">
                <AnimatedCounter value={project.analysis.narrativeScore} suffix="%" />
              </p>
            </div>
          </div>

          <div className="pt-5 border-t border-white/[0.07]">
            <h2 className="text-sm font-semibold text-white mb-2">Executive Summary</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {project.analysis.executiveSummary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/[0.07]">
            <div>
              <p className="text-xs text-red-400">Critical issues</p>
              <p className="text-2xl font-bold font-mono text-white mt-1 tabular-nums">
                {criticalCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-amber-400">Moderate issues</p>
              <p className="text-2xl font-bold font-mono text-white mt-1 tabular-nums">
                {moderateCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-cyan-400">Minor issues</p>
              <p className="text-2xl font-bold font-mono text-white mt-1 tabular-nums">
                {minorCount}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#121722] border border-white/[0.08] rounded-xl p-6 flex flex-col">
          <h2 className="text-base font-semibold text-white">Severity Breakdown</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {issues.length} total issues detected
          </p>
          <div className="h-[200px] w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F131D",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#F8FAFC",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-5 text-xs text-slate-400 mt-auto">
            {pieData.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: d.color }} />
                {d.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Explanations & Suggested Corrections */}
      <div className="bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.07]">
          <h2 className="text-base font-semibold text-white">
            Detailed Issue Log &amp; Corrections
          </h2>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {issues.map((issue, idx) => (
            <div key={issue.id} className="p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                  <span className="font-mono text-slate-500 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {issue.resolved ? (
                    <ResolvedLabel />
                  ) : (
                    <SeverityLabel severity={issue.severity} />
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{issue.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Scene {issue.sceneNumber} vs Scene {issue.referenceSceneNumber}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToScene(issue.sceneNumber)}
                  className="text-xs font-medium text-violet-300 hover:text-violet-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Jump to scene</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="text-base font-semibold text-white">{issue.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{issue.explanation}</p>
              <p className="text-sm text-violet-200/90 leading-relaxed">
                <span className="font-medium text-violet-300">Suggested fix: </span>
                {issue.suggestion}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
