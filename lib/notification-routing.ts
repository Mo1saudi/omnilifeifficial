export type OmniNotificationTarget = {
  kind: "task" | "habit";
  id: string;
};

export function supportsNativeNotifications(platform: string) {
  return platform === "android" || platform === "ios";
}

export function buildOmniNotificationRoute(target: OmniNotificationTarget) {
  const params = new URLSearchParams({ screen: target.kind === "task" ? "tasks" : "habits", targetId: target.id });
  return `/?${params.toString()}`;
}

export function parseOmniNotificationTarget(data: unknown): OmniNotificationTarget | null {
  if (!data || typeof data !== "object") return null;
  const candidate = (data as Record<string, unknown>).target;
  if (!candidate || typeof candidate !== "object") return null;

  const { kind, id } = candidate as Record<string, unknown>;
  if ((kind !== "task" && kind !== "habit") || typeof id !== "string" || !id.trim()) return null;
  return { kind, id };
}
