// Loopback-only, deterministic sensor substitute for desktop walkthroughs.
// Never included in the site, portable download or service worker.
import { createServer } from 'node:http';
import { offlineHTML } from './offline.mjs';

const mockCamera = process.argv.includes('--camera');
const cameraFixture = `
  Object.defineProperty(navigator,'mediaDevices',{value:{
    async getUserMedia() {
      const canvas = document.createElement('canvas');
      canvas.width=960;
      canvas.height=720;
      const ctx=canvas.getContext('2d');
      const feed=canvas.captureStream(10);
      const started = Date.now();
      const render = setInterval(()=>{
        if (!feed.active) return clearInterval(render);
        const elapsed = Date.now()-started;
        ctx.fillStyle='#605c50';
        ctx.fillRect(0,0,960,720);
        const size = Math.min(460,elapsed/6);
        ctx.fillStyle='#faf8f4';
        ctx.fillRect(480-size/2,360-size/2,size,size);
        // Give testers a moment to inspect the viewfinder or cancel.
        if (elapsed<3000) return;
        const payload=pointText(mockPoint,'https://peterkuo.github.io/find-me/');
        const grid=QR.encode(payload,'raw',{border:4,scale:1});
        const pixel=Math.floor(size/grid.length);
        const origin=(size-grid.length*pixel)/2;
        ctx.fillStyle='#17201d';
        grid.forEach((row,y)=>row.forEach((v,x)=>{
          if(v) ctx.fillRect(480-size/2+origin+x*pixel,360-size/2+origin+y*pixel,pixel,pixel);
        }));
      },100);
      const mockPoint={...mock().coords,time:started};
      return feed;
    }
  }});
`;

const fixture = `<div lang="zh-TW" style="position:relative;text-align:center;background:#ffd898;color:#392408;font-size:14px;padding:4px">
  模擬定位${mockCamera ? "與相機" : ""} · 台北 101 · 僅供操作測試
</div>
<script>
(() => {
  const mock = (offset = 0) => ({timestamp:Date.now(),
    coords:{latitude:25.033-offset,longitude:121.5654-offset*.6,accuracy:5}});
${mockCamera ? cameraFixture : ''}
  Object.defineProperty(navigator,'geolocation',{value:{
    getCurrentPosition(fn) { setTimeout(()=>fn(mock()),150); },
    watchPosition(fn) {
      let step=0;
      return setInterval(()=>{
        fn(mock(Math.max(0,20-step)*.0001));
        step++;
      },1000);
    },
    clearWatch(id) { clearInterval(id); }
  }});
  Object.defineProperty(navigator,'share',{value:undefined});
  let turning;
  Object.defineProperty(window,'DeviceOrientationEvent',{value:{async requestPermission(){
    if (!turning) {
      const start=Date.now();
      turning=setInterval(()=>{
        const event = new Event('deviceorientation');
        const phase = (Date.now()-start)/4000;
        event.webkitCompassHeading = (360+Math.sin(phase)*90)%360;
        event.webkitCompassAccuracy = 5;
        event.beta = 42;
        event.gamma = Math.sin(phase*2)*15;
        window.dispatchEvent(event);
      },80);
    }
    return 'granted';
  }}});
})();
</script>`;
const port = Number(process.argv[2] || 4287);
createServer((req,res)=>{
  if (new URL(req.url,'http://localhost').pathname !== '/') return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(offlineHTML().replace('<body>',()=>'<body>'+fixture));
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/?lang=zh-TW'+
  (mockCamera ? '' : '#p=25.033000,121.565400,5,'+Math.floor(Date.now()/1000))));
