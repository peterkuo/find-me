// Pocket compass, aligned with the home dial.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length),input,number(crc32(input))]);
}
mkdirSync('icons',{recursive:true});
for (const n of [180,192,512]) {
  const data = Buffer.alloc((n*3+1)*n);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const dx=(x+.5)/n-.5, dy=(y+.5)/n-.5, r=Math.hypot(dx,dy);
    const u=dx*.848+dy*.53, v=dy*.848-dx*.53;
    let color = r>.423 ? 0x333b38 : r>.399 ? 0xd6d4ca : 0xfaf8f1;
    if (r>.325 && r<.368 && Math.abs(Math.sin(12*Math.atan2(dx,dy)))<.21) color=0x535955;
    if (Math.abs(u)*3.8+Math.abs(v)<.312) color=v<0 ? 0xde5028 : 0x89948e;
    if (r<.062) color=r<.023 ? 0xf5f3ec : 0x303533;
    data.writeUIntBE(color, y*(n*3+1)+1+x*3, 3);
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([number(n),number(n),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-'+n+'.png',png);
}
