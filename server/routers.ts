import { COOKIE_NAME } from "../shared/const.js";
import { isAuthorizedOmniAdmin } from "../shared/admin-access.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { parse as parseCookie } from "cookie";
import { createHeartbeatJob } from "./_core/heartbeat";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { scryptSync, timingSafeEqual } from "crypto";
import * as db from "./db";
import { dispatchNotificationCampaign } from "./notification-campaign-service";
import { manualLoginSchema, manualRegistrationSchema, telegramPasswordResetConfirmationSchema, telegramPasswordResetRequestSchema } from "../shared/manual-profile-validation.js";
import * as supabase from "./supabase";

const omniAdminProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!isAuthorizedOmniAdmin(ctx.user?.email ?? ctx.manualUserEmail)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Administrator access is restricted." });
  }
  return next();
});

const campaignInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(3).max(500),
  category: z.enum(["announcement", "promotion", "usage_tip", "rating_reminder", "habit_tip", "task_tip"]),
  audience: z.enum(["all_opted_in", "manual_users", "oauth_users"]),
  delivery: z.enum(["send_now", "schedule"]),
  scheduledAt: z.date().optional(),
});

function campaignCron(scheduledAt: Date) {
  return `0 ${scheduledAt.getUTCMinutes()} ${scheduledAt.getUTCHours()} ${scheduledAt.getUTCDate()} ${scheduledAt.getUTCMonth() + 1} *`;
}

