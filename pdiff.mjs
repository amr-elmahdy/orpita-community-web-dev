import fs from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
const files = fs.readdirSync('/tmp/shots/before').filter(f=>f.endsWith('.png')).sort();
for (const f of files) {
  const a = PNG.sync.read(fs.readFileSync('/tmp/shots/before/'+f));
  const b = PNG.sync.read(fs.readFileSync('/tmp/shots/after/'+f));
  if (a.width!==b.width||a.height!==b.height) { console.log(f.padEnd(34), 'size differs', a.width+'x'+a.height, b.width+'x'+b.height); continue; }
  const diff = new PNG({width:a.width,height:a.height});
  const n = pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:0.1});
  console.log(f.padEnd(34), (100*n/(a.width*a.height)).toFixed(2)+'%', 'of', a.width+'x'+a.height);
}
