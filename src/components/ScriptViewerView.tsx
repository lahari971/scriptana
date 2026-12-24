import { MessageSquare, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ScriptProject } from "../types";
import { extractAllCharacters } from "../utils/scriptParser";
import { ResolvedLabel, SeverityLabel } from "./ui/SeverityLabel";

interface ScriptViewerViewProps {
  project: ScriptProject;
  targetSceneNumber: number | null;
  onSelectSceneNumber: (sceneNumber: number) => void;
  onOpenAssistantWithPrompt: (prompt: string) => void;
}

export function ScriptViewerView({
  project,
  targetSceneNumber,
  onSelectSceneNumber,
  onOpenAssistantWithPrompt,
}: ScriptViewerViewProps) {
  const [selectedScene, setSelectedScene] = useState<number>(targetSceneNumber ?? 1);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightCharacter, setHighlightCharacter] = useState<string>("");
  const [rightTab, setRightTab] = useState<"alerts" | "context">("alerts");
  const sceneRefs = useRef<Record<number, HTMLElement | null>>({});

  const allCharacters = extractAllCharacters(project.scenes);

  useEffect(() => {
    if (targetSceneNumber && targetSceneNumber >= 1) {
      setSelectedScene(targetSceneNumber);
      const el = sceneRefs.current[targetSceneNumber];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [targetSceneNumber, project.id]);

  const jumpToScene = (num: number) => {
    setSelectedScene(num);
    onSelectSceneNumber(num);
    const el = sceneRefs.current[num];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const sceneIssues = project.analysis.issues.filter(
    (i) => i.sceneNumber === selectedScene || i.referenceSceneNumber === selectedScene
  );

  const visibleScenes = project.scenes.filter((scene) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      scene.heading.toLowerCase().includes(q) ||
      scene.content.toLowerCase().includes(q) ||
      scene.characters.some((c) => c.toLowerCase().includes(q))
    );
  });

  const renderScriptLine = (line: string, lineIdx: number, sceneHasIssue: boolean) => {
    const trimmed = line.trim();
    const isCue =
      trimmed.length > 0 &&
      trimmed.length <= 32 &&
      trimmed === trimmed.toUpperCase() &&
      /^[A-Z][A-Z0-9 .'\-()]+$/.test(trimmed);

    const isHighlightedChar =
      highlightCharacter &&
      line.toUpperCase().includes(highlightCharacter.toUpperCase());

    const isQueryMatch =
      searchQuery.trim().length > 1 &&
      line.toLowerCase().includes(searchQuery.toLowerCase());

    return (
      <div
        key={lineIdx}
        className={`leading-relaxed whitespace-pre-wrap rounded px-1.5 -mx-1.5 ${
          isQueryMatch
            ? "bg-violet-500/20 text-white"
            : isHighlightedChar
              ? "bg-cyan-500/15 text-cyan-100"
              : sceneHasIssue && trimmed.startsWith("\"")
                ? "bg-red-500/10"
                : ""
        } ${isCue ? "mt-3 font-semibold text-violet-200 tracking-wide" : "text-slate-300"}`}
      >
        {line || "\u00A0"}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Interactive Script Viewer
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Click any scene or detected anomaly to inspect retrieved context side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search screenplay..."
              className="bg-[#121722] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 w-52"
            />
          </div>

          <select
            value={highlightCharacter}
            onChange={(e) => setHighlightCharacter(e.target.value)}
            aria-label="Highlight character"
            className="bg-[#121722] border border-white/10 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 cursor-pointer"
          >
            <option value="" className="bg-[#121722]">Highlight character: Off</option>
            {allCharacters.map((ch) => (
              <option key={ch} value={ch} className="bg-[#121722]">
                {ch}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Split-screen workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Scene Nav + Script Text */}
        <div className="xl:col-span-8 bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden grid md:grid-cols-12">
          {/* Scene Navigation Rail */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-white/[0.07] max-h-[260px] md:max-h-[680px] overflow-y-auto p-3 space-y-1">
            <p className="text-xs font-medium text-slate-500 px-2 pb-2">
              Scenes ({project.scenes.length})
            </p>
            {project.scenes.map((scene) => {
              const issuesHere = project.analysis.issues.filter(
                (i) => i.sceneNumber === scene.sceneNumber
              ).length;
              const active = selectedScene === scene.sceneNumber;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToScene(scene.sceneNumber)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                    active
                      ? "bg-violet-600/20 border border-violet-500/35 text-white"
                      : "border border-transparent text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tabular-nums">
                      Scene {scene.sceneNumber}
                    </span>
                    {issuesHere > 0 && (
                      <span className="text-[11px] font-mono text-amber-400 tabular-nums">
                        {issuesHere} {issuesHere === 1 ? "issue" : "issues"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs truncate mt-0.5 text-slate-300">{scene.location}</p>
                </button>
              );
            })}
          </div>

          {/* Screenplay Paper Panel */}
          <div className="md:col-span-8 max-h-[680px] overflow-y-auto p-6 space-y-8 bg-[#0E121A]">
            {visibleScenes.length === 0 ? (
              <p className="text-sm text-slate-500 py-12 text-center">
                No scenes match &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              visibleScenes.map((scene) => {
                const flagged = project.analysis.issues.some(
                  (i) => i.sceneNumber === scene.sceneNumber
                );
                const isActive = selectedScene === scene.sceneNumber;
                return (
                  <section
                    key={scene.id}
                    ref={(el) => {
                      sceneRefs.current[scene.sceneNumber] = el;
                    }}
                    onClick={() => setSelectedScene(scene.sceneNumber)}
                    className={`rounded-xl p-5 border transition-colors cursor-pointer ${
                      isActive
                        ? "border-violet-500/40 bg-[#121722]"
                        : flagged
                          ? "border-amber-500/20 bg-[#121722]/60"
                          : "border-white/[0.06] bg-[#121722]/40 hover:border-white/15"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-white/[0.07]">
                      <h2 className="font-mono text-xs sm:text-sm font-semibold text-white">
                        {scene.sceneNumber}. {scene.heading}
                      </h2>
                      <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {scene.pageEstimate}p · {scene.timeOfDay}
                      </span>
                    </div>
                    <div className="font-mono text-xs leading-relaxed">
                      {scene.content
                        .split("\n")
                        .map((line, idx) => renderScriptLine(line, idx, flagged))}
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Continuity Alerts & Retrieved Context Panel */}
        <div className="xl:col-span-4 bg-[#121722] border border-white/[0.08] rounded-xl overflow-hidden flex flex-col max-h-[680px]">
          <div className="p-3 border-b border-white/[0.07] flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRightTab("alerts")}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                rightTab === "alerts"
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Alerts (Scene {selectedScene})
            </button>
            <button
              type="button"
              onClick={() => setRightTab("context")}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                rightTab === "context"
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Retrieved Context
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {rightTab === "alerts" ? (
              sceneIssues.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="text-sm text-slate-300 font-medium">
                    No continuity alerts tied directly to Scene {selectedScene}.
                  </p>
                  <p className="text-xs text-slate-500">
                    Click another flagged scene on the left or inspect all project findings below.
                  </p>
                  <div className="pt-4 text-left space-y-2 border-t border-white/[0.07]">
                    <p className="text-xs text-slate-400">Jump to flagged scene:</p>
                    {project.analysis.issues.slice(0, 4).map((iss) => (
                      <button
                        key={iss.id}
                        type="button"
                        onClick={() => jumpToScene(iss.sceneNumber)}
                        className="w-full text-left p-2.5 rounded-lg bg-[#0B0D12] border border-white/[0.07] hover:border-violet-400/40 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <SeverityLabel severity={iss.severity} />
                          <span className="font-mono">Scene {iss.sceneNumber}</span>
                        </div>
                        <p className="text-xs text-white mt-1 line-clamp-1">{iss.title}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                sceneIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="bg-[#0B0D12] border border-white/[0.08] rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      {issue.resolved ? (
                        <ResolvedLabel />
                      ) : (
                        <SeverityLabel severity={issue.severity} />
                      )}
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {issue.confidence}% conf
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{issue.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{issue.explanation}</p>
                    <div className="pt-2 border-t border-white/[0.06]">
                      <p className="text-[11px] font-medium text-violet-300 mb-1">
                        Suggested improvement
                      </p>
                      <p className="text-xs text-slate-200 leading-relaxed">{issue.suggestion}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          jumpToScene(
                            issue.sceneNumber === selectedScene
                              ? issue.referenceSceneNumber
                              : issue.sceneNumber
                          )
                        }
                        className="text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
                      >
                        Jump to Scene{" "}
                        {issue.sceneNumber === selectedScene
                          ? issue.referenceSceneNumber
                          : issue.sceneNumber}{" "}
                        →
                      </button>
                    </div>
                  </div>
                ))
              )
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Cross-scene context pairs retrieved for {project.title}.
                </p>
                {project.analysis.retrievedPairs.map((pair, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToScene(pair.priorSceneNumber)}
                    className="w-full text-left bg-[#0B0D12] border border-white/[0.08] hover:border-cyan-400/40 rounded-xl p-4 space-y-1.5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-cyan-400">
                        Scene {pair.currentSceneNumber} ↔ Scene {pair.priorSceneNumber}
                      </span>
                      <span className="text-slate-400 tabular-nums">
                        sim {pair.similarity.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-white font-medium">{pair.priorHeading}</p>
                    <p className="text-[11px] text-slate-500">
                      Shared: {pair.sharedCharacters.join(", ") || "Narrative context"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={() =>
                onOpenAssistantWithPrompt(
                  `Explain any continuity problems involving Scene ${selectedScene} and compare it with earlier scenes.`
                )
              }
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask AI About Scene {selectedScene}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
