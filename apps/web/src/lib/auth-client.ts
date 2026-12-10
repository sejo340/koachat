"use client";
import { createAuthClient } from "better-auth/client";
import { organizationClient, lastLoginMethodClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [organizationClient(), lastLoginMethodClient()],
});