import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// This module is used only by Astro frontmatter, never by browser scripts.
const root = resolve('public/branding');
const manifest: {
  tokens: Record<string, string>;
  assets: { id: string; path: string; size: { width: number; height: number } | null }[];
} = JSON.parse(readFileSync(resolve(root, 'manifest.json'), 'utf8'));

export function brandAsset(id: string) {
  const asset = manifest.assets.find(asset => asset.id === id);
  if (!asset) throw new Error(`Missing branding asset: ${id}`);
  return { ...asset, url: `/branding/${asset.path}` };
}

export function brandSVG(id: string) {
  return readFileSync(resolve(root, brandAsset(id).path), 'utf8');
}

export const brandTokens = manifest.tokens;
