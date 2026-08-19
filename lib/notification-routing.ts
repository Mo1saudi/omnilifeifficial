export type OmniNotificationTarget = {
  kind: "task" | "habit" | "finance" | "ideas" | "dashboard";
  id: string;
};

export function supportsNativeNotifications(platform: string) {
  return platform === "android" || platform === "ios";
}

export function buildOmniNotificationRoute(target: OmniNotificationTarget) {
  const screen = target.kind === "task" ? "tasks" : target.kind === "habit" ? "habits" : target.kind;
  const params = new URLSearchParams({ screen, targetId: target.id });
  return `/?${params.toString()}`;
}

export function parseOmniNotificationTarget(data: unknown): OmniNotificationTarget | null {
  if (!data || typeof data !== "object") return null;
  const candidate = (data as Record<string, unknown>).target;
  if (!candidate || typeof candidate !== "object") return null;

  const { kind, id } = candidate as Record<string, unknown>;
  if ((kind !== "task" && kind !== "habit" && kind !== "finance" && kind !== "ideas" && kind !== "dashboard") || typeof id !== "string" || !id.trim()) return null;
  return { kind, id };
}
