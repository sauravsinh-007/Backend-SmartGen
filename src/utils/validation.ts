import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
  name: z.string().min(1, 'Name is required').min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const addClothingSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(100),
  categoryGroup: z.string().min(1, 'Category is required'),
  category: z.string().min(1, 'Specific category is required'),
  colorPrimary: z.string().min(1, 'Color is required'),
  brand: z.string().optional(),
  size: z.string().optional(),
  material: z.string().optional(),
  style: z.string().optional(),
  season: z.array(z.string()).min(1, 'Select at least one season'),
  occasion: z.array(z.string()).min(1, 'Select at least one occasion'),
  notes: z.string().max(500).optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type AddClothingFormData = z.infer<typeof addClothingSchema>;
