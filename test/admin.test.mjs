import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAdminSession } from '../lib/auth/policy.mjs';
import { parseFirmFields, validSlug } from '../lib/firm-fields.mjs';

test('signed-out direct mutation is rejected before any profile query', async()=>{
  await assert.rejects(checkAdminSession(null,()=>{throw new Error('must not query');}),/Unauthorized/);
});
test('signed-in non-admin and missing profile cannot write',async()=>{
  const session={user:{id:'ordinary-user',role:'admin'},session:{expiresAt:new Date(Date.now()+60000)}};
  await assert.rejects(checkAdminSession(session,async()=>({role:'user'})),/Forbidden/);
  await assert.rejects(checkAdminSession(session,async()=>null),/Forbidden/);
});
test('only database profile matched to verified user grants admin',async()=>{
  const result=await checkAdminSession({user:{id:'verified-id'},session:{expiresAt:new Date(Date.now()+60000)}},async id=>{
    assert.equal(id,'verified-id');return {username:'admin',role:'admin'};
  });
  assert.equal(result.profile.username,'admin');
});
test('expired sessions and missing expiry fail closed',async()=>{
  for (const session of [{user:{id:'admin'},session:{expiresAt:new Date(0)}},{user:{id:'admin'}}]) {
    await assert.rejects(checkAdminSession(session,()=>{throw new Error('must not query');}),/Unauthorized/);
  }
});
const form=(patch={})=>{
  const data=new FormData();
  for (const [key,value] of Object.entries({slug:'test-firm',name:'Test Firm',scorePayoutReliability:'7.5',...patch})) data.set(key,value);
  return data;
};
test('invalid scores, numbers, oversized text and executable links rejected',()=>{
  for (const patch of [{scorePayoutReliability:'11'},{priceFrom:'NaN'},{founded:'2024.5'},{name:'x'.repeat(201)},{affiliateUrl:'javascript:alert(1)'},{slug:"x'; DROP TABLE firms;--"}]) {
    assert.throws(()=>parseFirmFields(form(patch)));
  }
});
test('input mapping preserves finite zero values and text fields',()=>{
  const fields=parseFirmFields(form({priceFrom:'0',markets:'futures, forex',affiliateUrl:'https://example.org',sortOrder:'-2'}));
  assert.equal(fields.price_from,0);
  assert.equal(fields.sort_order,-2);
  assert.deepEqual(fields.markets,['futures','forex']);
  assert.equal(fields.score_payout_reliability,7.5);
  assert.equal(validSlug('../other'),false);
});
