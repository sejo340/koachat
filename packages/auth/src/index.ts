import prisma from "@koachat/db";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { lastLoginMethod, organization } from "better-auth/plugins";

export const auth = betterAuth({
	database: prismaAdapter(prisma, {
		provider: "postgresql",
	}),
	trustedOrigins: [process.env.CORS_ORIGIN || ""],
	emailAndPassword: {
		enabled: true,
	},
	plugins: [
		organization({
			organizationHooks: {
				afterDeleteOrganization: async (data) => {
					console.log("Organization deleted:", data.organization.id);
				},
			},
		}),
		lastLoginMethod(),
		nextCookies(),
	],
});