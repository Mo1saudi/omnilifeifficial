import { COOKIE_NAME } from "../shared/const.js";
import { isAuthorizedOmniAdmin } from "../shared/admin-access.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import * as db from "./db";
import { manualLoginSchema, manualRegistrationSchema } from "../shared/manual-profile-validation.js";

const omniAdminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!isAuthorizedOmniAdmin(ctx.user.email)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Administrator access is restricted." });
  }
  return next();
});

function hashManualPin(pin: string, salt: string) {
  return scryptSync(pin, salt, 64).toString("hex");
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
      const email = input.email.toLowerCase();
      const existing = await db.getManualProfileByEmail(email);
      if (existing) throw new TRPCError({ code: "CONFLICT", message: "A profile already exists for this email." });
      const pinSalt = randomBytes(16).toString("hex");
      const profile = await db.createManualProfile({
        fullName: input.fullName,
        birthDate: new Date(`${input.birthDate}T00:00:00`),
        email,
        phone: input.phone,
        secondaryContact: input.secondaryContact || null,
        pinSalt,
        pinHash: hashManualPin(input.pin, pinSalt),
      });
      return db.toPublicManualProfile(profile);
    }),
    login: publicProcedure.input(manualLoginSchema).mutation(async ({ input }) => {
      const profile = await db.getManualProfileByEmail(input.email.toLowerCase());
      if (!profile) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or PIN." });
      const expected = Buffer.from(profile.pinHash, "hex");
      const actual = Buffer.from(hashManualPin(input.pin, profile.pinSalt), "hex");
      if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or PIN." });
      }
      return db.toPublicManualProfile(profile);
    }),
  }),
  admin: router({
    audit: router({
      list: omniAdminProcedure.input(z.object({ limit: z.number().int().min(1).max(100).optional() }).optional()).query(({ input }) => db.listAdminAuditLogs(input?.limit ?? 30)),
      record: omniAdminProcedure.input(z.object({ action: z.string().min(1).max(120), targetType: z.string().min(1).max(64), targetId: z.string().max(128).optional(), details: z.string().max(2000).optional() })).mutation(({ ctx, input }) => db.createAdminAuditLog({ actorUserId: ctx.user.id, ...input })),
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
