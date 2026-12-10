import { CircleCheck, CircleHelp, OctagonX, TriangleAlert } from "lucide-react";
import type { Status } from "../domain/assessment/types";
import { statusLabel } from "./format";

const icons = {
  favourable: CircleCheck,
  caution: TriangleAlert,
  unfavourable: OctagonX,
  insufficient: CircleHelp,
} as const;

export default function StatusMark({
  status,
  compact = false,
}: {
  status: Status;
  compact?: boolean;
}) {
  const Icon = icons[status];
  return (
    <span className="status-mark" data-status={status}>
      <Icon aria-hidden="true" />
      <span className={compact ? "sr-only" : ""}>{statusLabel[status]}</span>
    </span>
  );
}
