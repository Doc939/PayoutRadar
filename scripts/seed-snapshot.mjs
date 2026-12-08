// Optional, explicit import of the OLD repository snapshot. Not a live-data export.
// Pass a pg Client/Pool bound to migration-test, never run automatically on deploy.
import { readFile } from 'node:fs/promises';
import { FIRM_COLUMNS } from '../lib/firm-fields.mjs';

export async function seedRepositorySnapshot(client) {
  const firms=JSON.parse(await readFile(new URL('../data/firms.json',import.meta.url),'utf8'));
  let inserted=0;
  await client.query('BEGIN');
  try {
    for (const [index,firm] of firms.entries()) {
      const fields={
        slug:firm.slug,name:firm.name,markets:firm.markets||[],country:firm.country,founded:firm.founded,price_from:firm.priceFrom,
        max_allocation:firm.maxAllocation,payout_split:firm.payoutSplit,payout_frequency:firm.payoutFrequency,
        drawdown_type:firm.drawdownType,consistency_rule:firm.consistencyRule,min_trading_days:firm.minTradingDays,
        platforms:firm.platforms||[],promo_discount:firm.promo?.discount,promo_code:firm.promo?.code,affiliate_url:firm.affiliateUrl||'#',
        score_payout_reliability:firm.scores?.payoutReliability,score_rule_transparency:firm.scores?.ruleTransparency,
        score_dispute_handling:firm.scores?.disputeHandling,blurb:firm.blurb,sort_order:index,
      };
      const result=await client.query(`INSERT INTO public.firms (${FIRM_COLUMNS.join(',')}) VALUES (${FIRM_COLUMNS.map((_,i)=>`$${i+1}`).join(',')}) ON CONFLICT (slug) DO NOTHING`,FIRM_COLUMNS.map(k=>fields[k]??null));
      inserted+=result.rowCount;
    }
    await client.query('COMMIT');
  } catch(error) { await client.query('ROLLBACK');throw error; }
  return {source:'repository snapshot at 3383a30; old/unverified',inserted,total:firms.length};
}
