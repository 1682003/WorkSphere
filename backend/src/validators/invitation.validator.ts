import { z } from "zod";

export const invitationSchema = z.object({
  email: z.string().trim().email().max(254),
  role: z.enum(["project_manager", "member"]),
});
