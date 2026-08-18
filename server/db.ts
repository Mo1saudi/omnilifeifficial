import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { adminAuditLogs, manualProfiles, notificationCampaignDeliveries, notificationCampaigns, notificationDevices, type AdminAuditLog, type InsertAdminAuditLog, type InsertManualProfile, type InsertNotificationCampaign, type InsertNotificationDevice, type ManualProfile, InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createAdminAuditLog(input: Omit<InsertAdminAuditLog, "id" | "createdAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available for audit logging");
  const result = await db.insert(adminAuditLogs).values(input);
  return result[0].insertId;
}

export async function listAdminAuditLogs(limit = 30): Promise<AdminAuditLog[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(adminAuditLogs).orderBy(desc(adminAuditLogs.createdAt)).limit(limit);
}

export type PublicManualProfile = Pick<ManualProfile, "id" | "fullName" | "birthDate" | "email" | "phone" | "secondaryContact">;

export function toPublicManualProfile(profile: ManualProfile): PublicManualProfile {
  const { id, fullName, birthDate, email, phone, secondaryContact } = profile;
  return { id, fullName, birthDate, email, phone, secondaryContact };
}

export async function getManualProfileByEmail(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available for manual profile access");
  const result = await db.select().from(manualProfiles).where(eq(manualProfiles.email, email.toLowerCase())).limit(1);
  return result[0];
}

export async function createManualProfile(input: InsertManualProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available for manual profile registration");
  const result = await db.insert(manualProfiles).values(input);
  const id = result[0].insertId;
  const created = await db.select().from(manualProfiles).where(eq(manualProfiles.id, Number(id))).limit(1);
  if (!created[0]) throw new Error("Manual profile was not created");
  return created[0];
}

export type NotificationAudience = "all_opted_in" | "manual_users" | "oauth_users";
export type NotificationCampaignStatus = "draft" | "scheduled" | "sending" | "sent" | "failed" | "cancelled";

export async function upsertNotificationDevice(input: Omit<InsertNotificationDevice, "id" | "createdAt" | "updatedAt" | "lastSeenAt">) {
  const database = await getDb();
  if (!database) throw new Error("Database not available for device registration");
  await database.insert(notificationDevices).values({ ...input, lastSeenAt: new Date() }).onDuplicateKeyUpdate({
    set: {
      userId: input.userId ?? null,
      manualEmail: input.manualEmail?.toLowerCase() ?? null,
      platform: input.platform,
      optedIn: input.optedIn,
      active: true,
      lastSeenAt: new Date(),
    },
  });
  const row = await database.select().from(notificationDevices).where(eq(notificationDevices.expoPushToken, input.expoPushToken)).limit(1);
  if (!row[0]) throw new Error("Device registration was not saved");
  return row[0];
}

export async function setNotificationDeviceOptIn(expoPushToken: string, optedIn: boolean) {
  const database = await getDb();
  if (!database) throw new Error("Database not available for device preferences");
  await database.update(notificationDevices).set({ optedIn, active: optedIn, lastSeenAt: new Date() }).where(eq(notificationDevices.expoPushToken, expoPushToken));
}

export async function listActiveNotificationDevices(audience: NotificationAudience) {
  const database = await getDb();
  if (!database) return [];
  const base = and(eq(notificationDevices.active, true), eq(notificationDevices.optedIn, true));
  const filter = audience === "manual_users" ? and(base, isNotNull(notificationDevices.manualEmail)) : audience === "oauth_users" ? and(base, isNotNull(notificationDevices.userId), isNull(notificationDevices.manualEmail)) : base;
  return database.select().from(notificationDevices).where(filter);
}

export async function deactivateNotificationDevice(id: number) {
  const database = await getDb();
  if (!database) return;
  await database.update(notificationDevices).set({ active: false }).where(eq(notificationDevices.id, id));
}

export async function createNotificationCampaign(input: Omit<InsertNotificationCampaign, "id" | "createdAt" | "updatedAt">) {
  const database = await getDb();
  if (!database) throw new Error("Database not available for notification campaigns");
  const result = await database.insert(notificationCampaigns).values(input);
  const rows = await database.select().from(notificationCampaigns).where(eq(notificationCampaigns.id, Number(result[0].insertId))).limit(1);
  if (!rows[0]) throw new Error("Campaign was not created");
  return rows[0];
}

export async function getNotificationCampaign(id: number) {
  const database = await getDb();
  if (!database) return undefined;
  const rows = await database.select().from(notificationCampaigns).where(eq(notificationCampaigns.id, id)).limit(1);
  return rows[0];
}

export async function getNotificationCampaignByTaskUid(taskUid: string) {
  const database = await getDb();
  if (!database) return undefined;
  const rows = await database.select().from(notificationCampaigns).where(eq(notificationCampaigns.scheduleCronTaskUid, taskUid)).limit(1);
  return rows[0];
}

export async function listNotificationCampaigns(limit = 20) {
  const database = await getDb();
  if (!database) return [];
  return database.select().from(notificationCampaigns).orderBy(desc(notificationCampaigns.createdAt)).limit(limit);
}

export async function updateNotificationCampaign(id: number, values: Partial<Pick<InsertNotificationCampaign, "status" | "scheduledAt" | "scheduleCronTaskUid" | "sentAt">>) {
  const database = await getDb();
  if (!database) throw new Error("Database not available for notification campaigns");
  await database.update(notificationCampaigns).set(values).where(eq(notificationCampaigns.id, id));
}

export async function createNotificationCampaignDelivery(input: { campaignId: number; deviceId: number; expoTicketId?: string | null; status: "queued" | "accepted" | "failed" | "invalid_token"; error?: string | null }) {
  const database = await getDb();
  if (!database) throw new Error("Database not available for notification deliveries");
  await database.insert(notificationCampaignDeliveries).values(input).onDuplicateKeyUpdate({
    set: { expoTicketId: input.expoTicketId ?? null, status: input.status, error: input.error ?? null },
  });
}
