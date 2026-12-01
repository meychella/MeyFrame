
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const slots = {
  2: [[112,190,496,420],[112,790,496,420]],
  3: [[112,145,496,330],[112,565,496,330],[112,985,496,330]],
  4: [[112,115,496,270],[112,450,496,270],[112,785,496,270],[112,1120,496,270]]
};

const originalFrames = [
  {name:"Bunny Love",src:"assets/frames/bunny-love.svg",count:2},
  {name:"Cosmic Kitty",src:"assets/frames/cosmic-kitty.svg",count:2},
  {name:"Cherry Picnic",src:"assets/frames/cherry-picnic.svg",count:2},
  {name:"Starry Pals",src:"assets/frames/starry-pals.svg",count:3},
  {name:"Rockstar Puppy",src:"assets/frames/rockstar-puppy.svg",count:3},
  {name:"Cloud Nine",src:"assets/frames/cloud-nine.svg",count:3},
  {name:"Berry Bear",src:"assets/frames/berry-bear.svg",count:3},
  {name:"Flower Garden",src:"assets/frames/flower-garden.svg",count:4},
  {name:"Sweet Treat",src:"assets/frames/sweet-treat.svg",count:4}
];

const newFrameThemes = [
  {name:"Korean Film",count:2,a:"#f6dce5",b:"#bb91a8",style:"film"},
  {name:"Y2K Pop",count:2,a:"#f4a8d5",b:"#a88af0",style:"pop"},
  {name:"Coquette Diary",count:2,a:"#f7c6d7",b:"#d88da9",style:"bow"},
  {name:"Retro Date",count:2,a:"#e7b88e",b:"#a86d55",style:"retro"},
  {name:"Scrapbook Club",count:3,a:"#edc9a9",b:"#bd8e77",style:"paper"},
  {name:"Doodle Days",count:3,a:"#f4b9cc",b:"#c28cae",style:"doodle"},
  {name:"Pastel Film",count:3,a:"#c9c2eb",b:"#9588c9",style:"film"},
  {name:"Cherry Pop",count:3,a:"#f2a4ad",b:"#b94e67",style:"cherry"},
  {name:"Cloud Notes",count:4,a:"#b9d9ed",b:"#8baecb",style:"cloud"},
  {name:"Ribbon Diary",count:4,a:"#f2c3d4",b:"#c987a5",style:"bow"},
  {name:"Tiny Stars",count:4,a:"#d4c4f1",b:"#9c88ca",style:"star"},
  {name:"Sunday Mood",count:4,a:"#e8d5b6",b:"#b49b75",style:"paper"}
];

