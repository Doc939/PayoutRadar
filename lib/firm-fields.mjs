export const FIRM_COLUMNS = ['slug','name','markets','country','founded','price_from','max_allocation','payout_split','payout_frequency','drawdown_type','consistency_rule','min_trading_days','platforms','promo_discount','promo_code','affiliate_url','score_payout_reliability','score_rule_transparency','score_dispute_handling','blurb','sort_order'];

export function validSlug(value) {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 100;
}
export function parseFirmFields(form) {
  const text = (key, max=500) => {
    const value = form.get(key);
    if (value == null || value === '') return null;
    if (typeof value !== 'string' || value.length > max) throw new Error(`Invalid ${key}.`);
    return value.trim() || null;
  };
  const num = (key, min=0, max=1000000000, integer=false) => {
    const value = text(key, 40);
    if (value == null) return null;
    const result=Number(value);
    if (!Number.isFinite(result) || result<min || result>max || (integer && !Number.isInteger(result))) throw new Error(`Invalid ${key}.`);
    return result;
  };
  const csv = (key) => (text(key, 1000)||'').split(',').map(s=>s.trim()).filter(Boolean);
  const slug=text('slug',100), name=text('name',200);
  if (!validSlug(slug) || !name) throw new Error('A valid slug and name are required.');
  const affiliate=text('affiliateUrl',2048)||'#';
  if (affiliate !== '#') {
    let url; try { url=new URL(affiliate); } catch { throw new Error('Invalid affiliate URL.'); }
    if (!['https:','http:'].includes(url.protocol)) throw new Error('Invalid affiliate URL.');
  }
  return {
    slug,name,markets:csv('markets'),country:text('country',100),founded:num('founded',1800,2200,true),price_from:num('priceFrom'),
    max_allocation:text('maxAllocation'),payout_split:text('payoutSplit'),payout_frequency:text('payoutFrequency'),drawdown_type:text('drawdownType'),
    consistency_rule:text('consistencyRule'),min_trading_days:num('minTradingDays',0,3650,true),platforms:csv('platforms'),
    promo_discount:text('promoDiscount'),promo_code:text('promoCode'),affiliate_url:affiliate,
    score_payout_reliability:num('scorePayoutReliability',0,10),score_rule_transparency:num('scoreRuleTransparency',0,10),score_dispute_handling:num('scoreDisputeHandling',0,10),
    blurb:text('blurb',10000),sort_order:num('sortOrder',-100000,100000,true)??0,
  };
}
