import type { APIContext } from 'astro';
import { llms } from '../lib/llms';
export async function GET({ site }: APIContext) {
  return new Response(await llms(site!, true), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
