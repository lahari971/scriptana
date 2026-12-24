import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import type { IssueSeverity } from "../../types";

interface SeverityLabelProps {
  severity: IssueSeverity;
  className?: string;
}

const CONFIG: Record<
  IssueSeverity,
  { label: string; colorClass: string; Icon: typeof AlertTriangle }
> = {
  critical: {
    label: "Critical",
    colorClass: "text-red-400",
    Icon: XCircle,
  },
  moderate: {
    label: "Moderate",
    colorClass: "text-amber-400",
    Icon: AlertTriangle,
  },
  minor: {
    label: "Minor",
    colorClass: "text-cyan-400",
    Icon: Info,
  },
};

export function SeverityLabel({ severity, className = "" }: SeverityLabelProps) {
  const { label, colorClass, Icon } = CONFIG[severity];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${colorClass} ${className}`}>
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function ResolvedLabel() {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap shrink-0">
      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Resolved</span>
    </span>
  );
}
