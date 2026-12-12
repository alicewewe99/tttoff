let cachedIconUrl: string | null = null;

// Deterministic PRNG so paper texture stays identical across renders
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates the 512x512 "Folk Pattern Gouache Tale" chipmunk holding a star fairy wand PNG.
 */
export function generateFolkChipmunkIcon(): string {
  if (cachedIconUrl) return cachedIconUrl;

  const canvas = document.createElement('canvas');
  const size = 512;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '/pwa-512x512.png';

  const rand = mulberry32(20261212);

  // 1. Warm cream gouache paper background
  ctx.fillStyle = '#f6ebd9';
  ctx.fillRect(0, 0, size, size);

  // Subtle paper fibers and gouache grain
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = rand() * 1.8;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(185, 110, 65, 0.07)' : 'rgba(255, 252, 245, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Folk decorative borders in warm red and ochre
  ctx.strokeStyle = '#c84b31';
  ctx.lineWidth = 18;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  ctx.strokeStyle = '#d98a2b';
  ctx.lineWidth = 6;
  ctx.setLineDash([14, 10]);
  ctx.strokeRect(36, 36, size - 72, size - 72);
  ctx.setLineDash([]);

  const drawFolkFlower = (
    cx: number,
    cy: number,
    radius: number,
    petalColor: string,
    centerColor: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = petalColor;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.65, radius * 0.38, radius * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(120, 45, 25, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawFolkLeaf = (
    cx: number,
    cy: number,
    angle: number,
    len: number,
    color: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -len * 0.35, len, 0);
    ctx.quadraticCurveTo(len * 0.5, len * 0.35, 0, 0);
    ctx.fill();
    ctx.restore();
  };

  // Corner floral ornaments
  drawFolkLeaf(85, 110, -0.4, 48, '#5b7a53');
  drawFolkLeaf(110, 85, 1.1, 48, '#5b7a53');
  drawFolkFlower(88, 88, 34, '#c84b31', '#e8a838');

  drawFolkLeaf(size - 85, 110, Math.PI + 0.4, 48, '#5b7a53');
  drawFolkLeaf(size - 110, 85, Math.PI - 1.1, 48, '#5b7a53');
  drawFolkFlower(size - 88, 88, 34, '#d98a2b', '#c84b31');

  drawFolkLeaf(85, size - 110, 0.4, 48, '#5b7a53');
  drawFolkFlower(88, size - 88, 34, '#d98a2b', '#c84b31');

  drawFolkLeaf(size - 85, size - 110, Math.PI - 0.4, 48, '#5b7a53');
  drawFolkFlower(size - 88, size - 88, 34, '#c84b31', '#e8a838');

  // Accent berries
  const berries = [
    { x: 155, y: 78, c: '#c84b31' },
    { x: 357, y: 78, c: '#d98a2b' },
    { x: 75, y: 240, c: '#d98a2b' },
    { x: 437, y: 250, c: '#c84b31' },
    { x: 150, y: 435, c: '#c84b31' },
    { x: 365, y: 435, c: '#d98a2b' },
  ];
  berries.forEach((b) => {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Chipmunk tail
  ctx.save();
  ctx.fillStyle = '#b8532a';
  ctx.beginPath();
  ctx.moveTo(210, 360);
  ctx.bezierCurveTo(100, 350, 90, 210, 175, 195);
  ctx.bezierCurveTo(220, 188, 235, 250, 215, 315);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f5e2c4';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(142, 295);
  ctx.quadraticCurveTo(148, 245, 182, 222);
  ctx.stroke();

  ctx.strokeStyle = '#6b2e18';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(160, 310);
  ctx.quadraticCurveTo(165, 265, 195, 242);
  ctx.stroke();
  ctx.restore();

  // Body & belly embroidery
  ctx.fillStyle = '#cf6a36';
  ctx.beginPath();
  ctx.ellipse(255, 335, 68, 82, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f7e6cb';
  ctx.beginPath();
  ctx.ellipse(262, 345, 42, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  drawFolkFlower(262, 348, 16, '#c84b31', '#e8a838');

  // Round ears
  ctx.fillStyle = '#b8532a';
  ctx.beginPath();
  ctx.arc(205, 165, 26, 0, Math.PI * 2);
  ctx.arc(305, 165, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#eab68a';
  ctx.beginPath();
  ctx.arc(205, 167, 14, 0, Math.PI * 2);
  ctx.arc(305, 167, 14, 0, Math.PI * 2);
  ctx.fill();

  // Head & cheeks
  ctx.fillStyle = '#d67038';
  ctx.beginPath();
  ctx.arc(255, 225, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(215, 245, 38, 0, Math.PI * 2);
  ctx.arc(295, 245, 38, 0, Math.PI * 2);
  ctx.fill();

  // Forehead stripes
  ctx.strokeStyle = '#5e2714';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(255, 160);
  ctx.lineTo(255, 184);
  ctx.moveTo(237, 164);
  ctx.lineTo(241, 185);
  ctx.moveTo(273, 164);
  ctx.lineTo(269, 185);
  ctx.stroke();

  // Rosy blush
  ctx.fillStyle = 'rgba(205, 68, 48, 0.55)';
  ctx.beginPath();
  ctx.ellipse(208, 246, 17, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(302, 246, 17, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & highlights
  ctx.fillStyle = '#36180d';
  ctx.beginPath();
  ctx.arc(230, 222, 11, 0, Math.PI * 2);
  ctx.arc(280, 222, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(227, 218, 4, 0, Math.PI * 2);
  ctx.arc(277, 218, 4, 0, Math.PI * 2);
  ctx.fill();

  // Nose & smile
  ctx.fillStyle = '#a83224';
  ctx.beginPath();
  ctx.ellipse(255, 238, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#4a1e10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(247, 245, 8, 0.1 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(263, 245, 8, 0.15 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // 4. Glowing fairy wand
  ctx.strokeStyle = '#7a3b1e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(295, 315);
  ctx.lineTo(395, 190);
  ctx.stroke();

  ctx.fillStyle = '#d67038';
  ctx.beginPath();
  ctx.arc(308, 302, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(225, 312, 15, 0, Math.PI * 2);
  ctx.fill();

  const drawStar = (
    cx: number,
    cy: number,
    spikes: number,
    outerRadius: number,
    innerRadius: number,
    fill: string,
    stroke: string | null
  ) => {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
  };

  ctx.fillStyle = 'rgba(235, 175, 55, 0.28)';
  ctx.beginPath();
  ctx.arc(398, 185, 52, 0, Math.PI * 2);
  ctx.fill();

  drawStar(398, 185, 5, 36, 16, '#f2b632', '#c84b31');
  drawStar(352, 145, 4, 12, 4, '#c84b31', null);
  drawStar(435, 228, 4, 13, 4, '#e09326', null);
  drawStar(438, 142, 4, 10, 3, '#c84b31', null);

  // Feet
  ctx.fillStyle = '#b8532a';
  ctx.beginPath();
  ctx.ellipse(225, 412, 22, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(285, 412, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  cachedIconUrl = canvas.toDataURL('image/png');
  return cachedIconUrl;
}
