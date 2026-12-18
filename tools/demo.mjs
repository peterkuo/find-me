// Loopback-only, deterministic sensor substitute for desktop walkthroughs.
// Never included in the site, portable download or service worker.
import { createServer } from 'node:http';
import { offlineHTML } from './offline.mjs';

const fixture = `<div lang="zh-TW" style="position:relative;text-align:center;background:#ffd898;color:#392408;font-size:14px;padding:4px">
  模擬定位 · 台北 101 · 僅供操作測試
</div>
<script>
(() => {
  const mock = (offset = 0) => ({timestamp:Date.now(),
    coords:{latitude:25.033-offset,longitude:121.5654-offset*.6,accuracy:5}});
  Object.defineProperty(navigator,'geolocation',{value:{
    getCurrentPosition(fn) { setTimeout(()=>fn(mock()),150); },
    watchPosition(fn) {
      let step=0;
      return setInterval(()=>{
        fn(mock(Math.max(0,20-step)*.0001));
        const event = new Event('deviceorientationabsolute');
        event.alpha = -Math.sin(step/4)*36;
        window.dispatchEvent(event);
        step++;
      },1000);
    },
    clearWatch(id) { clearInterval(id); }
  }});
  Object.defineProperty(navigator,'share',{value:undefined});
  Object.defineProperty(window,'DeviceOrientationEvent',{value:undefined});
})();
</script>`;
const port = Number(process.argv[2] || 4287);
createServer((req,res)=>{
  if (new URL(req.url,'http://localhost').pathname !== '/') return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(offlineHTML().replace('<body>',()=>'<body>'+fixture));
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/?lang=zh-TW#p=25.033000,121.565400,5,'+Math.floor(Date.now()/1000)));
