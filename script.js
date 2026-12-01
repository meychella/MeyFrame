const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
// Frame windows are measured against each original artwork (normalized x/y/w/h).
// A template is only offered when its native number of photo windows matches the chosen layout.
const frames = [{"name": "Bunny Love", "src": "assets/frames/bunny-love.svg", "count": 2, "slots": [[112, 190, 496, 420], [112, 790, 496, 420]]}, {"name": "Cosmic Kitty", "src": "assets/frames/cosmic-kitty.svg", "count": 2, "slots": [[112, 190, 496, 420], [112, 790, 496, 420]]}, {"name": "Cherry Picnic", "src": "assets/frames/cherry-picnic.svg", "count": 2, "slots": [[112, 190, 496, 420], [112, 790, 496, 420]]}, {"name": "Starry Pals", "src": "assets/frames/starry-pals.svg", "count": 3, "slots": [[112, 145, 496, 330], [112, 565, 496, 330], [112, 985, 496, 330]]}, {"name": "Rockstar Puppy", "src": "assets/frames/rockstar-puppy.svg", "count": 3, "slots": [[112, 145, 496, 330], [112, 565, 496, 330], [112, 985, 496, 330]]}, {"name": "Cloud Nine", "src": "assets/frames/cloud-nine.svg", "count": 3, "slots": [[112, 145, 496, 330], [112, 565, 496, 330], [112, 985, 496, 330]]}, {"name": "Berry Bear", "src": "assets/frames/berry-bear.svg", "count": 3, "slots": [[112, 145, 496, 330], [112, 565, 496, 330], [112, 985, 496, 330]]}, {"name": "Flower Garden", "src": "assets/frames/flower-garden.svg", "count": 4, "slots": [[112, 115, 496, 270], [112, 450, 496, 270], [112, 785, 496, 270], [112, 1120, 496, 270]]}, {"name": "Sweet Treat", "src": "assets/frames/sweet-treat.svg", "count": 4, "slots": [[112, 115, 496, 270], [112, 450, 496, 270], [112, 785, 496, 270], [112, 1120, 496, 270]]}];
const filters={none:'none',warm:'sepia(.16) saturate(1.15)',soft:'brightness(1.08) contrast(.92) saturate(.85)',mono:'grayscale(1)',vintage:'sepia(.38) contrast(.92) saturate(.82)',cool:'hue-rotate(12deg) saturate(.9)'};
let photoCount=3,stream=null,photos=[],activeFrame=0,activeFilter='none',activeColor='original',retakeIndex=null,isCapturing=false;
const camera=$('#camera'),canvas=$('#resultCanvas'),ctx=canvas.getContext('2d');
const frameImages=frames.map(f=>{const img=new Image();img.src=f.src;return {...f,img};});

function setLayout(n){
  photoCount=n;$('#layoutLabel').textContent=`${n} PHOTO LAYOUT`;
  $$('.layout-card').forEach(c=>c.classList.toggle('selected',Number(c.dataset.count)===n));
  photos=Array.from({length:n},(_,i)=>photos[i]||null);retakeIndex=null;
  const compatible=frames.map((f,i)=>({f,i})).filter(x=>x.f.count===n);
  if(!compatible.some(x=>x.i===activeFrame))activeFrame=compatible[0]?.i??0;
  renderQueue();renderFrames();drawResult();
}
$$('.layout-card').forEach(c=>c.addEventListener('click',()=>{setLayout(Number(c.dataset.count));$('#studio').scrollIntoView({behavior:'smooth'});}));
$('#menuBtn').addEventListener('click',()=>$('.topbar').classList.toggle('open'));

function renderFrames(){
  const grid=$('#frameGrid');grid.innerHTML='';const available=frames.map((f,i)=>({...f,index:i})).filter(f=>f.count===photoCount);
  $('#frameCount').textContent=`${available.length} frame styles`;
  $('#frameHelp').textContent=`Menampilkan ${available.length} frame yang memiliki ${photoCount} area foto. Frame dengan jumlah berbeda disembunyikan otomatis.`;
  available.forEach(f=>{const b=document.createElement('button');b.type='button';b.className='frame-option'+(f.index===activeFrame?' active':'');b.innerHTML=`<img src="${f.src}" alt="${f.name} frame"><span>${f.name}</span><small>${f.count} photos</small>`;b.addEventListener('click',()=>{activeFrame=f.index;renderFrames();drawResult();});grid.appendChild(b);});
}
$$('.filter-chip').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;$$('.filter-chip').forEach(x=>x.classList.toggle('active',x===b));drawResult();}));
$$('.frame-color-chip').forEach(b=>b.addEventListener('click',()=>{activeColor=b.dataset.color;$$('.frame-color-chip').forEach(x=>x.classList.toggle('active',x===b));drawResult();}));

