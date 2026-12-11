import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(root, 'characters', 'images');

// Chỉ tải ảnh từ Wikimedia Commons có trang nguồn và giấy phép được ghi rõ.
// Ảnh được tải ở kích thước thumbnail 320px để phù hợp avatar trong game.
const portraits = [
  { id: 'son-tung-m-tp', file: 'Son Tung M-TP (2014).jpg' },
  { id: 'ronaldo', file: '2025 Cristiano Ronaldo (cropped).jpg' },
  { id: 'messi', file: 'LionelMessi.jpg' },
  { id: 'donald-trump', file: 'President-Donald-Trump-Official-Presidential-Portrait.png' },
  { id: 'vladimir-putin', file: 'Vladimir Putin official portrait.jpg' },
  { id: 'elon-musk', file: 'Elon Musk Colorado 2022.jpg' },
  { id: 'mark-zuckerberg', file: 'Mark Zuckerberg.jpg' },
  { id: 'jeff-bezos', file: 'Jeff Bezos (153327601).jpg' },
  { id: 'jensen-huang', file: 'JensenHuangSC18.jpg' },
  { id: 'max-verstappen', file: 'Verstappen (35965095935).jpg' },
  { id: 'lewis-hamilton', file: 'Lewis Hamilton portrait.jpg' },
  { id: 'taylor-swift', file: 'Taylor swift.jpg' },
  { id: 'bill-gates', file: 'Bill.Gates.jpg' },
  { id: 'steve-jobs', file: 'Steve Jobs.jpg' }
];

const extensionByType = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp']
]);

await fs.mkdir(outputDir, { recursive: true });
let downloaded = 0;
for (const portrait of portraits) {
  const url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' +
    encodeURIComponent(portrait.file) + '?width=320';
  const response = await fetch(url, {
    headers: { 'User-Agent': 'CoTyPhuVietNam-CharacterAssets/1.0 (Wikimedia Commons attribution; game assets)' },
    redirect: 'follow'
  });
  if (!response.ok) throw new Error(`Download failed for ${portrait.id}: HTTP ${response.status}`);
  const mime = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
  const ext = extensionByType.get(mime);
  if (!ext) throw new Error(`Unexpected image type for ${portrait.id}: ${mime}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 2_000 || bytes.length > 1_500_000) {
    throw new Error(`Unexpected image size for ${portrait.id}: ${bytes.length} bytes`);
  }
  const destination = path.join(outputDir, portrait.id + ext);
  await fs.writeFile(destination, bytes);
  console.log(`Saved characters/images/${portrait.id}${ext} (${bytes.length} bytes)`);
  downloaded++;
}
console.log(`Downloaded ${downloaded} character portraits. Run: node build.mjs`);