function makeFrameSVG(theme) {
  const photoSlots = slots[theme.count];
  const slotMarkup = photoSlots.map((s,i) =>
    `<rect x="${s[0]}" y="${s[1]}" width="${s[2]}" height="${s[3]}" rx="18" fill="none" stroke="${theme.b}" stroke-width="9"/>`
  ).join("");

  const decorations = {
    film:`<circle cx="65" cy="95" r="24" fill="${theme.a}"/><circle cx="655" cy="95" r="24" fill="${theme.a}"/><path d="M55 1370 l24 -24 24 24 -24 24z" fill="${theme.a}"/>`,
    pop:`<path d="M70 70 l12 30 32 2 -25 20 8 31 -27 -18 -27 18 9 -31 -25 -20 32 -2z" fill="${theme.a}"/><circle cx="650" cy="1420" r="35" fill="${theme.a}"/>`,
    bow:`<path d="M65 75 Q20 30 25 95 Q35 145 75 100 Q115 145 125 95 Q130 30 85 75 L75 90z" fill="${theme.a}"/><path d="M595 1400 Q550 1355 555 1420 Q565 1470 605 1425 Q645 1470 655 1420 Q660 1355 615 1400 L605 1415z" fill="${theme.a}"/>`,
    retro:`<path d="M35 80 h650 M35 1420 h650" stroke="${theme.a}" stroke-width="12" stroke-dasharray="18 15"/><circle cx="70" cy="145" r="16" fill="${theme.b}"/>`,
    paper:`<path d="M35 80 h180 v45 h-180z M505 1370 h180 v45 h-180z" fill="${theme.a}" opacity=".8"/><path d="M65 1450 l22 -22 22 22 -22 22z" fill="${theme.b}"/>`,
    doodle:`<path d="M45 90 q35 -45 70 0 t70 0 M535 1410 q35 -45 70 0 t70 0" fill="none" stroke="${theme.b}" stroke-width="9" stroke-linecap="round"/><circle cx="650" cy="100" r="18" fill="${theme.a}"/>`,
    cherry:`<circle cx="65" cy="95" r="25" fill="${theme.a}"/><circle cx="110" cy="95" r="25" fill="${theme.a}"/><path d="M85 75 Q100 20 125 35" stroke="${theme.b}" stroke-width="8" fill="none"/><circle cx="630" cy="1410" r="25" fill="${theme.a}"/>`,
    cloud:`<path d="M35 110 Q35 65 85 75 Q110 25 145 75 Q195 60 195 110z" fill="${theme.a}"/><path d="M520 1390 Q520 1345 570 1355 Q595 1305 630 1355 Q680 1340 680 1390z" fill="${theme.a}"/>`,
    star:`<path d="M75 55 l15 35 38 3 -29 25 9 37 -33 -20 -33 20 9 -37 -29 -25 38 -3z" fill="${theme.a}"/><path d="M635 1380 l15 35 38 3 -29 25 9 37 -33 -20 -33 20 9 -37 -29 -25 38 -3z" fill="${theme.a}"/>`
  };

  const deco = decorations[theme.style] || decorations.paper;

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="720" height="1500" viewBox="0 0 720 1500">
    <rect x="18" y="18" width="684" height="1464" rx="38" fill="none" stroke="${theme.b}" stroke-width="13"/>
    ${deco}
    ${slotMarkup}
    <rect x="160" y="35" width="400" height="70" rx="35" fill="${theme.a}" opacity=".75"/>
    <text x="360" y="80" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" font-weight="bold" fill="${theme.b}">${theme.name.toUpperCase()}</text>
    <text x="360" y="1460" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="${theme.b}">a little memory ♡</text>
  </svg>`;
}

const generatedFrames = newFrameThemes.map(theme => ({
  ...theme,
  src:"data:image/svg+xml;charset=utf-8," + encodeURIComponent(makeFrameSVG(theme)),
  slots:slots[theme.count]
}));

const frames = [
  ...originalFrames.map(f=>({...f,slots:slots[f.count]})),
  ...generatedFrames
];

const filters = {
  none:"none",
  warm:"sepia(.16) saturate(1.15)",
  soft:"brightness(1.08) contrast(.92) saturate(.85)",
  mono:"grayscale(1)",
  vintage:"sepia(.38) contrast(.92) saturate(.82)",
  cool:"hue-rotate(12deg) saturate(.9)",
  glow:"brightness(1.12) contrast(.91) saturate(1.12)",
  peach:"sepia(.16) hue-rotate(-12deg) saturate(1.2) brightness(1.04)",
  cream:"sepia(.2) saturate(.82) brightness(1.08)",
  seoul:"brightness(1.08) contrast(.94) saturate(.92) hue-rotate(-5deg)",
  film:"sepia(.25) contrast(1.12) saturate(.8)",
  pink:"hue-rotate(-18deg) saturate(1.18) brightness(1.04)",
  cocoa:"sepia(.35) saturate(.9) contrast(.96)",
  faded:"brightness(1.12) contrast(.82) saturate(.75)",
  bright:"brightness(1.15) saturate(1.12)",
  matte:"contrast(.88) saturate(.85) brightness(1.04)"
};

const filterNames = [
  ["none","Original"],["glow","Soft Glow"],["peach","Peach"],["cream","Cream"],
  ["seoul","Seoul"],["film","Film"],["warm","Warm"],["soft","Soft"],
  ["pink","Pink Mood"],["cocoa","Cocoa"],["faded","Fade"],["vintage","Vintage"],
  ["bright","Bright"],["matte","Matte"],["cool","Cool"],["mono","B&W"]
];

const palettes = [
  ["Rose Dream","#f6b5cc","#e88eae","#eea0bb"],
  ["Pink Sugar","#ffd1e3","#f49ac2","#f4b2d0"],
  ["Lavender Milk","#e3d6ff","#bda8eb","#cbb9f2"],
  ["Baby Blue","#d4edff","#91c9ed","#a9d8f5"],
  ["Butter Cream","#fff0bd","#e9ca78","#f1dc9c"],
  ["Mint Candy","#d4f1df","#8bc9a8","#a8dfbd"],
  ["Peach Soda","#ffe0cf","#f3ad91","#f7c3a9"],
  ["Cherry Cola","#f4b1bb","#bd5c70","#d68191"],
  ["Grape Jelly","#e5c7f2","#ad83c9","#c7a0df"],
  ["Matcha","#dce8bd","#9fb66f","#b9ce8d"],
  ["Cotton Candy","#f7c7e8","#b9c8f8","#dbbce9"],
  ["Sunset","#ffd0b5","#f3a4a0","#f4b2a8"],
  ["Ocean","#c5e8ed","#78b9c8","#9acfd7"],
  ["Mocha","#e9d0bd","#ad8065","#c59c81"],
  ["Lilac Rose","#e9c6df","#c18bb8","#d5a8cc"],
  ["Lemon Pop","#fff4a8","#f2d66d","#f7e58a"],
  ["Sky Lavender","#d8ddff","#a9b5ef","#bdc6f6"],
  ["Strawberry","#ffd2d2","#ee8995","#f4a8b1"]
];

let photoCount = 3;
let stream = null;
let photos = [];
let activeFrame = 0;
let activeFilter = "none";
let activeTint = null;
let retakeIndex = null;
let isCapturing = false;

const camera = $("#camera");
const canvas = $("#resultCanvas");
const ctx = canvas.getContext("2d");

const frameImages = frames.map(f=>{
  const img = new Image();
  img.src = f.src;
  return {...f,img};
});

function addUpgradeStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .timer-control {
      display:flex;align-items:center;justify-content:center;
      gap:12px;flex-wrap:wrap;margin:14px 0;color:#75445d;
      font-size:13px;font-weight:900;
    }
    .timer-control select {
      border:1px solid #e8b5c9;border-radius:20px;
      background:#fff4f8;color:#75445d;padding:10px 16px;
      font:inherit;outline:none;
    }
    .frame-color-list {
      display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));
      gap:9px;margin-top:12px;
    }
    .color-swatch {
      min-height:66px;border:2px solid transparent;border-radius:13px;
      padding:5px;background:#fff;color:#75445d;font-size:10px;
      font-weight:900;display:flex;flex-direction:column;gap:5px;
      align-items:center;justify-content:center;
    }
    .color-swatch.active {border-color:#75445d;box-shadow:0 0 0 2px #f5b5ca;}
    .color-preview {
      width:100%;height:27px;border-radius:8px;
      border:1px solid #ffffff99;
    }
    .custom-color-wrap {
      display:flex;align-items:center;gap:10px;flex-wrap:wrap;
      margin-top:14px;padding:10px;border-radius:14px;
      background:#fff4f8;color:#75445d;font-size:12px;font-weight:800;
    }
    .custom-color-wrap input {
      width:42px;height:34px;border:0;background:none;cursor:pointer;
    }
    .timer-control label {letter-spacing:.2px;}
    .frame-option {transition:.2s;}
    .frame-option:hover {transform:translateY(-3px);}
    .frame-option img {object-fit:contain;}
    @media(max-width:600px) {
      .frame-color-list {grid-template-columns:repeat(3,1fr);}
      .timer-control {font-size:12px;}
    }
  `;
  document.head.appendChild(style);
}

