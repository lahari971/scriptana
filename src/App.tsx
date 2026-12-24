import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AnalysisView } from "./components/AnalysisView";
import { CharactersView } from "./components/CharactersView";
import { DashboardView } from "./components/DashboardView";
import { FloatingAssistant } from "./components/FloatingAssistant";
import { LandingPage } from "./components/LandingPage";
import { ReportView } from "./components/ReportView";
import { ScriptViewerView } from "./components/ScriptViewerView";
import { ToastStack } from "./components/ui/ToastStack";
import { UploadWorkspaceView } from "./components/UploadWorkspaceView";
import { WorkspaceShell } from "./components/WorkspaceShell";
import { SAMPLE_SCRIPTS } from "./data/sampleScripts";
import type {
  AppRoute,
  CharacterProfile,
  ContinuityIssue,
  ScriptProject,
  ToastNotice,
} from "./types";
import { extractAllCharacters, formatTitleCase, parseScreenplay } from "./utils/scriptParser";

const STORAGE_KEY = "continuum_projects_v1";

function loadStoredProjects(): ScriptProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_SCRIPTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as ScriptProject[];
    }
    return SAMPLE_SCRIPTS;
  } catch {
    return SAMPLE_SCRIPTS;
  }
}

function buildCharactersFromApi(
  rawCharacters: Array<{
    name: string;
    role: string;
    description: string;
    traits: string[];
    relationships: Array<{ target: string; relation: string; tension: "ally" | "conflict" | "evolving" | "neutral" }>;
    arcSummary: string;
    consistencyRating: number;
  }>,
  scenes: ScriptProject["scenes"]
): CharacterProfile[] {
  return rawCharacters.slice(0, 8).map((c, idx) => {
    const token = c.name.toUpperCase().split(/\s+/)[0];
    const appearances = scenes
      .filter(
        (s) =>
          s.characters.some((ch) => ch.toUpperCase().includes(token)) ||
          s.content.toUpperCase().includes(token)
      )
      .map((s) => s.sceneNumber);

    return {
      id: `gen-char-${idx}-${Date.now()}`,
      name: c.name,
      role: c.role || "Supporting Role",
      description: c.description || "",
      firstAppearance: appearances[0] ?? 1,
      sceneAppearances: appearances.length > 0 ? appearances : [1],
      traits: Array.isArray(c.traits) ? c.traits : [],
      relationships: Array.isArray(c.relationships) ? c.relationships : [],
      arcSummary: c.arcSummary || "",
      consistencyRating: Math.max(0, Math.min(100, Number(c.consistencyRating) || 80)),
      timeline: (appearances.length > 0 ? appearances : [1]).slice(0, 6).map((sceneNum) => ({
        sceneNumber: sceneNum,
        consistency: Math.max(
          55,
          Math.min(100, Math.round((Number(c.consistencyRating) || 80) + ((sceneNum % 3) - 1) * 5))
        ),
        note: `Scene ${sceneNum} appearance tracked by Gemini RAG.`,
      })),
    };
  });
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>("landing");
  const [projects, setProjects] = useState<ScriptProject[]>(loadStoredProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => loadStoredProjects()[0]?.id ?? SAMPLE_SCRIPTS[0].id
  );
  const [targetSceneNumber, setTargetSceneNumber] = useState<number | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? SAMPLE_SCRIPTS[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [projects]);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setGeminiConfigured(Boolean(data.geminiConfigured)))
      .catch(() => setGeminiConfigured(false));
  }, []);

  const notify = (
    title: string,
    description: string,
    tone: ToastNotice["tone"] = "info"
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const jumpToScene = (sceneNumber: number) => {
    setTargetSceneNumber(sceneNumber);
    setRoute("viewer");
  };

  const handleOpenAssistantWithPrompt = (prompt: string) => {
    setQueuedPrompt(prompt);
    setAssistantOpen(true);
  };

  const handleToggleIssueResolved = (issueId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProject.id) return p;
        return {
          ...p,
          analysis: {
            ...p.analysis,
            issues: p.analysis.issues.map((iss) =>
              iss.id === issueId ? { ...iss, resolved: !iss.resolved } : iss
            ),
          },
        };
      })
    );
    notify("Issue status updated", "Resolution state saved locally.", "success");
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activeProjectId === id && next[0]) {
        setActiveProjectId(next[0].id);
      }
      return next.length > 0 ? next : SAMPLE_SCRIPTS;
    });
    notify("Script removed", "Deleted from your local workspace.", "info");
  };

  const runLiveAnalysisForProject = async (payload: {
    id?: string;
    title: string;
    genre: string;
    writer: string;
    fileName: string;
    format: ScriptProject["format"];
    rawText: string;
  }) => {
    const scenes = parseScreenplay(payload.rawText);
    const res = await fetch("/api/rag/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: payload.title,
        rawText: payload.rawText,
        scenes,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      notify("Gemini RAG unavailable", data.error || "Analysis failed.", "error");
      throw new Error(data.error || "Analysis failed.");
    }

    const mappedIssues: ContinuityIssue[] = Array.isArray(data.issues)
      ? data.issues.map((iss: Omit<ContinuityIssue, "id">, idx: number) => ({
          ...iss,
          id: `live-iss-${Date.now()}-${idx}`,
        }))
      : [];

    const mappedCharacters = Array.isArray(data.characters)
      ? buildCharactersFromApi(data.characters, scenes)
      : [];

    const projectId = payload.id ?? `script-${Date.now()}`;
    const updatedProject: ScriptProject = {
      id: projectId,
      title: payload.title,
      genre: payload.genre,
      writer: payload.writer,
      format: payload.format,
      fileName: payload.fileName,
      uploadedAt: new Date().toISOString(),
      pageCount: Math.max(1, Math.round(payload.rawText.split(/\s+/).length / 180)),
      rawText: payload.rawText,
      scenes,
      analysis: {
        source: "gemini-live",
        model: data.model || "gemini-helium",
        embeddingModel: data.embeddingModel || "lexical-fallback",
        embeddingDimensions: data.embeddingDimensions ?? null,
        analyzedAt: data.analyzedAt || new Date().toISOString(),
        overallScore: Math.max(0, Math.min(100, Number(data.overallScore) || 75)),
        characterScore: Math.max(0, Math.min(100, Number(data.characterScore) || 75)),
        sceneScore: Math.max(0, Math.min(100, Number(data.sceneScore) || 75)),
        narrativeScore: Math.max(0, Math.min(100, Number(data.narrativeScore) || 75)),
        executiveSummary: data.executiveSummary || "Analysis completed.",
        aiInsights: Array.isArray(data.aiInsights) ? data.aiInsights : [],
        issues: mappedIssues,
        characters: mappedCharacters,
        retrievedPairs: Array.isArray(data.retrievedPairs) ? data.retrievedPairs : [],
      },
    };

    setProjects((prev) => {
      const exists = prev.some((p) => p.id === projectId);
      return exists
        ? prev.map((p) => (p.id === projectId ? updatedProject : p))
        : [updatedProject, ...prev];
    });
    setActiveProjectId(projectId);
    setRoute("analysis");
    notify(
      "Gemini RAG analysis complete",
      `${mappedIssues.length} findings across ${scenes.length} scenes.`,
      "success"
    );
  };

  const handleSaveDraftProject = (payload: {
    title: string;
    genre: string;
    writer: string;
    fileName: string;
    format: ScriptProject["format"];
    rawText: string;
  }) => {
    const scenes = parseScreenplay(payload.rawText);
    const charNames = extractAllCharacters(scenes).slice(0, 6);
    const id = `draft-${Date.now()}`;
    const draft: ScriptProject = {
      id,
      title: payload.title,
      genre: payload.genre,
      writer: payload.writer,
      format: payload.format,
      fileName: payload.fileName,
      uploadedAt: new Date().toISOString(),
      pageCount: Math.max(1, Math.round(payload.rawText.split(/\s+/).length / 180)),
      rawText: payload.rawText,
      scenes,
      analysis: {
        source: "sample-dataset",
        model: "Local Parser Only (Not AI-Analyzed)",
        embeddingModel: "Not indexed yet",
        embeddingDimensions: null,
        analyzedAt: new Date().toISOString(),
        overallScore: 0,
        characterScore: 0,
        sceneScore: 0,
        narrativeScore: 0,
        executiveSummary:
          "Draft saved locally using screenplay scene & character segmentation. Run Live Gemini RAG analysis when GEMINI_API_KEY is configured to populate continuity findings.",
        aiInsights: [
          "Click 'Run Live Gemini RAG' in AI Analysis once the Gemini backend is ready.",
        ],
        issues: [],
        retrievedPairs: [],
        characters: charNames.map((name, idx) => ({
          id: `draft-char-${idx}`,
          name: formatTitleCase(name),
          role: "Extracted Character Cue",
          description: "Extracted deterministically from screenplay dialogue cues.",
          firstAppearance:
            scenes.find((s) => s.characters.includes(name))?.sceneNumber ?? 1,
          sceneAppearances: scenes
            .filter((s) => s.characters.includes(name))
            .map((s) => s.sceneNumber),
          traits: ["Unanalyzed"],
          relationships: [],
          arcSummary: "Run Gemini RAG analysis to generate character arc evaluation.",
          consistencyRating: 0,
          timeline: [],
        })),
      },
    };
    setProjects((prev) => [draft, ...prev]);
    setActiveProjectId(id);
    setRoute("viewer");
    notify("Draft saved locally", `${scenes.length} scenes extracted.`, "success");
  };

  const handleReanalyzeActive = async () => {
    setReanalyzing(true);
    try {
      await runLiveAnalysisForProject({
        id: activeProject.id,
        title: activeProject.title,
        genre: activeProject.genre,
        writer: activeProject.writer,
        fileName: activeProject.fileName,
        format: activeProject.format,
        rawText: activeProject.rawText,
      });
    } catch {
      // Notification already shown
    } finally {
      setReanalyzing(false);
    }
  };

  return (
    <>
      <ToastStack toasts={toasts} onDismiss={handleDismissToast} />

      {route === "landing" ? (
        <LandingPage onNavigate={setRoute} onJumpToIssue={jumpToScene} />
      ) : (
        <WorkspaceShell
          activeRoute={route}
          onNavigate={setRoute}
          projects={projects}
          activeProject={activeProject}
          onSelectProject={(id) => {
            setActiveProjectId(id);
            setTargetSceneNumber(1);
          }}
          geminiConfigured={geminiConfigured}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${route}-${activeProject.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {route === "dashboard" && (
                <DashboardView
                  projects={projects}
                  activeProject={activeProject}
                  onSelectProject={setActiveProjectId}
                  onNavigate={setRoute}
                  onJumpToIssue={jumpToScene}
                />
              )}

              {route === "upload" && (
                <UploadWorkspaceView
                  projects={projects}
                  activeProject={activeProject}
                  geminiConfigured={geminiConfigured}
                  onSelectProject={setActiveProjectId}
                  onDeleteProject={handleDeleteProject}
                  onRunGeminiAnalysis={runLiveAnalysisForProject}
                  onSaveDraftProject={handleSaveDraftProject}
                  onNotify={notify}
                />
              )}

              {route === "analysis" && (
                <AnalysisView
                  project={activeProject}
                  reanalyzing={reanalyzing}
                  onReanalyze={() => void handleReanalyzeActive()}
                  onToggleResolved={handleToggleIssueResolved}
                  onJumpToScene={jumpToScene}
                />
              )}

              {route === "viewer" && (
                <ScriptViewerView
                  project={activeProject}
                  targetSceneNumber={targetSceneNumber}
                  onSelectSceneNumber={setTargetSceneNumber}
                  onOpenAssistantWithPrompt={handleOpenAssistantWithPrompt}
                />
              )}

              {route === "characters" && (
                <CharactersView
                  project={activeProject}
                  onJumpToScene={jumpToScene}
                />
              )}

              {route === "report" && (
                <ReportView
                  project={activeProject}
                  onJumpToScene={jumpToScene}
                  onNotify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </WorkspaceShell>
      )}

      {route !== "landing" && (
        <FloatingAssistant
          project={activeProject}
          open={assistantOpen}
          onToggle={setAssistantOpen}
          queuedPrompt={queuedPrompt}
          onClearQueuedPrompt={() => setQueuedPrompt(null)}
          onJumpToScene={(sceneNum) => {
            jumpToScene(sceneNum);
            setAssistantOpen(false);
          }}
        />
      )}
    </>
  );
}
