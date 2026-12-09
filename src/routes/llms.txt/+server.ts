import { index } from '#lib/agent-docs';

export const prerender = true;
export const GET = () => new Response(index, {
  headers: { 'Content-Type': 'text/plain; charset=utf-8' }
});
