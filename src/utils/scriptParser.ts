import type { ScriptScene } from "../types";

const HEADING_REGEX = /^(INT\.\/EXT\.|INT\/EXT\.|I\/E\.|INT\.|EXT\.)\s+.+$/i;
const CHARACTER_CUE_REGEX = /^([A-Z][A-Z0-9 .'\-]{1,30})(?:\s*\([^)]*\))?$/;

const NON_CHARACTER_LINES = new Set([
  "CUT TO",
  "FADE IN",
  "FADE OUT",
  "FADE TO BLACK",
  "DISSOLVE TO",
  "SMASH CUT TO",
  "MATCH CUT TO",
  "INTERCUT",
  "CONTINUED",
  "MORE",
  "TITLE",
  "SUPER",
  "MONTAGE",
  "END MONTAGE",
  "THE END",
  "BACK TO SCENE",
  "LATER",
  "FLASHBACK",
  "END FLASHBACK",
  "BLACK",
]);

function normalizeTimeOfDay(rawHeading: string): string {
  const parts = rawHeading.split(/\s+[-–—]\s+/);
  if (parts.length >= 2) {
    return parts[parts.length - 1].replace(/\([^)]*\)/g, "").trim().toUpperCase();
  }
  return "UNSPECIFIED";
}

function normalizeLocation(rawHeading: string): string {
  const withoutPrefix = rawHeading.replace(/^(INT\.\/EXT\.|INT\/EXT\.|I\/E\.|INT\.|EXT\.)\s+/i, "");
  const parts = withoutPrefix.split(/\s+[-–—]\s+/);
  return parts[0].trim();
}

function normalizeIntExt(rawHeading: string): ScriptScene["intExt"] {
  const upper = rawHeading.toUpperCase();
  if (upper.startsWith("INT./EXT.") || upper.startsWith("INT/EXT.") || upper.startsWith("I/E.")) {
    return "INT./EXT.";
  }
  if (upper.startsWith("INT.")) return "INT.";
  if (upper.startsWith("EXT.")) return "EXT.";
  return "OTHER";
}

function extractCharactersFromBlock(lines: string[]): string[] {
  const counts = new Map<string, number>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.length > 34) continue;
    if (line.endsWith(":") || line.endsWith(".") || line.endsWith("!") || line.endsWith("?")) continue;
    if (HEADING_REGEX.test(line)) continue;

    const match = line.match(CHARACTER_CUE_REGEX);
    if (!match) continue;

    const candidate = match[1].trim().replace(/\s+/g, " ");
    if (NON_CHARACTER_LINES.has(candidate)) continue;
    if (candidate.split(" ").length > 4) continue;

    // Look ahead: character cues are usually followed by dialogue or parenthetical
    const nextLine = lines[i + 1]?.trim() ?? "";
    if (!nextLine || HEADING_REGEX.test(nextLine)) continue;
    if (nextLine === nextLine.toUpperCase() && nextLine.length > 8 && !nextLine.startsWith("(")) continue;

    counts.set(candidate, (counts.get(candidate) ?? 0) + 1);
  }

  return Array.from(counts.keys());
}

export function parseScreenplay(rawText: string): ScriptScene[] {
  const cleaned = rawText.replace(/\r\n/g, "\n").trim();
  if (!cleaned) return [];

  const allLines = cleaned.split("\n");
  const scenes: ScriptScene[] = [];

  let currentHeading = "";
  let currentLines: string[] = [];

  const flushScene = () => {
    const content = currentLines.join("\n").trim();
    if (!currentHeading && !content) return;
    const heading = currentHeading || `SCENE ${scenes.length + 1} - GENERAL`;
    const wordCount = content.split(/\s+/).filter(Boolean).length;
    const characters = extractCharactersFromBlock(currentLines);

    scenes.push({
      id: `scene-${scenes.length + 1}`,
      sceneNumber: scenes.length + 1,
      heading,
      intExt: normalizeIntExt(heading),
      location: normalizeLocation(heading),
      timeOfDay: normalizeTimeOfDay(heading),
      characters,
      content,
      pageEstimate: Number(Math.max(0.25, wordCount / 180).toFixed(2)),
    });
  };

  for (const line of allLines) {
    const trimmed = line.trim();
    if (HEADING_REGEX.test(trimmed)) {
      if (currentHeading || currentLines.some((l) => l.trim().length > 0)) {
        flushScene();
      }
      currentHeading = trimmed.toUpperCase();
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }

  flushScene();

  // Fallback if user pasted plain prose without INT./EXT. headers
  if (scenes.length === 1 && scenes[0].intExt === "OTHER" && cleaned.length > 1600) {
    const paragraphs = cleaned.split(/\n{2,}/).filter((p) => p.trim().length > 0);
    const chunked: ScriptScene[] = [];
    const chunkSize = Math.max(1, Math.ceil(paragraphs.length / Math.min(6, Math.ceil(cleaned.length / 900))));
    for (let i = 0; i < paragraphs.length; i += chunkSize) {
      const text = paragraphs.slice(i, i + chunkSize).join("\n\n");
      const lines = text.split("\n");
      chunked.push({
        id: `scene-${chunked.length + 1}`,
        sceneNumber: chunked.length + 1,
        heading: `SEGMENT ${chunked.length + 1} - NARRATIVE BLOCK`,
        intExt: "OTHER",
        location: `Section ${chunked.length + 1}`,
        timeOfDay: "CONTINUOUS",
        characters: extractCharactersFromBlock(lines),
        content: text,
        pageEstimate: Number(Math.max(0.3, text.split(/\s+/).length / 180).toFixed(2)),
      });
    }
    return chunked;
  }

  return scenes;
}

export function extractAllCharacters(scenes: ScriptScene[]): string[] {
  const tally = new Map<string, number>();
  for (const scene of scenes) {
    for (const ch of scene.characters) {
      tally.set(ch, (tally.get(ch) ?? 0) + 1);
    }
  }
  return Array.from(tally.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
}

export function formatTitleCase(name: string): string {
  return name
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
