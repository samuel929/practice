import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { merchants } from '../db/schema.js';
import type { UpdateProfile } from '../schemas/merchant.js';
export const publicProfile = {
  id: merchants.id,
  businessName: merchants.businessName,
  contactEmail: merchants.contactEmail,
  updatedAt: merchants.updatedAt,
};
export async function getMerchant(id: string) {
  const [merchant] = await db.select(publicProfile).from(merchants).where(eq(merchants.id, id)).limit(1);
  return merchant;
}
export async function updateMerchant(id: string, input: UpdateProfile) {
  const [merchant] = await db.update(merchants).set({ ...input, updatedAt: new Date() }).where(eq(merchants.id, id)).returning(publicProfile);
  return merchant;
}