function addTimerControl() {
  const controls = $(".camera-controls");
  if (!controls || $("#timerSelect")) return;

  const wrap = document.createElement("div");
  wrap.className = "timer-control";
  wrap.innerHTML = `
    <label for="timerSelect">⏱ Countdown sebelum foto</label>
    <select id="timerSelect" aria-label="Pilih countdown">
      <option value="3">3 detik</option>
      <option value="5">5 detik</option>
      <option value="10">10 detik</option>
    </select>
  `;
  controls.parentNode.insertBefore(wrap,controls);
}

function setupColorPalette() {
  const list = $(".frame-color-list");
  if (!list) return;

  list.innerHTML = "";

  function chooseColor(color,button) {
    activeTint = color;
    $$(".color-swatch").forEach(b=>b.classList.toggle("active",b===button));
    drawResult();
  }

  const original = document.createElement("button");
  original.type = "button";
  original.className = "color-swatch active";
  original.innerHTML = `<span class="color-preview" style="background:linear-gradient(135deg,#fff,#f4b7ce)"></span><span>Original</span>`;
  original.addEventListener("click",()=>chooseColor(null,original));
  list.appendChild(original);

  palettes.forEach(p=>{
    const b = document.createElement("button");
    b.type = "button";
    b.className = "color-swatch";
    b.innerHTML = `
      <span class="color-preview" style="background:linear-gradient(135deg,${p[1]},${p[2]})"></span>
      <span>${p[0]}</span>
    `;
    b.addEventListener("click",()=>chooseColor(p[3],b));
    list.appendChild(b);
  });

  const custom = document.createElement("div");
  custom.className = "custom-color-wrap";
  custom.innerHTML = `
    <span>Choose your own color</span>
    <input type="color" id="customFrameColor" value="#e88eae" aria-label="Custom frame color">
  `;
  list.parentNode.appendChild(custom);

  $("#customFrameColor").addEventListener("input",e=>{
    activeTint = e.target.value;
    $$(".color-swatch").forEach(b=>b.classList.remove("active"));
    drawResult();
  });
}

