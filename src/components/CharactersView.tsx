import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CharacterProfile, ScriptProject } from "../types";

interface CharactersViewProps {
  project: ScriptProject;
  onJumpToScene: (sceneNumber: number) => void;
}

const EDGE_COLORS = {
  ally: "#10B981",
  conflict: "#F87171",
  evolving: "#8B5CF6",
  neutral: "#64748B",
};

function CharacterAvatar({ character }: { character: CharacterProfile }) {
  const [failed, setFailed] = useState(false);
  const initials = character.name
    .replace(/^Dr\.\s+/i, "")
    .replace(/^Detective\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  if (character.avatarUrl && !failed) {
    return (
      <img
        src={character.avatarUrl}
        alt={`Portrait of ${character.name}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
      />
    );
  }

  return (
    <div className="w-12 h-12 rounded-xl shrink-0 bg-gradient-to-br from-violet-600/35 to-cyan-600/25 border border-white/10 flex items-center justify-center text-sm font-semibold text-white">
      {initials || "?"}
    </div>
  );
}

export function CharactersView({ project, onJumpToScene }: CharactersViewProps) {
  const characters = project.analysis.characters;
  const [selectedId, setSelectedId] = useState<string>(characters[0]?.id ?? "");

  const activeChar =
    characters.find((c) => c.id === selectedId) ?? characters[0] ?? null;

  // Layout nodes on a clean SVG circle for interactive relationship graph
  const graphLayout = useMemo(() => {
    const cx = 210;
    const cy = 165;
    const radius = characters.length <= 2 ? 90 : 108;
    return characters.map((char, idx) => {
      const angle = (idx / Math.max(1, characters.length)) * Math.PI * 2 - Math.PI / 2;
      return {
        char,
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
      };
    });
  }, [characters]);

  const edges = useMemo(() => {
    const list: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      tension: "ally" | "conflict" | "evolving" | "neutral";
      label: string;
      involvesSelected: boolean;
    }> = [];
    const seen = new Set<string>();

    for (const sourceNode of graphLayout) {
      for (const rel of sourceNode.char.relationships) {
        const targetNode = graphLayout.find(
          (n) => n.char.name.toLowerCase() === rel.target.toLowerCase() ||
                 n.char.name.toLowerCase().includes(rel.target.toLowerCase().split(" ")[0])
        );
        if (!targetNode || targetNode.char.id === sourceNode.char.id) continue;
        const pairKey = [sourceNode.char.id, targetNode.char.id].sort().join("--");
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);

        list.push({
          key: pairKey,
          x1: sourceNode.x,
          y1: sourceNode.y,
          x2: targetNode.x,
          y2: targetNode.y,
          tension: rel.tension,
          label: rel.relation,
          involvesSelected:
            sourceNode.char.id === activeChar?.id || targetNode.char.id === activeChar?.id,
        });
      }
    }
    return list;
  }, [graphLayout, activeChar]);

  if (!activeChar) {
    return (
      <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-10 text-center">
        <h1 className="text-xl font-bold text-white">No character profiles yet</h1>
        <p className="text-sm text-slate-400 mt-2">
          Run Gemini RAG analysis on this screenplay to build character arcs and relationship maps.
        </p>
      </div>
    );
  }

  const timelineData = activeChar.timeline.map((pt) => ({
    scene: `S${pt.sceneNumber}`,
    sceneNumber: pt.sceneNumber,
    consistency: pt.consistency,
    note: pt.note,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-slate-400 mb-1.5">
          {project.title} · {characters.length} tracked profiles
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Character Tracking Dashboard
        </h1>
      </div>

      {/* Character Selector Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {characters.map((char) => {
          const isSelected = char.id === activeChar.id;
          return (
            <button
              key={char.id}
              type="button"
              onClick={() => setSelectedId(char.id)}
              className={`text-left rounded-xl p-4 border transition-colors flex items-center gap-3.5 cursor-pointer ${
                isSelected
                  ? "bg-violet-600/15 border-violet-500/45"
                  : "bg-[#121722] border-white/[0.08] hover:border-white/20"
              }`}
            >
              <CharacterAvatar character={char} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{char.name}</p>
                <p className="text-xs text-slate-400 truncate">{char.role}</p>
                <p className="text-xs font-mono text-violet-300 mt-1 tabular-nums">
                  {char.consistencyRating}% consistent
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Profile + Relationship Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#121722] border border-white/[0.08] rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <CharacterAvatar character={activeChar} />
              <div>
                <h2 className="text-xl font-bold text-white">{activeChar.name}</h2>
                <p className="text-sm text-slate-400">
                  {activeChar.role} · First appearance: Scene {activeChar.firstAppearance}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-400">Consistency rating</p>
              <p className="text-2xl font-bold font-mono text-white tabular-nums">
                {activeChar.consistencyRating}%
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{activeChar.description}</p>

          <div className="grid sm:grid-cols-2 gap-5 pt-4 border-t border-white/[0.07]">
            <div>
              <p className="text-xs font-medium text-slate-400 mb-2">Core personality traits</p>
              <p className="text-sm text-slate-200">{activeChar.traits.join(" · ")}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400 mb-2">Arc continuity note</p>
              <p className="text-sm text-slate-300 leading-relaxed">{activeChar.arcSummary}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.07]">
            <p className="text-xs font-medium text-slate-400 mb-2.5">Scene appearances</p>
            <div className="flex flex-wrap gap-2">
              {activeChar.sceneAppearances.map((sceneNum) => (
                <button
                  key={sceneNum}
                  type="button"
                  onClick={() => onJumpToScene(sceneNum)}
                  className="px-2.5 py-1 text-xs font-mono text-slate-200 bg-[#0B0D12] border border-white/10 hover:border-violet-400/50 hover:text-white rounded-md transition-colors cursor-pointer tabular-nums"
                >
                  Scene {sceneNum}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.07]">
            <p className="text-xs font-medium text-slate-400 mb-3">Tracked relationships</p>
            <div className="space-y-2.5">
              {activeChar.relationships.map((rel) => (
                <div
                  key={rel.target}
                  className="flex items-center justify-between gap-4 py-2 border-b border-white/[0.05] last:border-b-0 text-sm"
                >
                  <div>
                    <span className="text-white font-medium">{rel.target}</span>
                    <span className="text-slate-500 mx-2">·</span>
                    <span className="text-slate-400">{rel.relation}</span>
                  </div>
                  <span
                    className="text-xs font-medium capitalize whitespace-nowrap shrink-0"
                    style={{ color: EDGE_COLORS[rel.tension] }}
                  >
                    {rel.tension}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Relationship Graph */}
        <div className="lg:col-span-5 bg-[#121722] border border-white/[0.08] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Relationship Network</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any character node to inspect their connections and arc
            </p>
          </div>

          <div className="my-4 bg-[#0B0D12] border border-white/[0.06] rounded-xl overflow-hidden">
            <svg viewBox="0 0 420 330" className="w-full h-auto" role="img" aria-label="Character relationship graph">
              {edges.map((edge) => (
                <line
                  key={edge.key}
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke={EDGE_COLORS[edge.tension]}
                  strokeWidth={edge.involvesSelected ? 2.5 : 1.2}
                  strokeOpacity={edge.involvesSelected ? 0.9 : 0.3}
                  strokeDasharray={edge.tension === "evolving" ? "5 4" : undefined}
                />
              ))}

              {graphLayout.map(({ char, x, y }) => {
                const selected = char.id === activeChar.id;
                const firstName = char.name.replace(/^(Dr\.|Detective)\s+/i, "").split(" ")[0];
                return (
                  <g
                    key={char.id}
                    onClick={() => setSelectedId(char.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={selected ? 26 : 21}
                      fill={selected ? "#8B5CF6" : "#171D2B"}
                      stroke={selected ? "#C4B5FD" : "rgba(255,255,255,0.22)"}
                      strokeWidth={selected ? 2.5 : 1.5}
                    />
                    <text
                      x={x}
                      y={y + 4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                    >
                      {char.consistencyRating}%
                    </text>
                    <text
                      x={x}
                      y={y + 42}
                      textAnchor="middle"
                      fill={selected ? "#FFFFFF" : "#CBD5E1"}
                      fontSize="11.5"
                      fontFamily="DM Sans, sans-serif"
                      fontWeight={selected ? "600" : "500"}
                    >
                      {firstName}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-emerald-400" /> Ally
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-red-400" /> Conflict
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-violet-400" /> Evolving
            </span>
          </div>
        </div>
      </div>

      {/* Development Timeline Chart */}
      <div className="bg-[#121722] border border-white/[0.08] rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-semibold text-white">
              {activeChar.name} — Consistency Timeline
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Scene-by-scene behavioral and prop continuity stability
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToScene(activeChar.firstAppearance)}
            className="text-xs font-medium text-violet-300 hover:text-violet-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Jump to first scene</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="charConsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="scene"
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F131D",
                  borderColor: "rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  fontSize: "12px",
                  color: "#F8FAFC",
                }}
              />
              <Area
                type="monotone"
                dataKey="consistency"
                stroke="#8B5CF6"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#charConsGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeChar.timeline.map((pt) => (
            <button
              key={pt.sceneNumber}
              type="button"
              onClick={() => onJumpToScene(pt.sceneNumber)}
              className="text-left p-3 rounded-lg bg-[#0B0D12] border border-white/[0.06] hover:border-violet-400/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs font-mono mb-1 tabular-nums">
                <span className="text-cyan-400">Scene {pt.sceneNumber}</span>
                <span className="text-white">{pt.consistency}%</span>
              </div>
              <p className="text-xs text-slate-400 leading-snug">{pt.note}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
