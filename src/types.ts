export type AppRoute =
  | "landing"
  | "dashboard"
  | "upload"
  | "analysis"
  | "viewer"
  | "characters"
  | "report";

export type IssueCategory = "character" | "scene" | "narrative" | "rag";
export type IssueSeverity = "critical" | "moderate" | "minor";
export type AnalysisSource = "sample-dataset" | "gemini-live";

export interface ScriptScene {
  id: string;
  sceneNumber: number;
  heading: string;
  intExt: "INT." | "EXT." | "INT./EXT." | "OTHER";
  location: string;
  timeOfDay: string;
  characters: string[];
  content: string;
  pageEstimate: number;
}

export interface ContinuityIssue {
  id: string;
  title: string;
  category: IssueCategory;
  severity: IssueSeverity;
  confidence: number;
  sceneNumber: number;
  referenceSceneNumber: number;
  excerpt: string;
  retrievedExcerpt: string;
  explanation: string;
  suggestion: string;
  ragSimilarity: number;
  resolved?: boolean;
}

export interface CharacterRelationship {
  target: string;
  relation: string;
  tension: "ally" | "conflict" | "evolving" | "neutral";
}

export interface CharacterArcPoint {
  sceneNumber: number;
  consistency: number;
  note: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  description: string;
  avatarUrl?: string;
  firstAppearance: number;
  sceneAppearances: number[];
  traits: string[];
  relationships: CharacterRelationship[];
  arcSummary: string;
  consistencyRating: number;
  timeline: CharacterArcPoint[];
}

export interface RetrievedPair {
  currentSceneNumber: number;
  currentHeading: string;
  priorSceneNumber: number;
  priorHeading: string;
  sharedCharacters: string[];
  similarity: number;
}

export interface ScriptAnalysis {
  source: AnalysisSource;
  model: string;
  embeddingModel: string;
  embeddingDimensions: number | null;
  analyzedAt: string;
  overallScore: number;
  characterScore: number;
  sceneScore: number;
  narrativeScore: number;
  executiveSummary: string;
  aiInsights: string[];
  issues: ContinuityIssue[];
  characters: CharacterProfile[];
  retrievedPairs: RetrievedPair[];
}

export interface ScriptProject {
  id: string;
  title: string;
  genre: string;
  format: "PDF" | "DOCX" | "TXT" | "Sample";
  fileName: string;
  writer: string;
  uploadedAt: string;
  pageCount: number;
  rawText: string;
  scenes: ScriptScene[];
  analysis: ScriptAnalysis;
}

export interface AssistantEvidence {
  sceneNumber: number;
  heading: string;
  quote: string;
  relevance: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  source?: AnalysisSource;
  retrievalMethod?: string;
  citedScenes?: number[];
  evidence?: AssistantEvidence[];
  followUpQuestions?: string[];
  error?: boolean;
}

export interface ToastNotice {
  id: string;
  title: string;
  description?: string;
  tone: "info" | "success" | "warning" | "error";
}
