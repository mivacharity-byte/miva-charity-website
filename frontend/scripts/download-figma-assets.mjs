import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

// These are the original image/SVG assets referenced by the designer's Figma
// Home Content desktop and mobile frames. Figma asset URLs are temporary, so run
// this script immediately after extracting the frontend bundle.
const desktop = 'https://www.figma.com/api/mcp/asset/1039e351-46c7-4a3f-9696-d33788a959f0';
const mobile = 'https://www.figma.com/api/mcp/asset/d418b3e7-f5a0-4718-90f6-5d4669b32f81';
const assets = [
  ['logo.png', `${desktop}/a3906049fa50837f.png`],
  ['hero-volunteers.png', `${desktop}/edfbe2824a735e60.png`],
  ['story-volunteers.png', `${desktop}/99ace46202da79e8.png`],
  ['heart-hands.png', `${desktop}/47b95d6d0dc2a28e.png`],
  ['hero-shape.svg', `${desktop}/83aa4f28c8212cfa.svg`],
  ['why-shape-mask.svg', `${desktop}/8e1441608e6fff14.svg`],
  ['why-shape.svg', `${desktop}/3d68cf91b63e30ed.svg`],
  ['feature-community.svg', `${desktop}/89d79dd5f39aaf79.svg`],
  ['feature-education.svg', `${desktop}/0d1dfd070b1ca0b9.svg`],
  ['feature-humanitarian.svg', `${desktop}/b64baaebdf93505e.svg`],
  ['social-x.svg', `${desktop}/166d1735cbc382ea.svg`],
  ['social-instagram.svg', `${desktop}/cd54bd7a8eabec77.svg`],
  ['social-youtube.svg', `${desktop}/a094b45522e39615.svg`],
  ['social-linkedin.svg', `${desktop}/2084d7637de42775.svg`],
  ['menu.svg', `${mobile}/afc285c0990542a2.svg`],
];

const outputDir = path.resolve('public/assets');
await mkdir(outputDir, { recursive: true });
let downloaded = 0;
const failed = [];
for (const [filename, url] of assets) {
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'MIVA-Frontend-Asset-Setup/1.0' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (!bytes.length) throw new Error('Empty response');
    await writeFile(path.join(outputDir, filename), bytes);
    downloaded += 1;
    console.log(`Downloaded ${filename}`);
  } catch (error) {
    failed.push({ filename, error: error.message });
    console.error(`Could not download ${filename}: ${error.message}`);
  }
}
console.log(`\nDownloaded ${downloaded}/${assets.length} Figma assets.`);
if (failed.length) {
  console.error('Some Figma asset links may have expired. Ask the designer to re-share/export these original assets:');
  for (const item of failed) console.error(`- ${item.filename}: ${item.error}`);
  process.exitCode = 1;
}
