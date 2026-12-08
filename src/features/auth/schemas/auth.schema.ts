import { z } from "zod";
export function authSchema(register: boolean, en = true) {
  return z
    .object({
      email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
      password: z
        .string()
        .min(register ? 6 : 1)
        .max(128),
      confirmPassword: register ? z.string().min(6) : z.string().optional(),
      consent: register ? z.literal(true) : z.boolean().optional(),
    })
    .refine((data) => !register || data.password === data.confirmPassword, {
      message: en ? "Passwords do not match" : "পাসওয়ার্ড দুটি মিলছে না।",
      path: ["confirmPassword"],
    });
}