function setupFilters() {
  const list = $("#filterList");
  if (!list) return;

  list.innerHTML = "";
  filterNames.forEach(([key,label],i)=>{
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter-chip" + (i===0 ? " active" : "");
    b.dataset.filter = key;
    b.textContent = label;
    b.addEventListener("click",()=>{
      activeFilter = key;
      $$(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));
      drawResult();
    });
    list.appendChild(b);
  });
}

function setLayout(n) {
  photoCount = n;
  $("#layoutLabel").textContent = `${n} PHOTO LAYOUT`;

  $$(".layout-card").forEach(c=>
    c.classList.toggle("selected",Number(c.dataset.count)===n)
  );

  photos = Array.from({length:n},(_,i)=>photos[i]||null);
  retakeIndex = null;

  const compatible = frames.map((f,i)=>({f,i})).filter(x=>x.f.count===n);
  if (!compatible.some(x=>x.i===activeFrame)) {
    activeFrame = compatible[0]?.i ?? 0;
  }

  renderQueue();
  renderFrames();
  drawResult();
}

$$(".layout-card").forEach(c=>{
  c.addEventListener("click",()=>{
    setLayout(Number(c.dataset.count));
    $("#studio").scrollIntoView({behavior:"smooth"});
  });
});

$("#menuBtn").addEventListener("click",()=>$(".topbar").classList.toggle("open"));

function renderFrames() {
  const grid = $("#frameGrid");
  grid.innerHTML = "";

  const available = frames.map((f,i)=>({...f,index:i}))
    .filter(f=>f.count===photoCount);

  $("#frameCount").textContent = `${available.length} frame styles`;
  $("#frameHelp").textContent =
    `Menampilkan ${available.length} frame dengan ${photoCount} area foto.`;

  available.forEach(f=>{
    const b = document.createElement("button");
    b.type = "button";
    b.className = "frame-option" + (f.index===activeFrame ? " active" : "");

    const img = document.createElement("img");
    img.src = f.src;
    img.alt = f.name + " frame";

    const name = document.createElement("span");
    name.textContent = f.name;

    const count = document.createElement("small");
    count.textContent = `${f.count} photos`;

    b.append(img,name,count);
    b.addEventListener("click",()=>{
      activeFrame = f.index;
      renderFrames();
      drawResult();
    });
    grid.appendChild(b);
  });
}

async function startCamera() {
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Kamera membutuhkan browser modern dan HTTPS.");
    }

    stream = await navigator.mediaDevices.getUserMedia({
      video:{facingMode:"user"},
      audio:false
    });

    camera.srcObject = stream;
    await camera.play();
    camera.style.display = "block";
    $("#cameraPlaceholder").style.display = "none";
    $("#cameraStatus").textContent =
      "Kamera aktif. Atur posisi wajah, lalu tekan Take photos.";

    $("#startCamera").disabled = true;
    $("#captureAll").disabled = false;
    $("#stopCamera").disabled = false;
  } catch(e) {
    $("#cameraStatus").textContent =
      e.name==="NotAllowedError"
      ? "Izin kamera ditolak. Izinkan kamera melalui address bar browser."
      : e.message;
  }
}

function stopCamera() {
  if (stream) stream.getTracks().forEach(t=>t.stop());
  stream = null;
  camera.srcObject = null;
  camera.style.display = "none";
  $("#cameraPlaceholder").style.display = "flex";
  $("#cameraStatus").textContent =
    "Kamera dimatikan. Foto yang sudah diambil tetap tersimpan.";

  $("#startCamera").disabled = false;
  $("#captureAll").disabled = true;
  $("#stopCamera").disabled = true;
}

$("#startCamera").addEventListener("click",startCamera);
$("#stopCamera").addEventListener("click",stopCamera);

const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));

