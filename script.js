const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const filters = {
  none:"none", warm:"sepia(.16) saturate(1.15)", soft:"brightness(1.08) contrast(.92) saturate(.85)",
  mono:"grayscale(1)", vintage:"sepia(.38) contrast(.92) saturate(.82)", cool:"hue-rotate(12deg) saturate(.9)",
  glow:"brightness(1.12) contrast(.91) saturate(1.12)", peach:"sepia(.16) hue-rotate(-12deg) saturate(1.2) brightness(1.04)",
  cream:"sepia(.2) saturate(.82) brightness(1.08)", seoul:"brightness(1.08) contrast(.94) saturate(.92) hue-rotate(-5deg)",
  film:"sepia(.25) contrast(1.12) saturate(.8)", pink:"hue-rotate(-18deg) saturate(1.18) brightness(1.04)",
  cocoa:"sepia(.35) saturate(.9) contrast(.96)", faded:"brightness(1.12) contrast(.82) saturate(.75)",
  bright:"brightness(1.15) saturate(1.12)", matte:"contrast(.88) saturate(.85) brightness(1.04)"
};
const filterNames = [
  ["none","Original"],["glow","Soft Glow"],["peach","Peach"],["cream","Cream"],
  ["seoul","Seoul"],["film","Film"],["warm","Warm"],["soft","Soft"],
  ["pink","Pink Mood"],["cocoa","Cocoa"],["faded","Fade"],["vintage","Vintage"],
  ["bright","Bright"],["matte","Matte"],["cool","Cool"],["mono","B&W"]
];
const palettes = [
  ["Rose Dream","#f6b5cc"],["Pink Sugar","#ffd1e3"],["Lavender Milk","#e3d6ff"],
  ["Baby Blue","#d4edff"],["Butter Cream","#fff0bd"],["Mint Candy","#d4f1df"],
  ["Peach Soda","#ffe0cf"],["Cherry Cola","#f4b1bb"],["Grape Jelly","#e5c7f2"],
  ["Matcha","#dce8bd"],["Cotton Candy","#f7c7e8"],["Sunset","#ffd0b5"],
  ["Ocean","#c5e8ed"],["Mocha","#e9d0bd"],["Lilac Rose","#e9c6df"],
  ["Lemon Pop","#fff4a8"],["Sky Lavender","#d8ddff"],["Strawberry","#ffd2d2"]
];

let captureCount = 6;
let photos = [];
let selectedIndices = [];
let stream = null;
let activeFrame = 0;
let activeFilter = "none";
let activeTint = null;
let plainColor = "#f6b5cc";
let retakeIndex = null;
let isCapturing = false;
let frames = [];
let frameImages = [];
let watermarkImg = null;
let animating = false;

const camera = $("#camera");
const canvas = $("#resultCanvas");
const ctx = canvas.getContext("2d");

async function loadFrames() {
  const response = await fetch("frames-config.json");
  if (!response.ok) throw new Error("Tidak bisa membaca daftar frame.");
  const custom = await response.json();
  frames = custom.map((f, index) => ({...f, index, plain:false}));
  [2,3,4].forEach(count => frames.push({
    name:`Plain Color ${count}`, count, plain:true, index:frames.length,
    width:720, height:count===2?1200:count===3?1500:1800,
    slots:plainSlots(count)
  }));
  frameImages = frames.map(f => {
    const img = new Image();
    if (!f.plain) img.src = f.src;
    return {img};
  });
  watermarkImg = new Image();
  watermarkImg.src = "assets/meyframe-watermark-white.png";
}

function plainSlots(count) {
  if (count===2) return [
    rectPoly(80,150,560,400), rectPoly(80,650,560,400)
  ];
  if (count===3) return [
    rectPoly(80,130,560,330), rectPoly(80,585,560,330), rectPoly(80,1040,560,330)
  ];
  return [
    rectPoly(80,100,560,300), rectPoly(80,520,560,300),
    rectPoly(80,940,560,300), rectPoly(80,1360,560,300)
  ];
}
function rectPoly(x,y,w,h) { return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]; }

function addDynamicStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .capture-choice{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:0 auto 24px}
    .capture-choice button{border:1px solid #f1dce5;background:#fff;border-radius:18px;padding:16px 25px;color:#75445d;font:700 17px Fredoka;min-width:105px}
    .capture-choice button.active{background:#f5b5ca;color:#fff;border-color:#e88eae;box-shadow:0 8px 20px #c77d9d24}
    .queue-item{grid-template-columns:58px minmax(70px,1fr) auto}
    .queue-item .queue-actions{display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
    .queue-item .queue-actions button{padding:7px 9px}
    .queue-item .use-toggle{background:#f5e5ed}
    .queue-item .use-toggle.active{background:#c77d9d;color:#fff}
    .queue-item img{width:58px;height:48px;object-fit:cover;border-radius:7px}
    .plain-color-tools{margin-top:14px;padding:13px;background:#fff6f8;border:1px solid #f1dce5;border-radius:14px}
    .plain-color-tools[hidden]{display:none}
    .plain-color-tools label{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;font-weight:900}
    .plain-color-tools input{width:48px;height:36px;border:0;background:none;cursor:pointer}
    .unused-gallery{margin-top:16px;border-top:1px solid #f1dce5;padding-top:14px}
    .unused-gallery h4{font:600 16px Fredoka;margin:0 0 9px}
    .unused-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
    .unused-item{margin:0;text-align:center;font-size:10px;color:#98758a}
    .unused-item img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:9px;border:1px solid #f1dce5}
    .result-stage canvas{max-height:66vh}
    .download-note{line-height:1.5}
    @media(max-width:700px){.capture-choice{gap:8px}.capture-choice button{min-width:84px;padding:13px 17px}.queue-item{grid-template-columns:48px 1fr}.queue-item .queue-actions{grid-column:1/-1;justify-content:flex-start}.queue-item img{width:48px}.unused-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
  `;
  style.textContent += `
    .device-mode-switch,.camera-orientation-switch{display:flex;justify-content:center;align-items:center;gap:7px;flex-wrap:wrap;margin:0 0 13px}
    .device-mode-switch{padding:10px;background:#fff7f8;border:1px solid #f1dce5;border-radius:16px}
    .device-mode-switch span,.orientation-label{font-size:11px;font-weight:900;color:#98758a;margin-right:4px}
    .device-mode-switch button,.camera-orientation-switch button{border:1px solid #f1dce5;background:#fff;border-radius:999px;padding:8px 13px;color:#98758a;font-size:11px;font-weight:900}
    .device-mode-switch button.active,.camera-orientation-switch button.active{background:#c77d9d;color:white;border-color:#c77d9d}
    .camera-orientation-switch{margin:13px 0 0}
    .camera-view{transition:aspect-ratio .25s ease;max-width:100%;margin-left:auto;margin-right:auto}
    .camera-view.orientation-portrait{aspect-ratio:3/4;max-width:min(100%,390px)}
    .camera-view.orientation-landscape{aspect-ratio:4/3;width:100%}
    .camera-view video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);transform-origin:center}
    .camera-view.rotated video{width:100%;height:100%;object-fit:contain;transform:rotate(90deg) scaleX(-1)}
    body.device-mobile .studio-grid{grid-template-columns:1fr;max-width:620px}
    body.device-mobile .steps-card{order:2}body.device-mobile .camera-card{order:1}body.device-mobile .review-card{order:3;grid-column:auto}
    body.device-mobile .camera-view{max-width:min(100%,420px)}
    body.device-laptop .studio-grid{grid-template-columns:190px minmax(300px,1fr) 240px;max-width:1400px}
    body.device-laptop .camera-card{min-width:0}
    body.device-laptop .photo-queue{grid-template-columns:1fr}
    @media(max-width:700px){body.device-laptop .studio-grid{grid-template-columns:1fr}body.device-laptop .steps-card{order:2}body.device-laptop .camera-card{order:1}body.device-laptop .review-card{order:3}}
  `;
  document.head.appendChild(style);
}

function addCaptureChoices() {
  const target = $(".layout-options");
  target.innerHTML = `
    <button class="layout-card" data-count="4"><div class="mini-strip four"><i></i><i></i><i></i><i></i></div><strong>4 Shots</strong><small>Capture four moments</small><span>Choose this ♡</span></button>
    <button class="layout-card selected" data-count="6"><div class="mini-strip four"><i></i><i></i><i></i><i></i></div><strong>6 Shots</strong><small>More poses, more fun</small><span>Choose this ♡</span></button>
    <button class="layout-card" data-count="8"><div class="mini-strip four"><i></i><i></i><i></i><i></i></div><strong>8 Shots</strong><small>Capture every expression</small><span>Choose this ♡</span></button>
  `;
  $$(".layout-card").forEach(card => card.addEventListener("click", () => {
    setCaptureCount(Number(card.dataset.count));
    $("#studio").scrollIntoView({behavior:"smooth"});
  }));
}

function setCaptureCount(count) {
  captureCount = count;
  photos = Array.from({length:count}, (_,i)=>photos[i] || null);
  selectedIndices = selectedIndices.filter(i=>i<count);
  $$(".layout-card").forEach(c=>c.classList.toggle("selected",Number(c.dataset.count)===count));
  $("#layoutLabel").textContent = `${count} CAPTURE SLOTS`;
  retakeIndex = null;
  renderQueue();
  drawResult();
}

function currentFrame() { return frames[activeFrame]; }
function selectedPhotos() { return selectedIndices.map(i=>({index:i,src:photos[i]})).filter(p=>p.src); }

function renderFrames() {
  const grid = $("#frameGrid");
  grid.innerHTML = "";
  $("#frameCount").textContent = `${frames.length} styles`;
  $("#frameHelp").textContent = "Pilih salah satu dari 10 frame buatan MEYFRAME atau template polos dengan warna pilihanmu.";
  frames.forEach(f => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "frame-option" + (f.index===activeFrame ? " active" : "");
    const img = document.createElement("img");
    img.alt = f.name;
    if (f.plain) {
      img.src = makePlainThumbnail(f.count);
    } else img.src = f.src;
    const name = document.createElement("span"); name.textContent = f.name;
    const count = document.createElement("small"); count.textContent = `${f.count} photo slots`;
    b.append(img,name,count);
    b.addEventListener("click",()=>{
      activeFrame=f.index;
      const needed=f.count;
      selectedIndices=photos.map((p,i)=>p?i:-1).filter(i=>i>=0).slice(0,needed);
      renderFrames(); renderQueue(); drawResult();
      $("#downloadNote").textContent=`Pilih tepat ${needed} foto untuk mengisi template ini.`;
    });
    grid.appendChild(b);
  });
  $("#plainColorTools").hidden = !currentFrame()?.plain;
}
function makePlainThumbnail(count) {
  const c=document.createElement("canvas"); c.width=144; c.height=Math.round(144*currentFrameRatio(count));
  const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,144,c.height); g.addColorStop(0,plainColor); g.addColorStop(1,shade(plainColor,-25));
  x.fillStyle=g; x.fillRect(0,0,c.width,c.height);
  const f={slots:plainSlots(count)};
  f.slots.forEach(poly=>{const box=polyBounds(poly);x.fillStyle="#fff";x.fillRect(box.x/5,box.y/5,box.w/5,box.h/5)});
  return c.toDataURL();
}
function currentFrameRatio(count){return count===2?1200/720:count===3?1500/720:1800/720}
function shade(hex,percent){const n=parseInt(hex.slice(1),16);const t=percent<0?0:255;const p=Math.abs(percent)/100;const r=n>>16,g=(n>>8)&255,b=n&255;return "#"+[r,g,b].map(v=>Math.round((t-v)*p+v).toString(16).padStart(2,"0")).join("");}

function renderQueue() {
  const q=$("#photoQueue"); q.innerHTML="";
  photos.forEach((src,i)=>{
    const row=document.createElement("div"); row.className="queue-item";
    if(src){
      const img=document.createElement("img");img.src=src;img.alt=`Foto ${i+1}`;
      const title=document.createElement("strong");title.textContent=`Foto ${i+1}`;
      const actions=document.createElement("div");actions.className="queue-actions";
      const use=document.createElement("button");use.type="button";use.className="use-toggle"+(selectedIndices.includes(i)?" active":"");use.textContent=selectedIndices.includes(i)?"Dipakai ✓":"Pilih";
      use.addEventListener("click",()=>{
        if(selectedIndices.includes(i)) selectedIndices=selectedIndices.filter(x=>x!==i);
        else if(selectedIndices.length<currentFrame().count) selectedIndices.push(i);
        else {$("#downloadNote").textContent=`Template ini hanya membutuhkan ${currentFrame().count} foto. Hapus pilihan lain dulu.`;return;}
        selectedIndices.sort((a,b)=>a-b);renderQueue();drawResult();
      });
      const retake=document.createElement("button");retake.type="button";retake.textContent="Retake";
      retake.addEventListener("click",()=>{
        retakeIndex=i;$("#studio").scrollIntoView({behavior:"smooth"});
        if(!stream){$("#cameraStatus").textContent=`Nyalakan kamera untuk mengulang Foto ${i+1}.`;return;}
        $("#captureAll").textContent=`Retake photo ${i+1} ↻`;$("#captureAll").disabled=false;
      });
      actions.append(use,retake);row.append(img,title,actions);
    } else {
      const empty=document.createElement("div");empty.className="empty-thumb";empty.textContent="＋";
      const title=document.createElement("strong");title.textContent=`Foto ${i+1}`;
      const waiting=document.createElement("small");waiting.textContent="Belum diambil";
      row.append(empty,title,waiting);
    }
    q.appendChild(row);
  });
  $("#continueEdit").disabled=photos.filter(Boolean).length===0;
  $("#continueEdit").textContent=`Pilih template (${selectedIndices.length}/${currentFrame().count}) →`;
  renderUnusedPreview();
}
function renderUnusedPreview(){
  const wrap=$("#unusedPreview");wrap.innerHTML="";
  const unused=photos.map((src,i)=>({src,i})).filter(x=>x.src&&!selectedIndices.includes(x.i));
  const heading=document.createElement("h4");heading.textContent=`Foto tidak dipakai (${unused.length})`;
  wrap.appendChild(heading);
  if(!unused.length){const p=document.createElement("p");p.className="download-note";p.textContent="Semua foto yang diambil sedang dipakai di template.";wrap.appendChild(p);return;}
  const grid=document.createElement("div");grid.className="unused-grid";
  unused.forEach(({src,i})=>{const item=document.createElement("figure");item.className="unused-item";const im=document.createElement("img");im.src=src;im.alt=`Foto ${i+1} tidak dipakai`;const cap=document.createElement("figcaption");cap.textContent=`Foto ${i+1}`;item.append(im,cap);grid.appendChild(item);});
  wrap.appendChild(grid);
}

async function startCamera(){
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw new Error("Kamera membutuhkan browser modern dan HTTPS.");
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
    camera.srcObject=stream;await camera.play();camera.style.display="block";$("#cameraPlaceholder").style.display="none";
    $("#cameraStatus").textContent="Kamera aktif. Siapkan pose terbaikmu ♡";
    $("#startCamera").disabled=true;$("#captureAll").disabled=false;$("#stopCamera").disabled=false;
  }catch(e){$("#cameraStatus").textContent=e.name==="NotAllowedError"?"Izin kamera ditolak. Izinkan kamera melalui address bar browser.":e.message;}
}
function stopCamera(){
  if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;camera.srcObject=null;camera.style.display="none";
  $("#cameraPlaceholder").style.display="flex";$("#cameraStatus").textContent="Kamera dimatikan. Foto yang sudah diambil tetap tersimpan.";
  $("#startCamera").disabled=false;$("#captureAll").disabled=true;$("#stopCamera").disabled=true;
}
async function countDown(){
  const el=$("#countdown"),seconds=Number($("#timerSelect")?.value||3);el.classList.add("show");
  for(let n=seconds;n>0;n--){el.textContent=n;await delay(1000);}
  el.textContent="SMILE!";await delay(450);el.classList.remove("show");el.textContent="";
}
function captureFrame(){
  const vw=camera.videoWidth||1280,vh=camera.videoHeight||960;
  const rotated=cameraRotation===90;
  const outW=rotated?960:1280,outH=rotated?1280:960;
  const c=document.createElement("canvas");c.width=outW;c.height=outH;
  const x=c.getContext("2d");
  x.save();x.translate(outW/2,outH/2);if(rotated)x.rotate(Math.PI/2);x.scale(-1,1);
  const sourceW=rotated?vh:vw,sourceH=rotated?vw:vh;
  const scale=Math.max(outW/sourceW,outH/sourceH),w=sourceW*scale,h=sourceH*scale;
  x.drawImage(camera,-w/2,-h/2,w,h);x.restore();
  return c.toDataURL("image/jpeg",.96);
}
async function captureAll(){
  if(!stream||isCapturing)return;isCapturing=true;$("#captureAll").disabled=true;
  const targets=retakeIndex===null?photos.map((p,i)=>p?-1:i).filter(i=>i>=0):[retakeIndex];
  if(!targets.length){isCapturing=false;$("#captureAll").disabled=false;$("#cameraStatus").textContent="Semua foto sudah diambil. Gunakan Retake untuk mengulang foto tertentu ♡";return;}
  for(let position=0;position<targets.length;position++){
    const i=targets[position];if(!stream)break;
    $("#cameraStatus").textContent=`Foto ${i+1} dari ${captureCount}: siapkan pose terbaikmu ♡`;
    await countDown();if(!stream)break;photos[i]=captureFrame();renderQueue();await drawResult();
    if(position<targets.length-1)await delay(700);
  }
  retakeIndex=null;isCapturing=false;$("#captureAll").disabled=!stream;$("#captureAll").textContent="Take photos ♡";
  const done=photos.every(Boolean);$("#cameraStatus").textContent=done?"Semua jepretan siap! Pilih foto favoritmu untuk template ♡":"Foto berhasil diambil. Tekan Take photos lagi untuk melanjutkan.";
  renderQueue();$("#continueEdit").disabled=!photos.some(Boolean);
}

function addDeviceAndCameraControls(){
  const cameraCard=$(".camera-card");
  const mode=document.createElement("div");mode.className="device-mode-switch";mode.id="deviceModeSwitch";
  mode.innerHTML=`<span>LAYOUT</span><button type="button" data-mode="auto" class="active">Auto</button><button type="button" data-mode="mobile">Mobile</button><button type="button" data-mode="laptop">Laptop</button>`;
  cameraCard.insertBefore(mode,cameraCard.firstChild);
  mode.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>setDeviceView(btn.dataset.mode)));
  const view=document.createElement("div");view.className="camera-orientation-switch";view.id="cameraOrientationSwitch";
  view.innerHTML=`<span class="orientation-label">CAMERA VIEW</span><button type="button" data-orientation="portrait" class="active">▯ Portrait</button><button type="button" data-orientation="landscape">▭ Landscape</button><button type="button" id="rotateCamera">⟳ Rotate 90°</button>`;
  const cameraView=$(".camera-view");cameraView.insertAdjacentElement("afterend",view);
  view.querySelectorAll('[data-orientation]').forEach(btn=>btn.addEventListener("click",()=>setCameraOrientation(btn.dataset.orientation)));
  $("#rotateCamera").addEventListener("click",()=>{cameraRotation=(cameraRotation+90)%180;applyCameraOrientation();});
  applyCameraOrientation();
}
function setDeviceView(mode){
  deviceView=mode;document.body.classList.remove("device-mobile","device-laptop");
  if(mode!=="auto")document.body.classList.add(`device-${mode}`);
  $$("#deviceModeSwitch button").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
  if(mode==="auto")document.body.classList.toggle("device-mobile",window.matchMedia("(max-width: 700px)").matches);
}
function setCameraOrientation(orientation){
  cameraRotation=orientation==="landscape"?0:90;
  applyCameraOrientation();
}
function applyCameraOrientation(){
  const view=$(".camera-view");if(!view)return;
  const landscape=cameraRotation===0;
  view.classList.toggle("orientation-landscape",landscape);view.classList.toggle("orientation-portrait",!landscape);
  view.classList.toggle("rotated",!landscape);
  $$("#cameraOrientationSwitch [data-orientation]").forEach(b=>b.classList.toggle("active",(b.dataset.orientation==="landscape")===landscape));
  const rotate=$("#rotateCamera");if(rotate)rotate.textContent=landscape?"⟳ Rotate to Portrait":"⟳ Rotate to Landscape";
}

function addTimerControl(){
  const controls=$(".camera-controls");const wrap=document.createElement("div");wrap.className="timer-control";
  wrap.innerHTML=`<label for="timerSelect">⏱ Countdown sebelum foto</label><select id="timerSelect"><option value="3">3 detik</option><option value="5">5 detik</option><option value="10">10 detik</option></select>`;
  controls.parentNode.insertBefore(wrap,controls);
}
function setupFilters(){
  const list=$("#filterList");list.innerHTML="";
  filterNames.forEach(([key,label],i)=>{const b=document.createElement("button");b.type="button";b.className="filter-chip"+(i===0?" active":"");b.textContent=label;
    b.addEventListener("click",()=>{activeFilter=key;$$(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));drawResult();});list.appendChild(b);});
}
function setupPalette(){
  const list=$("#frameColorList");list.innerHTML="";
  palettes.forEach(([name,color])=>{const b=document.createElement("button");b.type="button";b.className="color-swatch";b.innerHTML=`<span class="color-preview" style="background:${color}"></span><span>${name}</span>`;
    b.addEventListener("click",()=>{plainColor=color;activeTint=null;$$(".color-swatch").forEach(x=>x.classList.toggle("active",x===b));renderFrames();drawResult();});list.appendChild(b);});
  $("#customFrameColor").addEventListener("input",e=>{plainColor=e.target.value;renderFrames();drawResult();});
}
function imageFrom(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});}
function polyBounds(poly){const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);const x=Math.min(...xs),y=Math.min(...ys);return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};}
function clipPoly(context,poly,scale){
  context.beginPath();poly.forEach(([x,y],i)=>i?context.lineTo(x*scale,y*scale):context.moveTo(x*scale,y*scale));context.closePath();context.clip();
}
function drawCover(context,img,poly,scale,filter){
  const box=polyBounds(poly),x=box.x*scale,y=box.y*scale,w=box.w*scale,h=box.h*scale;
  context.save();clipPoly(context,poly,scale);context.filter=filters[filter]||"none";
  const s=Math.max(w/img.width,h/img.height),dw=img.width*s,dh=img.height*s;
  context.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);context.restore();
}
function drawPlainBase(context,w,h){
  const c=plainColor,grad=context.createLinearGradient(0,0,w,h);grad.addColorStop(0,c);grad.addColorStop(1,shade(c,-24));
  context.fillStyle=grad;context.fillRect(0,0,w,h);
  context.save();context.fillStyle="rgba(255,255,255,.16)";
  for(let y=35;y<h;y+=110){context.beginPath();context.arc(w-45,y,7,0,Math.PI*2);context.fill();}
  context.restore();
}
function drawWatermark(context,w,h){
  if(watermarkImg?.complete && watermarkImg.naturalWidth){
    const targetW=w*.36, targetH=targetW*watermarkImg.height/watermarkImg.width;
    context.save();context.globalAlpha=.96;
    context.drawImage(watermarkImg,(w-targetW)/2,h-targetH-24,targetW,targetH);
    context.restore();
  }else{
    context.save();context.fillStyle="#fff";context.font=`bold ${Math.max(22,w*.043)}px Nunito,sans-serif`;
    context.textAlign="center";context.textBaseline="middle";context.fillText("♡ MeyFrame ♡",w/2,h-Math.max(50,w*.09));context.restore();
  }
}
async function renderComposition(revealCount=Infinity){
  const frame=currentFrame(),selected=selectedPhotos(),w=720,scale=w/frame.width,h=Math.round(frame.height*scale);
  canvas.width=w;canvas.height=h;ctx.clearRect(0,0,w,h);
  if(frame.plain)drawPlainBase(ctx,w,h);else{
    ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);
  }
  for(let i=0;i<Math.min(selected.length,revealCount,frame.slots.length);i++){
    const photo=selected[i];const img=await imageFrom(photo.src);drawCover(ctx,img,frame.slots[i],scale,activeFilter);
  }
  if(!frame.plain){
    const im=frameImages[activeFrame].img;
    if(!im.complete||!im.naturalWidth)await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;});
    ctx.drawImage(im,0,0,w,h);
    if(activeTint){ctx.save();ctx.globalCompositeOperation="source-atop";ctx.globalAlpha=.15;ctx.fillStyle=activeTint;ctx.fillRect(0,0,w,h);ctx.restore();}
  }else{
    ctx.save();ctx.strokeStyle="rgba(255,255,255,.92)";ctx.lineWidth=8;
    frame.slots.forEach(poly=>{const b=polyBounds(poly);ctx.strokeRect(b.x*scale,b.y*scale,b.w*scale,b.h*scale);});
    ctx.restore();
    drawWatermark(ctx,w,h);
  }
  return canvas.toDataURL("image/png");
}
async function drawResult(){
  const frame=currentFrame(),ready=selectedIndices.length===frame.count&&selectedPhotos().length===frame.count;
  if(!photos.some(Boolean)){canvas.style.display="none";$("#resultEmpty").style.display="block";updateDownloadButtons(false);return;}
  if(!ready){canvas.style.display="none";$("#resultEmpty").style.display="block";$("#resultEmpty").textContent=`Pilih ${frame.count} foto dari ${captureCount} hasil jepretan untuk preview.`;updateDownloadButtons(false);return;}
  try{await renderComposition();canvas.style.display="block";$("#resultEmpty").style.display="none";updateDownloadButtons(true);}
  catch(e){console.error(e);$("#downloadNote").textContent="Preview belum bisa dibuat. Coba pilih ulang template.";}
}
function updateDownloadButtons(enabled){
  ["downloadStrip","downloadSingles","downloadGif","downloadVideo"].forEach(id=>$("#"+id).disabled=!enabled);
}
function downloadBlob(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function saveDataUrl(data,name){const a=document.createElement("a");a.href=data;a.download=name;a.click();}
$("#downloadStrip").addEventListener("click",async()=>{
  await drawResult();canvas.toBlob(b=>b&&downloadBlob(b,"meyframe-photostrip.png"),"image/png");
});
$("#downloadSingles").addEventListener("click",()=>{
  photos.forEach((src,i)=>{if(src)setTimeout(()=>saveDataUrl(src,`meyframe-photo-${i+1}.jpg`),i*180);});
  $("#downloadNote").textContent="Semua foto jepretan sedang disimpan satu per satu ♡";
});
$("#downloadGif").addEventListener("click",async()=>{
  if(!window.gifshot){$("#downloadNote").textContent="Pembuat GIF belum termuat. Periksa koneksi internet lalu coba lagi.";return;}
  const frame=currentFrame(),n=frame.count,states=[];
  $("#downloadGif").disabled=true;$("#downloadNote").textContent="Sedang membuat GIF animasi...";
  try{
    for(let i=1;i<=n;i++){await renderComposition(i);states.push(canvas.toDataURL("image/png"));}
    await renderComposition(n);states.push(canvas.toDataURL("image/png"));states.push(canvas.toDataURL("image/png"));
    gifshot.createGIF({images:states,gifWidth:canvas.width,gifHeight:canvas.height,interval:.65,numWorkers:2},obj=>{
      $("#downloadGif").disabled=false;
      if(!obj.error){fetch(obj.image).then(r=>r.blob()).then(blob=>downloadBlob(blob,"meyframe-animated-strip.gif"));$("#downloadNote").textContent="GIF animasi berhasil dibuat ♡";}
      else $("#downloadNote").textContent="GIF gagal dibuat. Coba lagi atau gunakan download video.";
      drawResult();
    });
  }catch(e){$("#downloadGif").disabled=false;$("#downloadNote").textContent="Gagal membuat GIF: "+e.message;}
});
$("#downloadVideo").addEventListener("click",async()=>{
  if(!HTMLCanvasElement.prototype.captureStream||!window.MediaRecorder){$("#downloadNote").textContent="Browser ini belum mendukung ekspor video WebM. Gunakan Chrome atau Edge terbaru.";return;}
  const frame=currentFrame(),selected=selectedPhotos();if(selected.length!==frame.count)return;
  $("#downloadVideo").disabled=true;$("#downloadNote").textContent="Sedang merekam video photobooth...";
  const videoCanvas=document.createElement("canvas");videoCanvas.width=720;videoCanvas.height=Math.round(frame.height*720/frame.width);
  const vctx=videoCanvas.getContext("2d"),streamOut=videoCanvas.captureStream(12);
  const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  let recorder;
  try{recorder=new MediaRecorder(streamOut,mime?{mimeType:mime}:{});}catch(e){$("#downloadVideo").disabled=false;$("#downloadNote").textContent="Browser tidak dapat membuat video pada perangkat ini.";return;}
  const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  recorder.onstop=()=>{
    downloadBlob(new Blob(chunks,{type:recorder.mimeType||"video/webm"}),"meyframe-photobooth.webm");
    streamOut.getTracks().forEach(t=>t.stop());$("#downloadVideo").disabled=false;
    $("#downloadNote").textContent="Video photobooth berhasil dibuat ♡";drawResult();
  };
  recorder.start();
  try{
    for(let i=1;i<=frame.count;i++){
      await renderComposition(i);vctx.clearRect(0,0,videoCanvas.width,videoCanvas.height);vctx.drawImage(canvas,0,0,videoCanvas.width,videoCanvas.height);await delay(850);
    }
    await renderComposition(frame.count);vctx.drawImage(canvas,0,0,videoCanvas.width,videoCanvas.height);await delay(1600);
    recorder.stop();
  }catch(e){try{recorder.stop();}catch(_){}$("#downloadNote").textContent="Video gagal dibuat: "+e.message;}
});
$("#startCamera").addEventListener("click",startCamera);
$("#stopCamera").addEventListener("click",stopCamera);
$("#captureAll").addEventListener("click",captureAll);
$("#continueEdit").addEventListener("click",()=>{$("#frames").scrollIntoView({behavior:"smooth"});renderFrames();drawResult();});
$("#menuBtn").addEventListener("click",()=>$(".topbar").classList.toggle("open"));
window.addEventListener("beforeunload",()=>{if(stream)stream.getTracks().forEach(t=>t.stop());});

async function init(){
  try{await loadFrames();addDynamicStyles();addCaptureChoices();addDeviceAndCameraControls();addTimerControl();setupFilters();setupPalette();
    photos=Array(6).fill(null);selectedIndices=[];activeFrame=frames.findIndex(f=>f.count===3);
    $("#layoutLabel").textContent="6 CAPTURE SLOTS";
    $("#plainColorTools").hidden=true;renderFrames();renderQueue();updateDownloadButtons(false);
  }catch(e){console.error(e);$("#frameHelp").textContent="Frame gagal dimuat. Muat ulang halaman.";}
}
init();
