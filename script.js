// ---------- FAKE ROASTS (Step 1) ----------
// In Step 2 we replace getRoast() with a real AI call.

const FAKE_ROASTS = [
  "{order}? You order coffee like you reply to texts: with minimum effort and maximum sighing.",
  "The barista heard '{order}' and quietly updated their opinion of you. Downward.",
  "{order}. Bold of you to have this much confidence with this little flair.",
  "You said '{order}' like it was a personality. It is not. It is a beverage.",
];

const FAKE_TITLES = [
  "The Low-Maintenance Mystery",
  "Burnt Out but Aesthetic",
  "The Overthinker",
  "Caffeinated Disaster",
  "Main Character Energy",
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

async function getRoast(order) {
  let res;
  try {
    res = await fetch("/api/roast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order }),
    });
  } catch (e) {
    throw new Error("Could not reach the roast kitchen. Check your connection.");
  }
  let data = {};
  try { data = await res.json(); } catch (e) { /* ignore */ }
  if (!res.ok) throw new Error(data.error || "The beans spilled. Try again.");
  return data;
}

// ---------- PAGE LOGIC ----------
const orderInput = document.getElementById("order");
const roastBtn = document.getElementById("roast-btn");
const againBtn = document.getElementById("again-btn");
const errorEl = document.getElementById("error");
const resultEl = document.getElementById("result");
const chips = document.getElementById("chips");

chips.addEventListener("click", (e) => {
  if (e.target.classList.contains("chip")) {
    orderInput.value = e.target.textContent;
    orderInput.focus();
  }
});

orderInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") doRoast();
});

roastBtn.addEventListener("click", doRoast);
againBtn.addEventListener("click", doRoast);

async function doRoast() {
  const order = orderInput.value.trim();

  if (!order) {
    errorEl.textContent = "Type an order first. We cannot roast thin air.";
    orderInput.focus();
    return;
  }
  errorEl.textContent = "";

  roastBtn.disabled = true;
  roastBtn.textContent = "ROASTING...";

  try {
    const { title, roast } = await getRoast(order);
        lastResult = { order, title, roast };

    document.getElementById("result-order").textContent = order.toUpperCase();
    document.getElementById("result-title").textContent = title;
    document.getElementById("result-roast").textContent = roast;

    resultEl.classList.add("hidden");
    void resultEl.offsetWidth;
    resultEl.classList.remove("hidden");
    resultEl.scrollIntoView({ behavior: "smooth", block: "center" });
        celebrate();
  } catch (err) {
    console.error(err);
        errorEl.textContent = err.message || "The beans spilled. Try again.";
  } finally {
    roastBtn.disabled = false;
    roastBtn.textContent = "ROAST ME";
  }
}
// ---------- ROAST CELEBRATION ----------
let audioCtx;

function playRoastSound() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtx;
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime;

    // 1. sizzle (fading noise)
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3000;
    const ng = ctx.createGain();
    ng.gain.value = 0.25;
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(t);

    // 2. stamp thump (matches the stamp slam)
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.frequency.setValueAtTime(180, t + 0.6);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.85);
    og.gain.setValueAtTime(0.7, t + 0.6);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(t + 0.6);
    osc.stop(t + 0.95);

    // 3. bright ding on top
    const ding = ctx.createOscillator();
    const dg = ctx.createGain();
    ding.type = "triangle";
    ding.frequency.value = 1320;
    dg.gain.setValueAtTime(0.2, t + 0.65);
    dg.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    ding.connect(dg);
    dg.connect(ctx.destination);
    ding.start(t + 0.65);
    ding.stop(t + 1.25);
  } catch (e) {
    console.error(e);
  }
}

function burstConfetti() {
  const colors = ["#e8452c", "#f2b632", "#ff4f9a", "#14a39a", "#3b2216"];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement("span");
    p.className = "confetti";
    p.style.background = colors[i % colors.length];
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 220;
    p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    p.style.setProperty("--dy", Math.sin(angle) * dist - 80 + "px");
    p.style.setProperty("--rot", Math.random() * 720 + "deg");
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1400);
  }
}

function celebrate() {
  playRoastSound();
  setTimeout(() => {
    document.body.classList.add("shake");
    burstConfetti();
    setTimeout(() => document.body.classList.remove("shake"), 450);
  }, 650);
}

