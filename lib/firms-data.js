import 'server-only';
import { database } from './db';
import { shapeFirm } from './firms';

export async function getFirms() {
  const { rows } = await database().query('SELECT * FROM public.firms ORDER BY sort_order, slug');
  return rows.map(shapeFirm).sort((a, b) => b.trust - a.trust);
}
export async function getFirm(slug) {
  const { rows } = await database().query('SELECT * FROM public.firms WHERE slug=$1', [slug]);
  return rows[0] ? shapeFirm(rows[0]) : null;
}