async function countDown() {
  const el = $("#countdown");
  const seconds = Number($("#timerSelect")?.value || 3);

  el.classList.add("show");

  for (let n=seconds;n>0;n--) {
    el.textContent = n;
    await delay(1000);
  }

  el.textContent = "SMILE!";
  await delay(500);
  el.classList.remove("show");
  el.textContent = "";
}

function captureFrame() {
  const c = document.createElement("canvas");
  const vw = camera.videoWidth || 1280;
  const vh = camera.videoHeight || 960;

  c.width = Math.max(1280,vw);
  c.height = Math.max(960,vh);

  const x = c.getContext("2d");
  x.translate(c.width,0);
  x.scale(-1,1);

  const scale = Math.max(c.width/vw,c.height/vh);
  const w = vw*scale;
  const h = vh*scale;

  x.drawImage(camera,(c.width-w)/2,(c.height-h)/2,w,h);
  return c.toDataURL("image/jpeg",.97);
}

async function captureAll() {
  if (!stream || isCapturing) return;

  isCapturing = true;
  $("#captureAll").disabled = true;

  const first = retakeIndex===null ? 0 : retakeIndex;
  const last = retakeIndex===null ? photoCount : first+1;

  for (let i=first;i<last;i++) {
    if (!stream) break;

    $("#cameraStatus").textContent =
      `Foto ${i+1} dari ${photoCount}: siapkan pose terbaikmu ♡`;

    await countDown();

    if (!stream) break;

    photos[i] = captureFrame();
    renderQueue();
    await drawResult();

    if (i<last-1) await delay(750);
  }

  retakeIndex = null;
  isCapturing = false;

  $("#captureAll").disabled = !stream;
  $("#captureAll").textContent = "Take photos ♡";

  const ready = photos.length===photoCount && photos.every(Boolean);

  $("#cameraStatus").textContent = ready
    ? "Semua foto siap! Kamu bisa retake foto tertentu atau lanjut edit ♡"
    : "Foto berhasil diambil. Lanjutkan sesi untuk melengkapi foto.";

  $("#continueEdit").disabled = !ready;
}

$("#captureAll").addEventListener("click",captureAll);