// ---------- SHARE CARD (Step 4) ----------
const SITE_URL = "https://your-site-here.vercel.app"; // change this after Step 5

let lastResult = null;
const cardCanvas = document.createElement("canvas");
cardCanvas.width = 1080;
cardCanvas.height = 1350;

const shareBtn = document.getElementById("share-btn");
const modal = document.getElementById("share-modal");
const preview = document.getElementById("card-preview");
const hint = document.getElementById("share-hint");

function getLines(ctx, text, maxW) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function drawCard({ order, title, roast }) {
  await document.fonts.load('90px "Shrikhand"');
  await document.fonts.load('700 38px "Space Mono"');

  const c = cardCanvas.getContext("2d");
  const W = 1080, H = 1350;
  const brown = "#3b2216", cream = "#f4e8cf", tomato = "#e8452c";
  const mustard = "#f2b632", pink = "#ff4f9a", teal = "#14a39a";

  // paper and halftone dots
  c.fillStyle = cream;
  c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(232,69,44,0.18)";
  for (let y = 18; y < H; y += 36) {
    for (let x = 18; x < W; x += 36) {
      c.beginPath();
      c.arc(x, y, 3, 0, Math.PI * 2);
      c.fill();
    }
  }

  // double frame
  c.lineWidth = 14;
  c.strokeStyle = brown;
  c.strokeRect(40, 40, W - 80, H - 80);
  c.lineWidth = 6;
  c.strokeStyle = pink;
  c.strokeRect(62, 62, W - 124, H - 124);

  c.textAlign = "center";
  c.textBaseline = "alphabetic";

  // ribbon
  c.save();
  c.translate(W / 2, 150);
  c.rotate(-0.05);
  c.fillStyle = brown;
  c.fillRect(-282, -32, 580, 80);
  c.fillStyle = teal;
  c.fillRect(-290, -40, 580, 80);
  c.strokeStyle = brown;
  c.lineWidth = 6;
  c.strokeRect(-290, -40, 580, 80);
  c.fillStyle = cream;
  c.font = '700 30px "Space Mono"';
  c.fillText("EST. 2026 • FRESHLY ROASTED", 0, 11);
  c.restore();

  // steaming cup
  c.strokeStyle = pink;
  c.lineWidth = 8;
  c.lineCap = "round";
  [500, 540, 580].forEach((x) => {
    c.beginPath();
    c.moveTo(x, 255);
    c.bezierCurveTo(x - 18, 240, x + 18, 225, x, 205);
    c.stroke();
  });
  c.strokeStyle = brown;
  c.lineWidth = 8;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(470, 270);
  c.lineTo(610, 270);
  c.lineTo(610, 330);
  c.quadraticCurveTo(610, 385, 540, 385);
  c.quadraticCurveTo(470, 385, 470, 330);
  c.closePath();
  c.fillStyle = mustard;
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(612, 315, 28, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  c.beginPath();
  c.arc(540, 325, 20, 0, Math.PI * 2);
  c.fillStyle = tomato;
  c.fill();
  c.lineWidth = 6;
  c.stroke();

  // order tag
  c.font = '700 30px "Space Mono"';
  const tag = order.toUpperCase().slice(0, 40);
  const tagW = c.measureText(tag).width + 60;
  c.fillStyle = brown;
  c.fillRect(W / 2 - tagW / 2, 425, tagW, 56);
  c.fillStyle = cream;
  c.fillText(tag, W / 2, 464);

  // title with stacked colour shadow
  c.font = '90px "Shrikhand"';
  const titleLines = getLines(c, title, 880);
  const shadows = [[9, 9, brown], [6, 6, pink], [3, 3, mustard], [0, 0, tomato]];
  titleLines.forEach((line, i) => {
    shadows.forEach(([dx, dy, col]) => {
      c.fillStyle = col;
      c.fillText(line, W / 2 + dx, 590 + i * 100 + dy);
    });
  });
  const titleEnd = 590 + (titleLines.length - 1) * 100;

  // roast box
  c.font = '700 38px "Space Mono"';
  const roastLines = getLines(c, roast, 790);
  const boxX = 110, boxW = W - 220, lineH = 56;
  const boxY = titleEnd + 70;
  const boxH = roastLines.length * lineH + 80;
  c.fillStyle = pink;
  c.fillRect(boxX + 12, boxY + 12, boxW, boxH);
  c.fillStyle = mustard;
  c.fillRect(boxX, boxY, boxW, boxH);
  c.strokeStyle = brown;
  c.lineWidth = 8;
  c.strokeRect(boxX, boxY, boxW, boxH);
  c.fillStyle = brown;
  roastLines.forEach((line, i) => {
    c.fillText(line, W / 2, boxY + 70 + i * lineH);
  });

  // stamp
  c.save();
  c.translate(W - 235, boxY - 5);
  c.rotate(0.2);
  c.font = '44px "Shrikhand"';
  const sw = c.measureText("ROASTED").width + 50;
  c.fillStyle = cream;
  c.fillRect(-sw / 2, -50, sw, 84);
  c.strokeStyle = tomato;
  c.lineWidth = 8;
  c.strokeRect(-sw / 2, -50, sw, 84);
  c.fillStyle = tomato;
  c.fillText("ROASTED", 0, 18);
  c.restore();

  // footer
  c.fillStyle = brown;
  c.font = '700 28px "Space Mono"';
  c.fillText("ROAST MY COFFEE  |  " + SITE_URL.replace(/^https?:\/\//, ""), W / 2, H - 100);
}

async function drawCard({ order, title, roast }) {
  await document.fonts.load('90px "Shrikhand"');
  await document.fonts.load('700 40px "Space Mono"');

  const c = cardCanvas.getContext("2d");
  const W = 1080, H = 1350;
  const brown = "#3b2216", cream = "#f4e8cf", tomato = "#e8452c";
  const mustard = "#f2b632", pink = "#ff4f9a", teal = "#14a39a";

  // measure first, so the content can be centred vertically
  c.font = '90px "Shrikhand"';
  const titleLines = getLines(c, title, 880);
  c.font = '700 40px "Space Mono"';
  const roastLines = getLines(c, roast, 780);
  const lineH = 60;
  const boxX = 110, boxW = W - 220;
  const titleEnd = 590 + (titleLines.length - 1) * 100;
  const boxY = titleEnd + 70;
  const boxH = roastLines.length * lineH + 90;
  const contentBottom = boxY + boxH + 50;
  const offset = Math.max(0, Math.round((1190 - contentBottom) / 2));

  // paper and halftone dots
  c.fillStyle = cream;
  c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(232,69,44,0.18)";
  for (let y = 18; y < H; y += 36) {
    for (let x = 18; x < W; x += 36) {
      c.beginPath();
      c.arc(x, y, 3, 0, Math.PI * 2);
      c.fill();
    }
  }

  // double frame
  c.lineWidth = 14;
  c.strokeStyle = brown;
  c.strokeRect(40, 40, W - 80, H - 80);
  c.lineWidth = 6;
  c.strokeStyle = pink;
  c.strokeRect(62, 62, W - 124, H - 124);

  c.textAlign = "center";
  c.textBaseline = "alphabetic";

  // everything below is shifted down so the card feels balanced
  c.save();
  c.translate(0, offset);

  // ribbon
  c.save();
  c.translate(W / 2, 150);
  c.rotate(-0.05);
  c.fillStyle = brown;
  c.fillRect(-282, -32, 580, 80);
  c.fillStyle = teal;
  c.fillRect(-290, -40, 580, 80);
  c.strokeStyle = brown;
  c.lineWidth = 6;
  c.strokeRect(-290, -40, 580, 80);
  c.fillStyle = cream;
  c.font = '700 30px "Space Mono"';
  c.fillText("EST. 2026 • FRESHLY ROASTED", 0, 11);
  c.restore();

  // steaming cup
  c.strokeStyle = pink;
  c.lineWidth = 8;
  c.lineCap = "round";
  [500, 540, 580].forEach((x) => {
    c.beginPath();
    c.moveTo(x, 255);
    c.bezierCurveTo(x - 18, 240, x + 18, 225, x, 205);
    c.stroke();
  });
  c.strokeStyle = brown;
  c.lineWidth = 8;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(470, 270);
  c.lineTo(610, 270);
  c.lineTo(610, 330);
  c.quadraticCurveTo(610, 385, 540, 385);
  c.quadraticCurveTo(470, 385, 470, 330);
  c.closePath();
  c.fillStyle = mustard;
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(612, 315, 28, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  c.beginPath();
  c.arc(540, 325, 20, 0, Math.PI * 2);
  c.fillStyle = tomato;
  c.fill();
  c.lineWidth = 6;
  c.stroke();

  // order tag
  c.font = '700 30px "Space Mono"';
  const tag = order.toUpperCase().slice(0, 40);
  const tagW = c.measureText(tag).width + 60;
  c.fillStyle = brown;
  c.fillRect(W / 2 - tagW / 2, 425, tagW, 56);
  c.fillStyle = cream;
  c.fillText(tag, W / 2, 464);

  // title with stacked colour shadow
  c.font = '90px "Shrikhand"';
  const shadows = [[9, 9, brown], [6, 6, pink], [3, 3, mustard], [0, 0, tomato]];
  titleLines.forEach((line, i) => {
    shadows.forEach(([dx, dy, col]) => {
      c.fillStyle = col;
      c.fillText(line, W / 2 + dx, 590 + i * 100 + dy);
    });
  });

  // roast box
  c.fillStyle = pink;
  c.fillRect(boxX + 12, boxY + 12, boxW, boxH);
  c.fillStyle = mustard;
  c.fillRect(boxX, boxY, boxW, boxH);
  c.strokeStyle = brown;
  c.lineWidth = 8;
  c.strokeRect(boxX, boxY, boxW, boxH);
  c.fillStyle = brown;
  c.font = '700 40px "Space Mono"';
  roastLines.forEach((line, i) => {
    c.fillText(line, W / 2, boxY + 75 + i * lineH);
  });

  // stamp on the bottom corner of the roast box
  c.save();
  c.translate(boxX + boxW - 130, boxY + boxH + 10);
  c.rotate(0.2);
  c.font = '44px "Shrikhand"';
  const sw = c.measureText("ROASTED").width + 50;
  c.fillStyle = cream;
  c.fillRect(-sw / 2, -50, sw, 84);
  c.strokeStyle = tomato;
  c.lineWidth = 8;
  c.strokeRect(-sw / 2, -50, sw, 84);
  c.fillStyle = tomato;
  c.fillText("ROASTED", 0, 18);
  c.restore();

  c.restore(); // end of centred content

  // footer
  c.fillStyle = brown;
  c.font = '700 28px "Space Mono"';
  c.fillText("ROAST MY COFFEE  |  " + SITE_URL.replace(/^https?:\/\//, ""), W / 2, H - 100);
}

function shareText() {
  const t = lastResult ? lastResult.title : "";
  return 'I just got roasted as "' + t + '". Think you can handle it? ' + SITE_URL;
}

function cardBlob() {
  return new Promise((resolve) => cardCanvas.toBlob(resolve, "image/png"));
}

function closeModal() {
  modal.classList.add("hidden");
  hint.textContent = "";
}

async function saveImage() {
  const blob = await cardBlob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "my-coffee-roast.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

shareBtn.addEventListener("click", async () => {
  if (!lastResult) return;
  await drawCard(lastResult);
  preview.src = cardCanvas.toDataURL("image/png");
  modal.classList.remove("hidden");
});

document.getElementById("close-modal").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

document.getElementById("save-img").addEventListener("click", async () => {
  await saveImage();
  hint.textContent = "Saved. Check your downloads.";
});

document.getElementById("wa-share").addEventListener("click", () => {
  window.open("https://wa.me/?text=" + encodeURIComponent(shareText()), "_blank");
  hint.textContent = "Tip: save the image first, then attach it in WhatsApp.";
});

document.getElementById("x-share").addEventListener("click", () => {
  window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(shareText()), "_blank");
  hint.textContent = "Tip: save the image first, then attach it to your post.";
});

document.getElementById("ig-share").addEventListener("click", async () => {
  const blob = await cardBlob();
  const file = new File([blob], "my-coffee-roast.png", { type: "image/png" });
  const data = { files: [file] };
  if (navigator.canShare && navigator.canShare(data)) {
    try {
      await navigator.share(data);
    } catch (err) {
      /* person closed the sheet, nothing to do */
    }
  } else {
    await saveImage();
    hint.textContent = "Card saved. Open Instagram and add it to your story or post.";
  }
});  
