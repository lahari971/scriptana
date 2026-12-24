import {
  ArrowRight,
  BookOpen,
  FileBarChart2,
  FileSearch,
  Lightbulb,
  Upload,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AppRoute, ScriptProject } from "../types";
import { AnimatedCounter } from "./ui/AnimatedCounter";
import { SeverityLabel } from "./ui/SeverityLabel";

interface DashboardViewProps {
  projects: ScriptProject[];
  activeProject: ScriptProject;
  onSelectProject: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
  onJumpToIssue: (sceneNumber: number) => void;
}

const CATEGORY_COLORS = {
  character: "#8B5CF6",
  scene: "#22D3EE",
  narrative: "#F59E0B",
  rag: "#10B981",
};

export function DashboardView({
  projects,
  activeProject,
  onSelectProject,
  onNavigate,
  onJumpToIssue,
}: DashboardViewProps) {
  const totalIssuesAll = projects.reduce((sum, p) => sum + p.analysis.issues.length, 0);
  const totalCharactersAll = projects.reduce((sum, p) => sum + p.analysis.characters.length, 0);
  const avgConsistency = Math.round(
    projects.reduce((sum, p) => sum + p.analysis.overallScore, 0) / Math.max(1, projects.length)
  );

  const issueBreakdownData = (["character", "scene", "narrative", "rag"] as const).map(
    (category) => ({
      name:
        category === "rag"
          ? "RAG Context"
          : category.charAt(0).toUpperCase() + category.slice(1),
      count: activeProject.analysis.issues.filter((i) => i.category === category).length,
      color: CATEGORY_COLORS[category],
    })
  );

  const radarData = [
    { metric: "Overall", score: activeProject.analysis.overallScore },
    { metric: "Character", score: activeProject.analysis.characterScore },
    { metric: "Scene", score: activeProject.analysis.sceneScore },
    { metric: "Narrative", score: activeProject.analysis.narrativeScore },
    {
      metric: "RAG Grounding",
      score: activeProject.analysis.retrievedPairs.length
        ? Math.round(
            (activeProject.analysis.retrievedPairs.reduce((a, b) => a + b.similarity, 0) /
              activeProject.analysis.retrievedPairs.length) *
              100
          )
        : 78,
    },
  ];

  const recentIssues = activeProject.analysis.issues.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400 mb-1.5">
            Active script · {activeProject.genre} ·{" "}
            {activeProject.analysis.source === "gemini-live"
              ? "Gemini RAG Analysis"
              : "Sample Dataset"}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {activeProject.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("analysis")}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSearch className="w-4 h-4" />
            <span>Inspect Analysis</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("viewer")}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 bg-[#121722] border border-white/10 hover:border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Script Viewer</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("report")}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 bg-[#121722] border border-white/10 hover:border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileBarChart2 className="w-4 h-4" />
            <span>Report</span>
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-5">
          <p className="text-xs text-slate-400">Scripts analyzed</p>
          <p className="mt-2 text-3xl font-bold text-white">
            <AnimatedCounter value={projects.length} />
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeProject.scenes.length} scenes in active draft
          </p>
        </div>

        <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-5">
          <p className="text-xs text-slate-400">Continuity issues</p>
          <p className="mt-2 text-3xl font-bold text-white">
            <AnimatedCounter value={totalIssuesAll} />
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeProject.analysis.issues.filter((i) => i.severity === "critical").length} critical in active script
          </p>
        </div>

        <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-5">
          <p className="text-xs text-slate-400">Characters tracked</p>
          <p className="mt-2 text-3xl font-bold text-white">
            <AnimatedCounter value={totalCharactersAll} />
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeProject.analysis.characters.length} in {activeProject.title}
          </p>
        </div>

        <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-5">
          <p className="text-xs text-slate-400">Narrative consistency</p>
          <p className="mt-2 text-3xl font-bold text-white">
            <AnimatedCounter value={activeProject.analysis.overallScore} suffix="%" />
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Library avg {avgConsistency}%
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#121722] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-white">Issues by Verification Lens</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Distribution across {activeProject.title}
              </p>
            </div>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {activeProject.analysis.issues.length} findings
            </span>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={issueBreakdownData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94A3B8", fontSize: 12 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#94A3B8", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  contentStyle={{
                    backgroundColor: "#0F131D",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#F8FAFC",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={54}>
                  {issueBreakdownData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#121722] border border-white/[0.08] rounded-xl p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-white">Consistency Profile</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Score breakdown across narrative dimensions
            </p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: "#CBD5E1", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F131D",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#F8FAFC",
                  }}
                />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.28}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Split: Projects Table + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-white">Recent Projects</h2>
            <button
              type="button"
              onClick={() => onNavigate("upload")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Add Script</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-xs text-slate-500 border-b border-white/[0.06]">
                  <th className="py-3 px-6 font-medium">Title</th>
                  <th className="py-3 px-4 font-medium">Source</th>
                  <th className="py-3 px-4 font-medium text-right">Scenes</th>
                  <th className="py-3 px-4 font-medium text-right">Issues</th>
                  <th className="py-3 px-6 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {projects.map((project) => {
                  const isActive = project.id === activeProject.id;
                  return (
                    <tr
                      key={project.id}
                      onClick={() => onSelectProject(project.id)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? "bg-violet-500/10" : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <td className="py-3.5 px-6">
                        <p className="font-medium text-white">{project.title}</p>
                        <p className="text-xs text-slate-500">{project.genre}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                        {project.analysis.source === "gemini-live" ? "Gemini RAG" : "Sample"}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-300 tabular-nums">
                        {project.scenes.length}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-300 tabular-nums">
                        {project.analysis.issues.length}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono text-xs font-semibold text-white tabular-nums">
                        {project.analysis.overallScore}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#121722] border border-white/[0.08] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Editorial Insights</h2>
            </div>
            <ul className="space-y-3.5">
              {activeProject.analysis.aiInsights.map((insight, idx) => (
                <li
                  key={idx}
                  className="text-sm text-slate-300 leading-relaxed pb-3.5 border-b border-white/[0.06] last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-xs text-slate-500 mr-2 tabular-nums">
                    0{idx + 1}
                  </span>
                  {insight}
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("characters")}
            className="mt-6 w-full py-2.5 text-sm font-medium text-violet-200 bg-violet-600/15 hover:bg-violet-600/25 border border-violet-500/25 rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Explore Character Arcs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Recent Continuity Alerts */}
      <div className="bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-white">Priority Continuity Findings</h2>
          <button
            type="button"
            onClick={() => onNavigate("analysis")}
            className="text-xs font-medium text-violet-300 hover:text-violet-200 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="divide-y divide-white/[0.05]">
          {recentIssues.map((issue) => (
            <button
              key={issue.id}
              type="button"
              onClick={() => onJumpToIssue(issue.sceneNumber)}
              className="w-full px-6 py-4 text-left hover:bg-white/[0.03] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mb-1">
                  <SeverityLabel severity={issue.severity} />
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{issue.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Scene {issue.sceneNumber} vs Scene {issue.referenceSceneNumber}
                  </span>
                </div>
                <p className="text-sm font-medium text-white truncate">{issue.title}</p>
              </div>
              <span className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                {issue.confidence}% confidence →
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
