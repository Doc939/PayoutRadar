"use server";
import { revalidatePath } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { database } from '../../lib/db';
import { getAuth } from '../../lib/auth/server';
import { requireAdmin } from '../../lib/auth/admin';
import { FIRM_COLUMNS, parseFirmFields, validSlug } from '../../lib/firm-fields.mjs';

function refresh(slug, oldSlug) {
  for (const path of ['/admin','/','/offers',...(slug?[`/firms/${slug}`]:[]),...(oldSlug?[`/firms/${oldSlug}`]:[])]) revalidatePath(path);
}
function safeError(error) {
  if (['Unauthorized','Forbidden'].includes(error.message)) return { error: 'Admin access required.' };
  if (error.code === '23505') return { error: 'This slug already exists.' };
  return { error: 'Unable to save changes. Check the fields and try again.' };
}
export async function createFirm(formData) {
  try {
    await requireAdmin();
    const fields=parseFirmFields(formData);
    await database().query(`INSERT INTO public.firms (${FIRM_COLUMNS.join(',')}) VALUES (${FIRM_COLUMNS.map((_,i)=>`$${i+1}`).join(',')})`,FIRM_COLUMNS.map(k=>fields[k]));
    refresh(fields.slug); return {success:true};
  } catch(error) { return safeError(error); }
}
export async function updateFirm(originalSlug, formData) {
  try {
    await requireAdmin();
    if (!validSlug(originalSlug)) throw new Error('Invalid slug');
    const fields=parseFirmFields(formData);
    const result=await database().query(`UPDATE public.firms SET ${FIRM_COLUMNS.map((k,i)=>`${k}=$${i+1}`).join(',')},updated_at=now() WHERE slug=$${FIRM_COLUMNS.length+1}`, [...FIRM_COLUMNS.map(k=>fields[k]),originalSlug]);
    if (!result.rowCount) return {error:'Firm not found.'};
    refresh(fields.slug,originalSlug); return {success:true};
  } catch(error) { return safeError(error); }
}
export async function deleteFirm(slug) {
  try {
    await requireAdmin();
    if (!validSlug(slug)) throw new Error('Invalid slug');
    const result=await database().query('DELETE FROM public.firms WHERE slug=$1',[slug]);
    if (!result.rowCount) return {error:'Firm not found.'};
    refresh(slug); return {success:true};
  } catch(error) { return safeError(error); }
}
export async function uploadFirmLogo(slug, formData) {
  try {
    await requireAdmin();
    if (!validSlug(slug)) throw new Error('Invalid slug');
    const file=formData.get('logo');
    const extensions={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'};
    if (!file || typeof file.arrayBuffer!=='function' || file.size<=0 || file.size>1024*1024 || !extensions[file.type]) return {error:'Use a PNG, JPEG, WebP or GIF under 1 MB.'};
    const {rows}=await database().query('SELECT slug FROM public.firms WHERE slug=$1',[slug]);
    if (!rows.length) return {error:'Firm not found.'};
    if (!process.env.AWS_ENDPOINT_URL_S3) throw new Error('Storage unavailable');
    const bytes=Buffer.from(await file.arrayBuffer());
    // Check the signature as well as the browser-provided MIME type; no SVG/HTML.
    const signature = file.type==='image/png' ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) :
      file.type==='image/jpeg' ? bytes[0]===255 && bytes[1]===216 && bytes[2]===255 :
      file.type==='image/gif' ? ['GIF87a','GIF89a'].includes(bytes.subarray(0,6).toString()) :
      bytes.subarray(0,4).toString()==='RIFF' && bytes.subarray(8,12).toString()==='WEBP';
    if (!signature) return {error:'Invalid image file.'};
    const key=`${slug}/${randomUUID()}.${extensions[file.type]}`;
    const bucket='firm-logos';
    const s3=new S3Client({forcePathStyle:true});
    await s3.send(new PutObjectCommand({Bucket:bucket,Key:key,Body:bytes,ContentType:file.type,CacheControl:'public, max-age=31536000, immutable'}));
    const logoUrl=`${process.env.AWS_ENDPOINT_URL_S3.replace(/\/$/,'')}/${bucket}/${key}`;
    await database().query('UPDATE public.firms SET logo_url=$1,updated_at=now() WHERE slug=$2',[logoUrl,slug]);
    refresh(slug); return {success:true,logoUrl};
  } catch(error) { return safeError(error); }
}
export async function signOut() {
  await getAuth().signOut();
  refresh();
}