function renderQueue() {
  const q = $("#photoQueue");
  q.innerHTML = "";

  photos.forEach((src,i)=>{
    const row = document.createElement("div");
    row.className = "queue-item";

    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = `Foto ${i+1}`;

      const title = document.createElement("strong");
      title.textContent = `Foto ${i+1}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Retake";

      btn.addEventListener("click",()=>{
        retakeIndex = i;
        $("#studio").scrollIntoView({behavior:"smooth"});

        if (!stream) {
          $("#cameraStatus").textContent =
            `Nyalakan kamera terlebih dahulu untuk mengulang Foto ${i+1}.`;
          return;
        }

        $("#cameraStatus").textContent =
          `Mode retake aktif: hanya Foto ${i+1} yang akan diulang.`;
        $("#captureAll").textContent = `Retake photo ${i+1} ↻`;
        $("#captureAll").disabled = false;
      });

      row.append(img,title,btn);
    } else {
      row.innerHTML =
        `<div class="empty-thumb">＋</div><strong>Foto ${i+1}</strong><button type="button" disabled>Belum ada</button>`;
    }

    q.appendChild(row);
  });

  $("#continueEdit").disabled = !photos.every(Boolean);
}

$("#continueEdit").addEventListener("click",()=>{
  $("#frames").scrollIntoView({behavior:"smooth"});
  drawResult();
});

function imageFrom(src) {
  return new Promise((resolve,reject)=>{
    const im = new Image();
    im.onload = ()=>resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}

function drawCover(context,img,x,y,w,h,filter="none") {
  context.save();

  context.beginPath();
  const radius = Math.min(24,w*.035,h*.08);
  context.roundRect(x,y,w,h,radius);
  context.clip();

  context.filter = filters[filter] || "none";

  const scale = Math.max(w/img.width,h/img.height);
  const dw = img.width*scale;
  const dh = img.height*scale;

  context.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
  context.restore();
}

function drawWatermark(context,width,height) {
  const x = width/2;
  const y = height-165;

  context.save();
  context.shadowColor = "rgba(70,35,55,.18)";
  context.shadowBlur = 18;

  context.fillStyle = "rgba(255,255,255,.92)";
  context.beginPath();
  context.roundRect(x-145,y-34,290,68,34);
  context.fill();

  context.shadowBlur = 0;
  context.fillStyle = "#75445d";
  context.font = "bold 30px Nunito, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("meyframe ♡",x,y);

  context.restore();
}

async function drawResult() {
  if (!photos.length || !photos.some(Boolean)) {
    canvas.style.display = "none";
    $("#resultEmpty").style.display = "block";
    return;
  }

  const frame = frames[activeFrame];
  let frameImg = frameImages[activeFrame].img;

  if (!frameImg.complete || !frameImg.naturalWidth) {
    try {
      frameImg = await imageFrom(frame.src);
    } catch(e) {
      console.warn("Frame gagal dimuat:",e);
      frameImg = null;
    }
  }

  const scale = 2;
  const fw = 720*scale;
  const fh = 1500*scale;

  canvas.width = fw;
  canvas.height = fh;

  ctx.clearRect(0,0,fw,fh);
  ctx.fillStyle = "#fff7fa";
  ctx.fillRect(0,0,fw,fh);

  for (let i=0;i<photoCount;i++) {
    if (!photos[i]) continue;

    try {
      const im = await imageFrom(photos[i]);
      const [x,y,w,h] = frame.slots[i];
      drawCover(ctx,im,x*scale,y*scale,w*scale,h*scale,activeFilter);
    } catch(e) {
      console.warn(e);
    }
  }

  if (frameImg) {
    ctx.save();
    ctx.drawImage(frameImg,0,0,fw,fh);

    if (activeTint) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.globalAlpha = .25;
      ctx.fillStyle = activeTint;
      ctx.fillRect(0,0,fw,fh);
    }

    ctx.restore();
  }

  drawWatermark(ctx,fw,fh);

  canvas.style.display = "block";
  $("#resultEmpty").style.display = "none";

  const ready = photos.length===photoCount && photos.every(Boolean);

  ["downloadStrip","downloadSingles","downloadGif","downloadVideo"]
    .forEach(id=>$("#"+id).disabled = !ready);
}

function downloadBlob(blob,name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}

$("#downloadStrip").addEventListener("click",()=>{
  canvas.toBlob(b=>b&&downloadBlob(b,"meyframe-photostrip.png"),"image/png");
});

$("#downloadSingles").addEventListener("click",()=>{
  photos.forEach((src,i)=>{
    const a = document.createElement("a");
    a.href = src;
    a.download = `meyframe-photo-${i+1}.jpg`;
    a.click();
  });
  $("#downloadNote").textContent =
    "Foto individual sedang diunduh satu per satu ♡";
});

$("#downloadGif").addEventListener("click",()=>{
  if (!window.gifshot) {
    $("#downloadNote").textContent =
      "GIF helper gagal dimuat. Periksa koneksi internet lalu coba lagi.";
    return;
  }

  const base = canvas.toDataURL("image/png");
  const images = Array.from({length:6},(_,i)=>base);

  $("#downloadNote").textContent = "Sedang membuat GIF...";

  gifshot.createGIF({
    images,
    gifWidth:canvas.width,
    gifHeight:canvas.height,
    interval:.45,
    numWorkers:2
  },obj=>{
    if (!obj.error) {
      fetch(obj.image)
        .then(r=>r.blob())
        .then(b=>downloadBlob(b,"meyframe-photostrip.gif"));

      $("#downloadNote").textContent = "GIF siap disimpan ♡";
    } else {
      $("#downloadNote").textContent = "GIF gagal dibuat. Coba unduh PNG.";
    }
  });
});

$("#downloadVideo").addEventListener("click",()=>{
  if (!canvas.captureStream || !window.MediaRecorder) {
    $("#downloadNote").textContent =
      "Browser ini belum mendukung perekaman video.";
    return;
  }

  const streamOut = canvas.captureStream(2);
  const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : "video/webm";

  const recorder = new MediaRecorder(streamOut,{mimeType:mime});
  const chunks = [];

  recorder.ondataavailable = e=>{
    if (e.data.size) chunks.push(e.data);
  };

  recorder.onstop = ()=>{
    downloadBlob(
      new Blob(chunks,{type:"video/webm"}),
      "meyframe-photostrip.webm"
    );
    streamOut.getTracks().forEach(t=>t.stop());
    $("#downloadNote").textContent = "Video siap disimpan ♡";
  };

  recorder.start();
  $("#downloadNote").textContent = "Sedang membuat video...";
  setTimeout(()=>recorder.stop(),3500);
});

addUpgradeStyles();
addTimerControl();
setupColorPalette();
setupFilters();

setLayout(3);
renderQueue();

window.addEventListener("beforeunload",()=>{
  if (stream) stream.getTracks().forEach(t=>t.stop());
});