async function startCamera(){try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Akses kamera membutuhkan browser modern dan HTTPS atau localhost.');stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});camera.srcObject=stream;await camera.play();camera.style.display='block';$('#cameraPlaceholder').style.display='none';$('#cameraStatus').textContent='Kamera aktif. Atur posisi wajah, lalu tekan Take photos.';$('#startCamera').disabled=true;$('#captureAll').disabled=false;$('#stopCamera').disabled=false;}catch(e){$('#cameraStatus').textContent=e.name==='NotAllowedError'?'Izin kamera ditolak. Klik ikon kamera di address bar browser dan pilih Allow.':e.message;}}
function stopCamera(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;camera.srcObject=null;camera.style.display='none';$('#cameraPlaceholder').style.display='flex';$('#cameraStatus').textContent='Kamera dimatikan. Foto yang sudah diambil tetap tersimpan.';$('#startCamera').disabled=false;$('#captureAll').disabled=true;$('#stopCamera').disabled=true;}
$('#startCamera').addEventListener('click',startCamera);$('#stopCamera').addEventListener('click',stopCamera);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function countDown(){const el=$('#countdown');el.classList.add('show');for(let n=3;n>0;n--){el.textContent=n;await delay(850);}el.textContent='SMILE!';await delay(300);el.classList.remove('show');el.textContent='';}
function captureFrame(){const c=document.createElement('canvas');c.width=Math.max(1280,camera.videoWidth||1280);c.height=Math.max(960,camera.videoHeight||960);const x=c.getContext('2d');x.translate(c.width,0);x.scale(-1,1);const scale=Math.max(c.width/camera.videoWidth,c.height/camera.videoHeight);const w=camera.videoWidth*scale,h=camera.videoHeight*scale;x.drawImage(camera,(c.width-w)/2,(c.height-h)/2,w,h);return c.toDataURL('image/jpeg',.97);}
async function captureAll(){if(!stream||isCapturing)return;isCapturing=true;$('#captureAll').disabled=true;const first=retakeIndex===null?0:retakeIndex,last=retakeIndex===null?photoCount:first+1;for(let i=first;i<last;i++){if(!stream)break;$('#cameraStatus').textContent=`Foto ${i+1} dari ${photoCount}: lihat kamera dan siapkan pose.`;await countDown();if(!stream)break;photos[i]=captureFrame();renderQueue();await drawResult();if(i<last-1)await delay(750);}retakeIndex=null;isCapturing=false;$('#captureAll').disabled=!stream;$('#captureAll').textContent='Take photos ♡';const ready=photos.every(Boolean);$('#cameraStatus').textContent=ready?'Semua foto siap! Kamu bisa retake foto tertentu atau lanjut edit.':'Foto berhasil diambil. Lanjutkan sesi untuk melengkapi slot yang kosong.';$('#continueEdit').disabled=!ready;}
$('#captureAll').addEventListener('click',captureAll);
function renderQueue(){const q=$('#photoQueue');q.innerHTML='';photos.forEach((src,i)=>{const row=document.createElement('div');row.className='queue-item';row.innerHTML=src?`<img src="${src}" alt="Foto ${i+1}"><strong>Foto ${i+1}</strong><button type="button">Retake</button>`:`<div class="empty-thumb">＋</div><strong>Foto ${i+1}</strong><button type="button" disabled>Belum ada</button>`;const btn=row.querySelector('button');if(src)btn.addEventListener('click',()=>{retakeIndex=i;if(!stream){$('#cameraStatus').textContent=`Untuk mengulang foto ${i+1}, nyalakan kamera terlebih dahulu.`;$('#studio').scrollIntoView({behavior:'smooth'});return;}$('#studio').scrollIntoView({behavior:'smooth'});$('#cameraStatus').textContent=`Mode retake aktif: hanya Foto ${i+1} yang akan diulang.`;$('#captureAll').textContent=`Retake photo ${i+1} ↻`;$('#captureAll').disabled=false;});q.appendChild(row);});$('#continueEdit').disabled=!photos.every(Boolean);}
$('#continueEdit').addEventListener('click',()=>{$('#frames').scrollIntoView({behavior:'smooth'});drawResult();});
function imageFrom(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});}
function drawCover(context,img,x,y,w,h,filter='none'){
  context.save();
  context.beginPath();
  const radius=Math.min(24,w*.035,h*.08);
  context.roundRect(x,y,w,h,radius);
  context.clip();
  context.filter=filters[filter]||'none';
  const scale=Math.max(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale;
  context.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
  context.restore();
}
const frameHue={original:'none',rose:'hue-rotate(-12deg) saturate(1.08)',lavender:'hue-rotate(32deg) saturate(.9)',blue:'hue-rotate(155deg) saturate(.88)',butter:'hue-rotate(300deg) saturate(.92)'};
async function drawResult(){
  if(!photos.length||!photos.some(Boolean)){canvas.style.display='none';$('#resultEmpty').style.display='block';return;}
  const frame=frames[activeFrame];
  let frameImg=frameImages[activeFrame].img;
  if(!frameImg.complete||!frameImg.naturalWidth){try{frameImg=await imageFrom(frame.src);}catch{frameImg=null;}}
  const scale=2,fw=720*scale,fh=1500*scale;
  canvas.width=fw;canvas.height=fh;
  ctx.clearRect(0,0,fw,fh);
  ctx.fillStyle='#fff7fa';ctx.fillRect(0,0,fw,fh);
  // Draw each photo only inside its measured transparent window. The original SVG frame is overlaid last.
  for(let i=0;i<photoCount;i++){
    if(!photos[i])continue;
    try{
      const im=await imageFrom(photos[i]);
      const [x,y,w,h]=frame.slots[i];
      drawCover(ctx,im,x*scale,y*scale,w*scale,h*scale,activeFilter);
    }catch(e){console.warn(e);}
  }
  if(frameImg){ctx.save();ctx.filter=frameHue[activeColor]||'none';ctx.drawImage(frameImg,0,0,fw,fh);ctx.restore();}
  canvas.style.display='block';$('#resultEmpty').style.display='none';
  const ready=photos.length===photoCount&&photos.every(Boolean);
  ['downloadStrip','downloadSingles','downloadGif','downloadVideo'].forEach(id=>$('#'+id).disabled=!ready);
}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
$('#downloadStrip').addEventListener('click',()=>canvas.toBlob(b=>b&&downloadBlob(b,'meyframe-photostrip.png'),'image/png'));
$('#downloadSingles').addEventListener('click',()=>{photos.forEach((src,i)=>{const a=document.createElement('a');a.href=src;a.download=`meyframe-photo-${i+1}.jpg`;a.click();});$('#downloadNote').textContent='Foto individual sedang diunduh satu per satu ♡';});
$('#downloadGif').addEventListener('click',()=>{if(!window.gifshot){$('#downloadNote').textContent='GIF helper gagal dimuat. Periksa koneksi internet lalu coba lagi.';return;}const base=canvas.toDataURL('image/png'),images=Array.from({length:6},(_,i)=>i%2?base:base);$('#downloadNote').textContent='Sedang membuat GIF...';gifshot.createGIF({images,gifWidth:canvas.width,gifHeight:canvas.height,interval:.45,numWorkers:2},obj=>{if(!obj.error){fetch(obj.image).then(r=>r.blob()).then(b=>downloadBlob(b,'meyframe-photostrip.gif'));$('#downloadNote').textContent='GIF siap disimpan ♡';}else $('#downloadNote').textContent='GIF gagal dibuat. Coba unduh PNG.';});});
$('#downloadVideo').addEventListener('click',()=>{if(!canvas.captureStream||!window.MediaRecorder){$('#downloadNote').textContent='Browser ini belum mendukung perekaman video.';return;}const streamOut=canvas.captureStream(2),mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm',recorder=new MediaRecorder(streamOut,{mimeType:mime}),chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{downloadBlob(new Blob(chunks,{type:'video/webm'}),'meyframe-photostrip.webm');streamOut.getTracks().forEach(t=>t.stop());$('#downloadNote').textContent='Video siap disimpan ♡';};recorder.start();$('#downloadNote').textContent='Sedang membuat video...';setTimeout(()=>recorder.stop(),3500);});
setLayout(3);renderQueue();
window.addEventListener('beforeunload',()=>{if(stream)stream.getTracks().forEach(t=>t.stop());});
