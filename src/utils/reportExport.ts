import { jsPDF } from "jspdf";
import type { ScriptProject } from "../types";

export function exportReportJson(project: ScriptProject): void {
  const payload = {
    title: project.title,
    writer: project.writer,
    genre: project.genre,
    exportedAt: new Date().toISOString(),
    analysisSource: project.analysis.source,
    model: project.analysis.model,
    scores: {
      overall: project.analysis.overallScore,
      character: project.analysis.characterScore,
      scene: project.analysis.sceneScore,
      narrative: project.analysis.narrativeScore,
    },
    executiveSummary: project.analysis.executiveSummary,
    issues: project.analysis.issues,
    characters: project.analysis.characters,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_continuity_report.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportReportPdf(project: ScriptProject): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxLineWidth = pageWidth - margin * 2;
  let y = 54;

  const ensureSpace = (needed: number) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 54;
    }
  };

  // Header
  doc.setFillColor(11, 13, 18);
  doc.rect(0, 0, pageWidth, 108, "F");
  doc.setTextColor(139, 92, 246);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("CONTINUUM  ·  SCRIPT CONTINUITY REPORT", margin, 40);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text(project.title, margin, 68);

  doc.setTextColor(180, 190, 210);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const sourceLabel =
    project.analysis.source === "gemini-live" ? "Gemini RAG Analysis" : "Precomputed Sample Dataset";
  doc.text(
    `${project.genre}  ·  ${project.scenes.length} Scenes  ·  ${project.analysis.characters.length} Characters  ·  ${sourceLabel}`,
    margin,
    88
  );

  y = 136;

  // Scores Grid
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Consistency Scores", margin, y);
  y += 14;

  const scoreBoxes = [
    { label: "Overall", value: project.analysis.overallScore },
    { label: "Character", value: project.analysis.characterScore },
    { label: "Scene", value: project.analysis.sceneScore },
    { label: "Narrative", value: project.analysis.narrativeScore },
  ];
  const boxWidth = (maxLineWidth - 24) / 4;
  scoreBoxes.forEach((b, i) => {
    const x = margin + i * (boxWidth + 8);
    doc.setFillColor(244, 245, 250);
    doc.roundedRect(x, y, boxWidth, 52, 6, 6, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(b.label, x + 12, y + 20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text(`${b.value}%`, x + 12, y + 42);
  });
  y += 74;

  // Executive Summary
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text("Executive Summary", margin, y);
  y += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(project.analysis.executiveSummary, maxLineWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 14 + 18;

  // Detailed Findings
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(`Detailed Continuity Findings (${project.analysis.issues.length})`, margin, y);
  y += 16;

  project.analysis.issues.forEach((issue, idx) => {
    ensureSpace(115);

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    const titleLines = doc.splitTextToSize(`${idx + 1}. ${issue.title}`, maxLineWidth);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 13;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Severity: ${issue.severity.toUpperCase()}  ·  Category: ${issue.category.toUpperCase()}  ·  Scene ${issue.sceneNumber} vs Scene ${issue.referenceSceneNumber}  ·  Confidence: ${issue.confidence}%`,
      margin,
      y + 2
    );
    y += 16;

    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const expLines = doc.splitTextToSize(`Explanation: ${issue.explanation}`, maxLineWidth);
    ensureSpace(expLines.length * 12 + 30);
    doc.text(expLines, margin, y);
    y += expLines.length * 12 + 6;

    doc.setTextColor(109, 40, 217);
    const sugLines = doc.splitTextToSize(`Suggested Fix: ${issue.suggestion}`, maxLineWidth);
    doc.text(sugLines, margin, y);
    y += sugLines.length * 12 + 12;
  });

  doc.save(`${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_continuity_report.pdf`);
}