function matchesLegacyManualPassword(pin: string, pinSalt: string, pinHash: string) {
  const expected = Buffer.from(pinHash, "hex");
  const actual = Buffer.from(scryptSync(pin, pinSalt, 64).toString("hex"), "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function migrateVerifiedLegacyManualProfile(email: string, pin: string) {
  const legacy = await db.getManualProfileByEmail(email.toLowerCase());
  if (!legacy || !matchesLegacyManualPassword(pin, legacy.pinSalt, legacy.pinHash)) return null;
  return supabase.registerSupabaseManualProfile({
    fullName: legacy.fullName,
    birthDate: legacy.birthDate.toISOString().slice(0, 10),
    email: legacy.email,
    phone: legacy.phone,
    secondaryContact: legacy.secondaryContact ?? undefined,
    pin,
  });
}

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  manualAuth: router({
    register: publicProcedure.input(manualRegistrationSchema).mutation(async ({ input }) => {
      try {
        return await supabase.registerSupabaseManualProfile(input);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to create the account.";
        throw new TRPCError({ code: message.includes("already exists") ? "CONFLICT" : "BAD_REQUEST", message });
      }
    }),
    login: publicProcedure.input(manualLoginSchema).mutation(async ({ input }) => {
      try {
        return await supabase.loginSupabaseManualProfile(input.email, input.pin);
      } catch {
        try {
          const migrated = await migrateVerifiedLegacyManualProfile(input.email, input.pin);
          if (migrated) return migrated;
        } catch (migrationError) {
          console.error("[ManualAuth] Legacy profile migration failed", migrationError);
        }
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password." });
      }
    }),
    beginTelegramLink: publicProcedure.input(manualLoginSchema).mutation(async ({ input }) => {
      try {
        return await supabase.createTelegramLinkChallenge(input.email, input.pin);
      } catch {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Unable to start Telegram linking." });
      }
    }),
    requestTelegramPasswordReset: publicProcedure.input(telegramPasswordResetRequestSchema).mutation(async ({ input }) => {
      try {
        await supabase.requestTelegramPasswordResetByEmail(input.email);
      } catch (error) {
        console.error("[ManualAuth] Telegram reset request failed", error);
      }
      return { accepted: true } as const;
    }),
    confirmTelegramPasswordReset: publicProcedure.input(telegramPasswordResetConfirmationSchema).mutation(async ({ input }) => {
      try {
        return await supabase.confirmTelegramPasswordReset(input);
      } catch {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "The recovery code is invalid or expired." });
      }
    }),
  }),
  notifications: router({
    registerDevice: publicProcedure.input(z.object({
      expoPushToken: z.string().regex(/^(ExponentPushToken|ExpoPushToken)\[[^\]]+\]$/, "Invalid Expo push token."),
      platform: z.enum(["ios", "android"]),
      optedIn: z.boolean(),
    })).mutation(async ({ ctx, input }) => {
      if (!ctx.user?.id && !ctx.manualUserEmail) throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in before registering this device." });
      return db.upsertNotificationDevice({
        userId: ctx.user?.id ?? ctx.manualUserId ?? null,
        manualEmail: ctx.manualUserEmail ?? ctx.user?.email ?? null,
        expoPushToken: input.expoPushToken,
        platform: input.platform,
        optedIn: input.optedIn,
        active: input.optedIn,
      });
    }),
    setDeviceOptIn: publicProcedure.input(z.object({ expoPushToken: z.string().min(20), optedIn: z.boolean() })).mutation(async ({ ctx, input }) => {
      if (!ctx.user?.id && !ctx.manualUserEmail) throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in before updating notification preferences." });
      await db.setNotificationDeviceOptIn(input.expoPushToken, input.optedIn);
      return { success: true } as const;
    }),
  }),
  admin: router({
    audit: router({
      list: omniAdminProcedure.input(z.object({ limit: z.number().int().min(1).max(100).optional() }).optional()).query(({ input }) => db.listAdminAuditLogs(input?.limit ?? 30)),
      record: omniAdminProcedure.input(z.object({ action: z.string().min(1).max(120), targetType: z.string().min(1).max(64), targetId: z.string().max(128).optional(), details: z.string().max(2000).optional() })).mutation(({ ctx, input }) => {
        const actorUserId = ctx.user?.id ?? ctx.manualUserId;
        if (!actorUserId) throw new TRPCError({ code: "UNAUTHORIZED", message: "Administrator audit identity is unavailable." });
        return db.createAdminAuditLog({ actorUserId, ...input });
      }),
    }),
    campaigns: router({
      list: omniAdminProcedure.input(z.object({ limit: z.number().int().min(1).max(50).optional() }).optional()).query(({ input }) => db.listNotificationCampaigns(input?.limit ?? 20)),
      create: omniAdminProcedure.input(campaignInputSchema).mutation(async ({ ctx, input }) => {
        const actorUserId = ctx.user?.id ?? ctx.manualUserId;
        if (!actorUserId) throw new TRPCError({ code: "UNAUTHORIZED", message: "Administrator campaign identity is unavailable." });
        if (input.delivery === "schedule" && (!input.scheduledAt || input.scheduledAt.getTime() <= Date.now())) throw new TRPCError({ code: "BAD_REQUEST", message: "A future schedule time is required." });
        const campaign = await db.createNotificationCampaign({
          createdByUserId: actorUserId,
          title: input.title,
          body: input.body,
          category: input.category,
          audience: input.audience,
          status: input.delivery === "schedule" ? "scheduled" : "draft",
          scheduledAt: input.delivery === "schedule" ? input.scheduledAt! : null,
        });
        if (input.delivery === "schedule") {
          const session = parseCookie(ctx.req.headers.cookie ?? "")[COOKIE_NAME] ?? "";
          const job = await createHeartbeatJob({ name: `omni-campaign-${campaign.id}`, cron: campaignCron(input.scheduledAt!), path: "/api/scheduled/notification-campaign", payload: { campaignId: campaign.id }, description: `OMNI LIFE campaign ${campaign.id}` }, session);
          await db.updateNotificationCampaign(campaign.id, { scheduleCronTaskUid: job.taskUid });
          await db.createAdminAuditLog({ actorUserId, action: "schedule_notification_campaign", targetType: "campaign", targetId: String(campaign.id), details: `${input.category}:${input.audience}` });
          return { ...campaign, scheduleCronTaskUid: job.taskUid };
        }
        const delivery = await dispatchNotificationCampaign(campaign.id);
        await db.createAdminAuditLog({ actorUserId, action: "send_notification_campaign", targetType: "campaign", targetId: String(campaign.id), details: `${input.category}:${input.audience}:${delivery.accepted}` });
        return { ...campaign, delivery };
      }),
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
