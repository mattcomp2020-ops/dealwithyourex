import type { LedgerStatus, ScheduleStatus, TimelineSource } from "@/db/schema";

/** Pill colours for case-file statuses, shared by the client pages and the owner view. */
export const ledgerPill: Record<LedgerStatus, string> = {
  claimed: "bg-sun-light text-ink",
  agreed: "bg-teal-light text-teal-dark",
  paid: "bg-plum-light text-plum",
  disputed: "bg-pink-light text-pink-dark",
};

export const sourcePill: Record<TimelineSource, string> = {
  client_statement: "bg-sun-light text-ink",
  document: "bg-teal-light text-teal-dark",
  platform_event: "bg-plum-light text-plum",
  third_party_confirmation: "bg-pink-light text-pink-dark",
};

export const schedulePill: Record<ScheduleStatus, string> = {
  proposed: "bg-sun-light text-ink",
  agreed: "bg-teal-light text-teal-dark",
  declined: "bg-pink-light text-pink-dark",
  withdrawn: "bg-line/70 text-muted",
};
