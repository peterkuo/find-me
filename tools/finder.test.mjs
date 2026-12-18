import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';

const { pointText, readPoint, course, compassHeading } = createRequire(import.meta.url)('../finder.js');
const point = {latitude:25.033, longitude:121.5654, accuracy:5, time:1797582157000};

test('point fragments exclude private query strings and local paths',()=>{
  for (const page of ['https://example.org/webFindMe/?foo=bar#old','http://127.0.0.1:4173/','file:///folder/my-copy.html']) {
    const text = pointText(point,page);
    assert.equal(text.split('#')[0],page.startsWith('https')?'https://example.org/webFindMe/':'webFindMe ');
    assert.deepEqual(readPoint(text),point);
    assert.deepEqual(readPoint(text.slice(text.indexOf('#'))),point);
  }
  assert.equal(readPoint('-90, 180').latitude,-90);
  for (const bad of ['','x','12,','90.1,0','-99,0','9,181','0,Infinity','0,0,5,1','#p=25,121','javascript:alert(1)','https://x/#p=12,30,2,1234567890&extra=1'])
    assert.equal(readPoint(bad),null,bad);
});

test('great-circle distance, bearing, antimeridian and overlapping fixes',()=>{
  const here = {latitude:0,longitude:0,accuracy:6};
  const east = course(here,{...here,longitude:1});
  assert.ok(Math.abs(east.distance-111195)<1);
  assert.equal(east.bearing,90);
  assert.equal(course(here,{...here,latitude:-1}).bearing,180);
  assert.equal(course({...here,longitude:179.9},{...here,longitude:-179.9}).bearing,90);
  assert.ok(course(here,{...here,latitude:.0001}).uncertain);
  assert.ok(course(here,here).uncertain);
  assert.ok(!east.uncertain);
});

test('portrait and landscape compass readings require a north reference',()=>{
  assert.equal(compassHeading({alpha:90},0),null);
  assert.equal(compassHeading({absolute:true,alpha:90},0),270);
  assert.equal(compassHeading({type:'deviceorientationabsolute',alpha:90},90),0);
  assert.equal(compassHeading({webkitCompassHeading:30},-90),300);
  assert.equal(compassHeading({webkitCompassHeading:30,webkitCompassAccuracy:-1},0),null);
});

test('QR pixels decode from a scaled phone screenshot with margins',()=>{
  const qr = runInNewContext(readFileSync('qr.js','utf8')+'\nQR',{TextEncoder,TextDecoder,Uint8ClampedArray});
  for (const base of ['file:///a.html','https://example.org/a/']) {
    const text = pointText(point,base);
    const grid = qr.encode(text,'raw',{border:4,scale:1});
    const width=390,height=844,data=new Uint8ClampedArray(width*height*4).fill(245);
    for(let y=0;y<285;y++) for(let x=0;x<285;x++) {
      const k=((y+85)*width+x+50)*4;
      const black=grid[Math.floor(y*grid.length/285)][Math.floor(x*grid.length/285)];
      data.fill(black?25:255,k,k+3);
    }
    assert.equal(qr.decode({data,width,height}),text);
  }
});

// Run the actual single-file scripts with just the device APIs supplied.
// Neither storage nor the network nor a real location is available here.
function launch(hash='') {
  const nodes = {}, listeners = {}, geo = {}, cleared = [];
  const make = () => ({
    dataset:{},style:{},options:[],value:'',add(x){this.options.push(x);},append(){},
    setAttribute(){},removeAttribute(){},toggleAttribute(k,v){this[k]=v;},blur(){},select(){},
    getContext(){return {fillRect(){}};}
  });
  const ctx = {
    URL,URLSearchParams,TextEncoder,TextDecoder,Option:class {},isSecureContext:true,
    location:{protocol:'file:',href:'file:///test.html',hash,search:'',pathname:'/test.html'},
    navigator:{languages:['pl','zh-TW'],geolocation:{
      getCurrentPosition(fn,error){geo.get=fn;geo.fail=error;},
      watchPosition(fn,error){geo.update=fn;geo.fail=error;return 0;},
      clearWatch(id){cleared.push(id);}
    }},
    document:{body:make(),documentElement:make(),querySelector:()=>make(),querySelectorAll:()=>[],
      createElementNS:()=>make(),getElementById:id=>nodes[id]??=make()},
    addEventListener:(type,fn)=>{listeners[type]=fn;},removeEventListener:type=>{delete listeners[type];},
    setTimeout:()=>1,clearTimeout(){},screen:{}
  };
  ctx.window=ctx;
  const html = readFileSync('offline.html','utf8');
  for (const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) runInNewContext(script,ctx);
  return {nodes,listeners,geo,cleared,doc:ctx.document,mode:()=>ctx.document.body.dataset.screen};
}
const position = () => ({coords:point,timestamp:Date.now()});

test('portable sender starts on tap and clears the code, ignores late responses',async()=>{
  const {nodes,geo,mode,doc}=launch();
  assert.equal(mode(),'home');
  assert.equal(doc.documentElement.lang,'en');
  assert.equal(geo.get,undefined);
  nodes.send.onclick();
  nodes.back.onclick();
  geo.get(position());
  assert.equal(mode(),'home');
  nodes.send.onclick();
  geo.get(position());
  assert.equal(mode(),'sent');
  assert.ok(nodes.qr.width>100);
  await nodes.copy.onclick();
  assert.equal(readPoint(nodes.manual.value).latitude,25.033);
  nodes.back.onclick();
  assert.equal(nodes.manual.value,'');
  assert.equal(nodes.qr.width,1);
});

test('link waits for consent, live distance changes, near hides needle, stop releases sensors',()=>{
  const {nodes,geo,listeners,mode,cleared}=launch('#p=25.033000,121.565400,5,1797582157');
  assert.equal(mode(),'target');
  assert.equal(geo.update,undefined);
  nodes.start.onclick();
  const far=position();
  far.coords={...point,latitude:25.032};
  geo.update(far);
  assert.match(nodes.title.textContent,/111 m/);
  assert.match(nodes.details.textContent,/North/);
  listeners.deviceorientation({webkitCompassHeading:90});
  assert.equal(nodes.needle.style.transform,'rotate(-90deg)');
  geo.update(position());
  assert.equal(nodes.needle.style.visibility,'hidden');
  nodes.back.onclick();
  assert.deepEqual(cleared,[0]);
  assert.equal(listeners.deviceorientation,undefined);
  geo.update(far);
  assert.equal(mode(),'home');
});

test('blocked, stale and malformed input paths allow retry',()=>{
  const {nodes,geo,mode}=launch('#p=999,0');
  assert.equal(mode(),'entry');
  nodes.input.value='25,121';
  nodes.paste.onsubmit({preventDefault(){}});
  geo.fail({code:1});
  assert.match(nodes.status.textContent,/Allow location/);
  nodes.retry.onclick();
  geo.update({...position(),timestamp:Date.now()-60000});
  assert.equal(mode(),'error');
  nodes.retry.onclick();
  geo.update(position());
  assert.equal(mode(),'active');
});
