import { z } from 'zod';
const email = z.string().trim().max(254).email('Enter a valid email address.').toLowerCase();
export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, 'Enter your password.').max(256),
});
export const updateProfileSchema = z.strictObject({
  businessName: z.string().trim().min(1, 'Enter a business name.').max(120),
  contactEmail: email,
});
export type UpdateProfile = z.infer<typeof updateProfileSchema>;
