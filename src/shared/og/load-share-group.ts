import { getDb } from '@/db/client';
import { getPublicGroup } from '@/shared/api/services/groups.service';

export interface ShareGroup {
  name: string;
  budgetAmount: number | null;
  exchangeDate: string | null;
}

/** Datos para la vista previa del link; null si el grupo no existe o la base falla (se usa lo genérico). */
export async function loadShareGroup(slug: string): Promise<ShareGroup | null> {
  try {
    const { name, budgetAmount, exchangeDate } = await getPublicGroup(getDb(), slug, null);
    return { name, budgetAmount, exchangeDate };
  } catch {
    return null;
  }
}
