import { initTRPC, TRPCError } from "@trpc/server";
import { auth } from "@koachat/auth";
import prisma from "@koachat/db";
import { headers } from "next/headers";
import { z } from "zod";

export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth.api.getSession({ headers: opts.headers });
  return { auth: session, prisma };
};

const t = initTRPC.context<typeof createTRPCContext>().create();

export const createTRPCRouter = t.router;
export const baseProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(async (opts) => {
  if (!opts.ctx.auth?.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return opts.next({ ctx: { auth: opts.ctx.auth } });
});

export const userRouter = createTRPCRouter({
  getUsers: protectedProcedure.query(({ ctx }) =>
    ctx.prisma.user.findMany({ where: { id: ctx.auth.user.id } })
  ),
  getCurrentUser: protectedProcedure.query(({ ctx }) => ctx.auth.user),
  getSession: protectedProcedure.query(({ ctx }) => ctx.auth.session),
});

export const organizationRouter = createTRPCRouter({
  hasOrganizations: protectedProcedure.query(async () => {
    const orgs = await auth.api.listOrganizations({ headers: await headers() });
    return { hasOrganizations: orgs && orgs.length > 0, count: orgs?.length ?? 0 };
  }),
  listOrganizations: protectedProcedure.query(async () => {
    const orgs = await auth.api.listOrganizations({ headers: await headers() });
    return orgs ?? [];
  }),
  getActiveOrganization: protectedProcedure.query(async ({ ctx }) => {
    const activeOrgId = ctx.auth.session.activeOrganizationId;
    if (!activeOrgId) return null;
    const org = await auth.api.getFullOrganization({
      headers: await headers(),
      query: { organizationId: activeOrgId },
    });
    return org;
  }),
  deleteOrganization: protectedProcedure
    .input(z.object({ organizationId: z.string() }))
    .mutation(async ({ input }) => {
      await auth.api.deleteOrganization({
        body: { organizationId: input.organizationId },
        headers: await headers(),
      });
      return { success: true };
    }),

  // --- NEW INBOX PROCEDURES ---

  getInbox: protectedProcedure.query(async ({ ctx }) => {
    const activeOrgId = ctx.auth.session.activeOrganizationId;
    if (!activeOrgId) return [];

    return await ctx.prisma.contactSession.findMany({
      where: { organizationId: activeOrgId },
      include: {
        conversations: {
          include: {
            messages: { orderBy: { createdAt: "desc" }, take: 1 }, // Get latest message preview
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });
  }),

  getThread: protectedProcedure
    .input(z.object({ contactSessionId: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.prisma.contactSession.findUnique({
        where: { id: input.contactSessionId },
        include: {
          conversations: {
            include: {
              messages: { orderBy: { createdAt: "asc" } },
            },
          },
        },
      });
    }),

  sendReply: protectedProcedure
    .input(z.object({ contactSessionId: z.string(), message: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.prisma.contactSession.findUnique({
        where: { id: input.contactSessionId },
        include: { conversations: { take: 1, orderBy: { createdAt: "desc" } } },
      });

      if (!session || session.conversations.length === 0) throw new Error("No conversation found");

      return await ctx.prisma.message.create({
        data: {
          conversationId: session.conversations[0].id,
          content: input.message,
          senderType: "agent",
        },
      });
    }),
});

export const widgetRouter = createTRPCRouter({
  validateOrganization: baseProcedure
    .input(z.object({ organizationId: z.string().min(1, "Organization ID is required") }))
    .query(async ({ input }) => {
      try {
        await prisma.organization.findUniqueOrThrow({ where: { id: input.organizationId } });
        return { valid: true } as const;
      } catch {
        return { valid: false, reason: "Organization not valid." } as const;
      }
    }),

  sendMessage: baseProcedure
    .input(
      z.object({
        organizationId: z.string(),
        contactName: z.string(),
        contactEmail: z.string(),
        message: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      // 1. Find or create a Contact Session (valid for 24 hours)
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      let session = await prisma.contactSession.findFirst({
        where: {
          organizationId: input.organizationId,
          email: input.contactEmail,
          expiresAt: { gte: new Date() },
        },
      });

      if (!session) {
        session = await prisma.contactSession.create({
          data: {
            organizationId: input.organizationId,
            name: input.contactName,
            email: input.contactEmail,
            expiresAt,
          },
        });
      }

      // 2. Find or create a Conversation for this session
      let conversation = await prisma.conversation.findFirst({
        where: { contactSessionId: session.id },
      });

      if (!conversation) {
        conversation = await prisma.conversation.create({
          data: {
            organizationId: input.organizationId,
            contactSessionId: session.id,
            threadId: `thread-${Date.now()}`,
          },
        });
      }

      // 3. Save the Message
      const newMessage = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          content: input.message,
          senderType: "visitor",
        },
      });

      return { success: true, messageId: newMessage.id };
    }),

  getMessages: baseProcedure
    .input(z.object({ organizationId: z.string(), contactEmail: z.string() }))
    .query(async ({ input }) => {
      const session = await prisma.contactSession.findFirst({
        where: { organizationId: input.organizationId, email: input.contactEmail },
        include: {
          conversations: {
            include: { messages: { orderBy: { createdAt: "asc" } } },
          },
        },
      });

      if (!session || session.conversations.length === 0) return [];
      
      // Return all messages from the most recent conversation
      return session.conversations[0].messages;
    }),
});

export const appRouter = createTRPCRouter({
  user: userRouter,
  organizations: organizationRouter,
  widget: widgetRouter,
});

export type AppRouter = typeof appRouter;