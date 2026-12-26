import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';

const { cleanName, pointText, readPoint, isShortMapUrl, course, compassHeading } = createRequire(import.meta.url)('../finder.js');
const point = {latitude:25.033, longitude:121.5654, accuracy:5, time:1797582157000};

test('point fragments exclude private query strings and local paths',()=>{
  for (const page of ['https://example.org/find-me/?foo=bar#old','http://127.0.0.1:4173/','file:///folder/my-copy.html']) {
    const text = pointText(point,page);
    assert.equal(text.split('#')[0],page.startsWith('https')?'https://example.org/find-me/':'webFindMe ');
    assert.deepEqual(readPoint(text),point);
    assert.deepEqual(readPoint(text.slice(text.indexOf('#'))),point);
  }
  assert.equal(readPoint('-90, 180').latitude,-90);
  assert.equal(readPoint('25.0330，121.5654').longitude,121.5654);
  for (const bad of ['','x','12,','90.1,0','-99,0','9,181','0,Infinity','0,0,5,1','#p=25,121','javascript:alert(1)','https://x/#p=12,30,2,1234567890&extra=1','https://maps.app.goo.gl/abc123'])
    assert.equal(readPoint(bad),null,bad);
});

test('map URLs, pin priority, short link detection, and optional place names',()=>{
  const gmapsPin = 'https://www.google.com/maps/place/Taipei+101/@25.0300000,121.5600000,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d25.0339639!4d121.5644722';
  const pin = readPoint(gmapsPin);
  assert.equal(pin.latitude, 25.0339639);
  assert.equal(pin.longitude, 121.5644722);
  assert.equal(pin.name, 'Taipei 101');

  const gmapsAt = readPoint('https://www.google.com/maps/@25.0478,121.5170,18z');
  assert.deepEqual(gmapsAt, {latitude:25.0478, longitude:121.517, accuracy:0, time:null});

  const gmapsQ = readPoint('https://maps.google.com/?q=25.033,121.5654');
  assert.equal(gmapsQ.latitude, 25.033);

  const apple = readPoint('https://maps.apple.com/?ll=25.033,121.5654&q=Exit+4');
  assert.equal(apple.latitude, 25.033);
  assert.equal(apple.name, 'Exit 4');

  const osmPin = readPoint('https://www.openstreetmap.org/?mlat=25.033&mlon=121.5654#map=17/25.030/121.560');
  assert.equal(osmPin.latitude, 25.033);
  assert.equal(osmPin.longitude, 121.5654);

  const osmHash = readPoint('https://www.openstreetmap.org/#map=16/25.0478/121.5170');
  assert.equal(osmHash.latitude, 25.0478);

  const geoUri = readPoint('geo:25.033,121.5654?q=25.033,121.5654(Main+Gate)');
  assert.equal(geoUri.latitude, 25.033);
  assert.equal(geoUri.name, 'Main Gate');

  assert.equal(isShortMapUrl('https://maps.app.goo.gl/xyz123'), true);
  assert.equal(isShortMapUrl('台北101 https://goo.gl/maps/abc'), true);
  assert.equal(isShortMapUrl('https://maps.apple/p/xyz'), true);
  assert.equal(isShortMapUrl(gmapsPin), false);

  assert.equal(cleanName('  A\n\tB  '), 'A B');
  assert.equal([...cleanName('一'.repeat(50))].length, 40);

  const preset = {latitude:25.033, longitude:121.5654, accuracy:0, time:0, name:'台北 101 四號出口'};
  const link = pointText(preset, 'https://peterkuo.github.io/find-me/');
  assert.match(link, /#p=25\.033000,121\.565400,0,0&n=/);
  assert.deepEqual(readPoint(link), preset);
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

test('leveling the screen preserves yaw through pitch, roll and screen rotation',()=>{
  for (const angle of [0,90,180,270]) {
    const north={webkitCompassHeading:0,alpha:120,beta:65,gamma:0};
    assert.equal(compassHeading(north,angle),angle);
    // beta=60 and gamma=60 give a 36.87° yaw component in the tilt.
    const offset=36.86989764584402;
    for (const reference of [{webkitCompassHeading:offset},{absolute:true,alpha:360-offset}]) {
      const h=compassHeading({...reference,beta:60,gamma:60},angle);
      assert.ok(Math.abs((h-angle+540)%360-180)<1e-8);
    }
    assert.equal(compassHeading({...north,beta:90,gamma:-30},angle),(angle+30)%360);
    assert.equal(compassHeading({...north,beta:170},angle),null);
    assert.equal(compassHeading({...north,webkitCompassAccuracy:80},angle),null);
  }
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
    dataset:{},style:{},options:[],children:[],value:'',add(x){this.options.push(x);},append(x){this.children.push(x);},
    setAttribute(){},removeAttribute(){},toggleAttribute(k,v){this[k]=v;},blur(){},select(){},focus(){},showModal(){},
    getContext(){return {fillRect(){}};}
  });
  const ctx = {
    Uint8ClampedArray,URL,URLSearchParams,TextEncoder,TextDecoder,Option:class {},isSecureContext:true,
    location:{protocol:'file:',href:'file:///test.html',hash,search:'',pathname:'/test.html'},
    navigator:{languages:['pl','zh-TW'],geolocation:{
      getCurrentPosition(fn,error){geo.get=fn;geo.fail=error;},
      watchPosition(fn,error){geo.update=fn;geo.fail=error;return 0;},
      clearWatch(id){cleared.push(id);}
    }},
    document:{addEventListener(type,fn){listeners[type]=fn;},body:make(),documentElement:make(),querySelector:()=>make(),querySelectorAll:()=>[],
      createElementNS:()=>make(),getElementById:id=>nodes[id]??=make()},
    addEventListener:(type,fn)=>{listeners[type]=fn;},removeEventListener:type=>{delete listeners[type];},
    setTimeout:()=>1,clearTimeout(){},screen:{}
  };
  ctx.window=ctx;
  const html = readFileSync('offline.html','utf8');
  for (const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) runInNewContext(script,ctx);
  return {ctx,nodes,listeners,geo,cleared,doc:ctx.document,mode:()=>ctx.document.body.dataset.screen};
}
const position = () => ({coords:point,timestamp:Date.now()});

test('portable sender chooses current or preset point, supports live name editing, ignores late responses',async()=>{
  const {nodes,geo,mode,doc}=launch();
  assert.equal(mode(),'home');
  assert.equal(doc.documentElement.lang,'en');
  assert.equal(geo.get,undefined);
  nodes.send.onclick();
  assert.equal(mode(),'chooseSend');
  assert.equal(geo.get,undefined);
  nodes.useCurrent.onclick();
  nodes.back.onclick();
  geo.get(position());
  assert.equal(mode(),'home');
  nodes.send.onclick();
  nodes.useCurrent.onclick();
  geo.get(position());
  assert.equal(mode(),'sent');
  assert.ok(nodes.qr.width>100);
  nodes.sentName.value='East Gate';
  nodes.sentName.oninput();
  assert.equal(nodes.title.textContent,'East Gate');
  await nodes.copy.onclick();
  assert.equal(readPoint(nodes.manual.value).latitude,25.033);
  assert.equal(readPoint(nodes.manual.value).name,'East Gate');
  nodes.back.onclick();
  assert.equal(nodes.manual.value,'');
  assert.equal(nodes.qr.width,1);
});

test('remote meeting point works offline without GPS and displays name to finder',async()=>{
  const {nodes,geo,mode}=launch();
  nodes.send.onclick();
  assert.equal(mode(),'chooseSend');
  nodes.pickInput.value='https://maps.app.goo.gl/short123';
  nodes.pickForm.onsubmit({preventDefault(){}});
  assert.equal(mode(),'chooseSend');
  assert.match(nodes.status.textContent,/Short map links/);

  nodes.pickInput.value='https://www.google.com/maps/place/Taipei+101/@25.030,121.560,17z/data=!8m2!3d25.033964!4d121.564472';
  nodes.pickName.value='Exit 4';
  nodes.pickForm.onsubmit({preventDefault(){}});
  assert.equal(mode(),'sent');
  assert.equal(geo.get,undefined);
  assert.equal(nodes.title.textContent,'Exit 4');
  assert.match(nodes.stamp.textContent,/Specified point/);
  await nodes.copy.onclick();
  const code = nodes.manual.value;
  const parsed = readPoint(code);
  assert.equal(parsed.time,0);
  assert.equal(parsed.name,'Exit 4');

  nodes.refresh.onclick();
  assert.equal(mode(),'chooseSend');
  assert.equal(nodes.pickName.value,'Exit 4');

  const finder = launch(code.slice(code.indexOf('#')));
  assert.equal(finder.mode(),'target');
  assert.equal(finder.nodes.title.textContent,'Exit 4');
  assert.match(finder.nodes.stamp.textContent,/Specified point/);
  finder.nodes.start.onclick();
  finder.geo.update({coords:{latitude:25.032,longitude:121.564472,accuracy:5},timestamp:Date.now()});
  assert.equal(finder.mode(),'active');
  assert.equal(finder.nodes.placeName.hidden,false);
  assert.equal(finder.nodes.placeName.textContent,'Exit 4');
});

test('link waits for consent, live distance changes, near hides needle, stop releases GPS',()=>{
  const {nodes,geo,listeners,mode,cleared}=launch('#p=25.033000,121.565400,5,1797582157');
  assert.equal(mode(),'target');
  assert.equal(geo.update,undefined);
  nodes.start.onclick();
  const far=position();
  far.coords={...point,latitude:25.032};
  geo.update(far);
  assert.match(nodes.title.textContent,/111 m/);
  assert.equal(nodes.needle.style.visibility,'hidden');
  assert.equal(nodes.scale.style.visibility,'hidden');
  listeners.deviceorientation({webkitCompassHeading:90});
  assert.equal(nodes.needle.style.transform,'rotate(-90deg)');
  geo.update(position());
  assert.equal(nodes.needle.style.visibility,'hidden');
  nodes.back.onclick();
  assert.deepEqual(cleared,[0]);
  assert.equal(nodes.needle.style.visibility,'hidden');
  listeners.pagehide();
  assert.equal(listeners.deviceorientation,undefined);
  geo.update(far);
  assert.equal(mode(),'home');
});

test('home can receive authorized headings, requests on tap without GPS, sharing keeps a live ring',async()=>{
  const {ctx,nodes,listeners,geo,doc}=launch();
  let requests=0;
  ctx.DeviceOrientationEvent={requestPermission:async()=>{requests++;return 'granted';}};
  listeners.deviceorientationabsolute({type:'deviceorientationabsolute',alpha:null});
  assert.match(nodes.enableCompass.textContent,/Tap to enable/);
  assert.equal(nodes.enableCompass.hidden,false);
  assert.equal(nodes.scale.style.visibility,'hidden');
  await nodes.enableCompass.onclick();
  assert.equal(requests,1);
  assert.equal(geo.get,undefined);
  listeners.deviceorientation({webkitCompassHeading:90});
  assert.equal(nodes.scale.style.transform,'rotate(-90deg)');
  assert.equal(nodes.scale.children[0].style.transform,'rotate(90deg)');
  assert.equal(nodes.enableCompass.hidden,true);
  assert.equal(nodes.needle.style.visibility,'hidden');
  nodes.send.onclick();
  nodes.useCurrent.onclick();
  assert.equal(requests,1);
  geo.get(position());
  listeners.deviceorientation({webkitCompassHeading:120});
  assert.equal(nodes.qr.hidden,false);
  assert.equal(nodes.dial.hidden,false);
  assert.equal(nodes.scale.style.transform,'rotate(-120deg)');
  assert.equal(nodes.needle.style.visibility,'hidden');
  doc.hidden=true;
  listeners.visibilitychange();
  assert.equal(listeners.deviceorientation,undefined);
  doc.hidden=false;
  listeners.visibilitychange();
  assert.equal(nodes.scale.style.visibility,'hidden');
  listeners.deviceorientation({webkitCompassHeading:0});
  assert.equal(nodes.scale.style.visibility,'visible');
});

test('denied or delayed consent cannot invent a direction or start a cancelled session',async()=>{
  const {ctx,nodes,listeners,geo,mode}=launch();
  ctx.DeviceOrientationEvent={requestPermission:async()=>'denied'};
  await nodes.enableCompass.onclick();
  assert.equal(nodes.scale.style.visibility,'hidden');
  assert.match(nodes.enableCompass.textContent,/retry/);
  let grant;
  ctx.DeviceOrientationEvent.requestPermission=()=>new Promise(resolve=>{grant=resolve;});
  const pending=nodes.enableCompass.onclick();
  nodes.find.onclick();
  grant('granted');
  await pending;
  assert.equal(listeners.deviceorientation,undefined);
  ctx.DeviceOrientationEvent.requestPermission=async()=>'denied';
  nodes.input.value='25,121';
  nodes.paste.onsubmit({preventDefault(){}});
  assert.equal(mode(),'target');
  nodes.start.onclick();
  await new Promise(setImmediate);
  geo.update(position());
  assert.match(nodes.enableCompass.textContent,/retry/);
  assert.equal(nodes.needle.style.visibility,'hidden');
  assert.match(nodes.title.textContent,/km/);
});

test('target follows the shortest turn across north and disappears with a bad or stale heading',()=>{
  const {ctx,nodes,listeners,geo}=launch('#p=25.043,121.5654,5,1797582157');
  let expire;
  ctx.setTimeout=(fn,delay)=>{if(delay===5000) expire=fn;return 1;};
  nodes.start.onclick();
  geo.update(position());
  const turn=webkitCompassHeading=>listeners.deviceorientation({webkitCompassHeading});
  turn(359);
  assert.equal(nodes.needle.style.transform,'rotate(1deg)');
  turn(1);
  assert.equal(nodes.needle.style.transform,'rotate(-1deg)');
  listeners.deviceorientation({type:'deviceorientation',alpha:12,absolute:false});
  assert.equal(nodes.needle.style.visibility,'visible');
  turn(-1);
  assert.equal(nodes.scale.style.visibility,'hidden');
  assert.equal(nodes.needle.style.visibility,'hidden');
  turn(30);
  assert.equal(nodes.needle.style.visibility,'visible');
  expire();
  assert.equal(nodes.needle.style.visibility,'hidden');
});

test('blocked, stale and malformed input paths allow retry',()=>{
  const {nodes,geo,mode}=launch('#p=999,0');
  assert.equal(mode(),'entry');
  nodes.input.value='25,121';
  nodes.paste.onsubmit({preventDefault(){}});
  assert.equal(mode(),'target');
  nodes.start.onclick();
  geo.fail({code:1});
  assert.match(nodes.status.textContent,/Allow location/);
  nodes.retry.onclick();
  geo.update({...position(),timestamp:Date.now()-60000});
  assert.equal(mode(),'error');
  nodes.retry.onclick();
  geo.update(position());
  assert.equal(mode(),'active');
});

function fakeCamera() {
  const env=launch(), {ctx,nodes}=env;
  const options=[], calls=[], timers=new Map();
  let sequence=0, frame;
  ctx.setTimeout=(fn,ms)=>{ timers.set(++sequence,{fn,ms});return sequence; };
  ctx.clearTimeout=id=>timers.delete(id);
  const track={
    stops:0,stop(){this.stops++;},
    addEventListener(event,fn){this[event]=fn;}
  };
  const stream={getTracks:()=>[track],getVideoTracks:()=>[track]};
  ctx.navigator.mediaDevices={async getUserMedia(opts){options.push(opts);return stream;}};
  Object.assign(nodes.preview,{videoWidth:1280,videoHeight:720,readyState:4,async play(){}});
  ctx.document.createElement=()=>({getContext:()=>({
    drawImage(video,...crop){calls.push(crop);},
    getImageData(){return frame;}
  })});
  const qr=runInNewContext(readFileSync('qr.js','utf8')+'\nQR',{TextEncoder,TextDecoder,Uint8ClampedArray});
  function next(text) {
    const rows=qr.encode(text,'raw',{scale:6,border:4});
    const data=new Uint8ClampedArray(rows.length**2*4).fill(255);
    rows.forEach((row,y)=>row.forEach((black,x)=>{
      const offset=(y*rows.length+x)*4;
      if (black) data.fill(0,offset,offset+3);
    }));
    frame={data,width:rows.length,height:rows.length};
    const [id,scheduled]=[...timers].find(([,t])=>t.ms<1000);
    timers.delete(id);
    scheduled.fn();
  }
  nodes.find.onclick();
  return {...env,options,calls,track,timers,stream,next};
}

test('offline camera ignores other QR codes, reads HTTPS and portable codes, releases before GPS',async()=>{
  for (const base of ['https://peterkuo.github.io/find-me/','file:///test.html']) {
    const {nodes,geo,mode,options,calls,next,track,timers}=fakeCamera();
    assert.equal(options.length,0);
    await nodes.camera.onclick();
    assert.equal(options[0].audio,false);
    assert.equal(options[0].video.facingMode.ideal,'environment');
    assert.equal(mode(),'scanning');
    assert.deepEqual(calls[0],[280,0,720,720,0,0,600,600]);
    next('https://example.com/');
    assert.equal(mode(),'scanning');
    assert.match(nodes.guidance.textContent,/Meetup compass/);
    nodes.preview.videoWidth=720;
    nodes.preview.videoHeight=1280;
    next(pointText(point,base));
    assert.deepEqual(calls.at(-1),[0,280,720,720,0,0,600,600]);
    assert.equal(mode(),'target');
    assert.equal(nodes.coords.textContent,'25.033000, 121.565400');
    assert.equal(nodes.preview.srcObject,null);
    assert.equal(track.stops,1);
    assert.equal(timers.size,0);
    assert.equal(geo.update,undefined);
    nodes.start.onclick();
    assert.equal(typeof geo.update,'function');
  }
});

test('camera stops on Back, Escape, help, interruption, hidden tab and page exit',async()=>{
  for (const event of ['back','escape','help','ended','hidden','pagehide']) {
    const {nodes,doc,listeners,track,timers,mode}=fakeCamera();
    await nodes.camera.onclick();
    if(event==='hidden') {doc.hidden=true;listeners.visibilitychange();}
    else if(event==='escape') listeners.keydown({key:'Escape'});
    else if(event==='ended') track.ended();
    else if(event==='pagehide') listeners.pagehide();
    else nodes[event].onclick();
    assert.equal(mode(),event==='pagehide'?'home':'entry',event);
    assert.equal(timers.size,0);
    assert.equal(track.stops,1);
    assert.equal(nodes.preview.srcObject,null);
  }
});

test('cancelling a pending permission request immediately releases a late stream',async()=>{
  const {ctx,nodes,mode,track,stream}=fakeCamera();
  let grant;
  ctx.navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{grant=resolve;});
  const pending=nodes.camera.onclick();
  nodes.back.onclick();
  grant(stream);
  await pending;
  assert.equal(mode(),'entry');
  assert.equal(track.stops,1);
  assert.ok(!nodes.preview.srcObject);
});

test('missing camera, denied permission or playback failure leaves photo and paste available',async()=>{
  for(const failure of ['missing','denied','play']) {
    const {ctx,nodes,track,mode}=fakeCamera();
    if(failure==='missing') delete ctx.navigator.mediaDevices;
    if(failure==='denied') ctx.navigator.mediaDevices.getUserMedia=async()=>{throw {name:'NotAllowedError'};};
    if(failure==='play') nodes.preview.play=async()=>{throw Error('play');};
    await nodes.camera.onclick();
    assert.equal(mode(),'entry');
    assert.equal(nodes.entry.hidden,false);
    assert.match(nodes.cameraError.textContent,failure==='denied'?/Allow camera/:/unavailable/);
    assert.equal(track.stops,failure==='play'?1:0);
    nodes.input.value='25.033,121.5654';
    nodes.paste.onsubmit({preventDefault(){}});
    assert.equal(mode(),'target');
    nodes.start.onclick();
    assert.equal(mode(),'waiting');
  }
});

test('v017: stop undo restores last target from memory, live input preview, waiting keeps placeName, collapsible sentName',()=>{
  const {ctx,nodes,geo,mode}=launch('#p=25.033000,121.565400,0,0&n=Taipei%20101');
  let toastCb;
  ctx.setTimeout=(fn,ms)=>{ if(ms>=5000) toastCb=fn; return 1; };
  assert.equal(mode(),'target');
  nodes.start.onclick();
  assert.equal(mode(),'waiting');
  assert.equal(nodes.placeName.hidden,false);
  assert.equal(nodes.placeName.textContent,'Taipei 101');
  geo.update(position());
  assert.equal(mode(),'active');
  // Stop triggers memory-only undo toast
  nodes.back.onclick();
  assert.equal(mode(),'home');
  assert.equal(nodes.toast.hidden,false);
  assert.equal(nodes.toastAction.hidden,false);
  assert.match(nodes.toastText.textContent,/Stopped/);
  assert.match(nodes.toastAction.textContent,/Undo/);
  // Clicking Undo restores locating the previous target
  nodes.toastAction.onclick();
  assert.equal(mode(),'waiting');
  assert.equal(nodes.placeName.textContent,'Taipei 101');
  assert.equal(nodes.toast.hidden,true);
  // Stop again and let toast expire -> clears memory
  nodes.back.onclick();
  assert.equal(typeof toastCb,'function');
  toastCb();
  assert.equal(nodes.toast.hidden,true);

  // Live input preview & short URL immediate warning & auto-fill place name
  nodes.send.onclick();
  nodes.pickInput.value='https://maps.app.goo.gl/xyz';
  nodes.pickInput.oninput();
  assert.equal(nodes.pickHint.hidden,false);
  assert.equal(nodes.pickHint.dataset.state,'warn');
  nodes.pickInput.value='https://www.google.com/maps/place/Taipei+101/@25.030,121.560,17z/data=!8m2!3d25.033964!4d121.564472';
  nodes.pickInput.oninput();
  assert.equal(nodes.pickHint.dataset.state,'ok');
  assert.match(nodes.pickHint.textContent,/Taipei 101/);
  assert.equal(nodes.pickName.value,'Taipei 101');
  nodes.pickForm.onsubmit({preventDefault(){}});
  assert.equal(mode(),'sent');
  assert.equal(nodes.sentName.hidden,true);
  assert.equal(nodes.editSentName.hidden,false);
  nodes.editSentName.onclick();
  assert.equal(nodes.sentName.hidden,false);
  assert.equal(nodes.editSentName.hidden,true);
});
