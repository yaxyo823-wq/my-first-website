const COLORS = ['#F2A65A', '#6FD6C4', '#C58AE8', '#F2D95C', '#8E9AF2', '#E8637A', '#5CB8F2', '#8ADE9B'];

const setupEl = document.getElementById('setup');
const wheelScreenEl = document.getElementById('wheelScreen');
const winnerScreenEl = document.getElementById('winnerScreen');
const itemsInput = document.getElementById('itemsInput');
const startBtn = document.getElementById('startBtn');
const wheelSvg = document.getElementById('wheel');
const statusEl = document.getElementById('status');
const toastEl = document.getElementById('toast');
const winnerNameEl = document.getElementById('winnerName');
const resetBtn = document.getElementById('resetBtn');
const spinBtn = document.getElementById('spinBtn');

let items = [];
let currentRotation = 0;
const RADIUS = 150;
const CENTER = 150;

function polarToCartesian(angleDeg, r) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return { x: CENTER + r * Math.cos(rad), y: CENTER + r * Math.sin(rad) };
}

function buildWheel(list) {
  const n = list.length;
  const slice = 360 / n;
  let svg = `<defs>
    <radialGradient id="hubGrad" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#3A2C5C"/>
      <stop offset="100%" stop-color="#140C24"/>
    </radialGradient>
    <radialGradient id="sheen" cx="30%" cy="20%" r="80%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>
      <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
  list.forEach((label, i) => {
    const start = i * slice;
    const end = start + slice;
    const p1 = polarToCartesian(start, RADIUS);
    const p2 = polarToCartesian(end, RADIUS);
    const largeArc = slice > 180 ? 1 : 0;
    const color = COLORS[i % COLORS.length];
    svg += `<path d="M${CENTER},${CENTER} L${p1.x.toFixed(2)},${p1.y.toFixed(2)} A${RADIUS},${RADIUS} 0 ${largeArc},1 ${p2.x.toFixed(2)},${p2.y.toFixed(2)} Z" fill="${color}" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>`;

    const mid = start + slice / 2;
    const textPos = polarToCartesian(mid, RADIUS * 0.64);
    const rot = mid;
    const short = label.length > 14 ? label.slice(0, 13) + '…' : label;
    svg += `<text x="${textPos.x.toFixed(2)}" y="${textPos.y.toFixed(2)}" transform="rotate(${rot.toFixed(2)} ${textPos.x.toFixed(2)} ${textPos.y.toFixed(2)})" text-anchor="middle" dominant-baseline="middle" font-size="${n > 10 ? 10 : 13}" font-family="Work Sans, sans-serif" font-weight="600" fill="#1B1230">${escapeXml(short)}</text>`;
  });
  svg += `<circle cx="${CENTER}" cy="${CENTER}" r="${RADIUS}" fill="url(#sheen)"/>`;
  svg += `<circle cx="${CENTER}" cy="${CENTER}" r="20" fill="url(#hubGrad)" stroke="rgba(255,255,255,0.4)" stroke-width="1.5"/>`;
  svg += `<circle cx="${CENTER}" cy="${CENTER}" r="5" fill="rgba(255,255,255,0.55)"/>`;
  wheelSvg.innerHTML = svg;
}

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function startGame() {
  const raw = itemsInput.value.split('\n').map(s => s.trim()).filter(Boolean);
  if (raw.length < 2) {
    alert("Kamida 2 ta variant kiriting.");
    return;
  }
  items = raw;
  currentRotation = 0;
  wheelSvg.style.transition = 'none';
  wheelSvg.style.transform = 'rotate(0deg)';
  setupEl.style.display = 'none';
  winnerScreenEl.style.display = 'none';
  wheelScreenEl.style.display = 'block';
  toastEl.classList.remove('show');
  buildWheel(items);
  updateStatus();
  spinBtn.disabled = false;
  spinBtn.textContent = "Aylantirish";
}

function updateStatus() {
  statusEl.textContent = items.length + " ta variant qoldi";
}

function spinRound() {
  if (items.length <= 1) {
    finishGame();
    return;
  }
  spinBtn.disabled = true;
  const n = items.length;
  const slice = 360 / n;
  const eliminateIndex = Math.floor(Math.random() * n);
  const centerAngle = eliminateIndex * slice + slice / 2;
  const targetMod = (360 - centerAngle) % 360;

  const base = Math.ceil((currentRotation + 1) / 360) * 360;
  const extraSpins = 4;
  const finalRotation = base + extraSpins * 360 + targetMod;

  wheelSvg.style.transition = 'transform 3s cubic-bezier(0.15, 0.65, 0.15, 1)';
  wheelSvg.style.transform = `rotate(${finalRotation}deg)`;
  currentRotation = finalRotation;

  const onEnd = () => {
    wheelSvg.removeEventListener('transitionend', onEnd);
    const eliminated = items[eliminateIndex];
    toastEl.textContent = "❌ " + eliminated + " chiqib ketdi";
    toastEl.classList.add('show');
    items.splice(eliminateIndex, 1);

    setTimeout(() => {
      toastEl.classList.remove('show');
      if (items.length > 1) {
        buildWheel(items);
        updateStatus();
        spinBtn.disabled = false;
      } else {
        updateStatus();
        spinBtn.disabled = true;
        setTimeout(finishGame, 700);
      }
    }, 1000);
  };
  wheelSvg.addEventListener('transitionend', onEnd);
}

function finishGame() {
  wheelScreenEl.style.display = 'none';
  winnerNameEl.textContent = items[0];
  winnerScreenEl.style.display = 'block';
}

function resetGame() {
  winnerScreenEl.style.display = 'none';
  setupEl.style.display = 'block';
}

startBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGame);
spinBtn.addEventListener('click', spinRound);
