import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, "Name is too short").max(100),
  email: z.string().email("Enter a valid email"),
  photoUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  password: z
    .string()
    .min(6, "Minimum 6 characters")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[a-z]/, "Must include a lowercase letter"),
  role: z.enum(["store_manager", "customer"], { message: "Select a role" }),
});
export type RegisterValues = z.infer<typeof registerSchema>;

export const addressSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  phone: z.string().min(7, "Contact number is required"),
  line1: z.string().min(3, "Address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().optional(),
  postalCode: z.string().min(2, "Postal code is required"),
  country: z.string().min(2, "Country is required"),
});
export type AddressValues = z.infer<typeof addressSchema>;
