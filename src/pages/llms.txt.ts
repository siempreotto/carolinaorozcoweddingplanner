import type { APIContext } from 'astro';
import { llms } from '../lib/llms';
export async function GET({ site }: APIContext) {
  return new Response(await llms(site!, false), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
