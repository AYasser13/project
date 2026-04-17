import { z } from "zod/v4";

export const SignupRequest = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  role: z.enum(["OWNER", "SHOPPER"]).default("SHOPPER"),
});
export type SignupRequest = z.infer<typeof SignupRequest>;

export const LoginRequest = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginRequest = z.infer<typeof LoginRequest>;

export const AuthUser = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  createdAt: z.string(),
});
export type AuthUser = z.infer<typeof AuthUser>;

export const AuthResponse = z.object({
  user: AuthUser,
});
export type AuthResponse = z.infer<typeof AuthResponse>;

export const AuthError = z.object({
  error: z.string(),
});
export type AuthError = z.infer<typeof AuthError>;
