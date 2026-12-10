export type PollStatus = "draft" | "open" | "closed";

export type PollOption = { id: string; label: string; icon?: string };

export type Poll = {
  id: string;
  ownerId: string;
  question: string;
  options: PollOption[];
  status: PollStatus;
  createdAt: number;
};

export type Aggregate = {
  status: Exclude<PollStatus, "draft">;
  total: number;
  counts: Record<string, number>;
  hourly: Record<string, number>;
};

export type ActionState = { ok: boolean; message: string } | null;
