import * as THREE from 'three';

function makeNoiseCanvas(size, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  return canvas;
}

function toTiledTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createHDTextures() {
  /* 1. Lush Forest Grass Diffuse + Bump */
  const grassDiffCanvas = makeNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#427b3a';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const h = 4 + Math.random() * 7;
      const shade = Math.random();
      ctx.fillStyle =
        shade > 0.66 ? '#5aa34e' : shade > 0.33 ? '#3a6c33' : '#6ab457';
      ctx.fillRect(x, y, 2, h);
    }
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = 'rgba(220, 252, 231, 0.08)';
      ctx.beginPath();
      ctx.arc(Math.random() * s, Math.random() * s, 2 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const grassBumpCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#777777';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 3600; i++) {
      const v = 90 + Math.floor(Math.random() * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 4);
    }
  });

  /* 2. Dirt Gravel Road Texture */
  const roadCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#c8a274';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) {
      const shade = Math.random();
      ctx.fillStyle =
        shade > 0.7 ? '#dfc096' : shade > 0.35 ? '#b38b5d' : '#8c6943';
      const r = 1 + Math.random() * 3;
      ctx.fillRect(Math.random() * s, Math.random() * s, r, r);
    }
  });

  /* 3. Beach Sand Texture */
  const sandCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#edd093';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 6) {
      ctx.fillStyle = 'rgba(214, 177, 108, 0.25)';
      ctx.fillRect(0, y, s, 2);
    }
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,235,0.22)' : 'rgba(180,140,80,0.18)';
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
  });

  /* 4. Timber Planks (Pier & Cabin accents) */
  const woodCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#8b4c24';
    ctx.fillRect(0, 0, s, s);
    const plankH = 32;
    for (let y = 0; y < s; y += plankH) {
      ctx.fillStyle = y % 64 === 0 ? '#96542a' : '#7f441f';
      ctx.fillRect(0, y, s, plankH - 2);
      ctx.fillStyle = '#4e270f';
      ctx.fillRect(0, y + plankH - 2, s, 2);
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = 'rgba(60, 28, 10, 0.2)';
        ctx.fillRect(0, y + Math.random() * (plankH - 4), s, 1);
      }
    }
  });

  /* 5. Tree Bark Texture */
  const barkCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#5c361d';
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 4) {
      ctx.fillStyle = Math.random() > 0.45 ? '#442613' : '#734527';
      ctx.fillRect(x, 0, 2 + Math.random() * 2, s);
    }
  });

  /* 6. Ocean Water Wave Ripple Normal-like Bump Texture */
  const waterBumpCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const cx = Math.random() * s;
      const cy = Math.random() * s;
      const rx = 12 + Math.random() * 26;
      const ry = 4 + Math.random() * 9;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
      grad.addColorStop(0, 'rgba(255,255,255,0.32)');
      grad.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  /* 7. Town Paved Asphalt Road Texture (Dashed Center Line) */
  const asphaltCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.22)';
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 8, s);
    ctx.fillRect(s - 8, 0, 8, s);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(s / 2 - 4, 24, 8, s - 48);
  });

  /* 8. Multi-Story Town Building Facade Texture */
  const facadeCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, s, s);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = (row + col) % 3 === 0 ? '#fef08a' : '#38bdf8';
        ctx.fillRect(20 + col * 58, 18 + row * 60, 34, 40);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.strokeRect(20 + col * 58, 18 + row * 60, 34, 40);
      }
    }
  });

  return {
    grassMap: toTiledTexture(grassDiffCanvas, 48, 36, true),
    grassBump: toTiledTexture(grassBumpCanvas, 48, 36, false),
    roadMap: toTiledTexture(roadCanvas, 1, 1, true),
    sandMap: toTiledTexture(sandCanvas, 38, 3, true),
    woodMap: toTiledTexture(woodCanvas, 2, 6, true),
    barkMap: toTiledTexture(barkCanvas, 2, 2, true),
    waterBump: toTiledTexture(waterBumpCanvas, 22, 12, false),
    asphaltMap: toTiledTexture(asphaltCanvas, 1, 14, true),
    facadeMap: toTiledTexture(facadeCanvas, 1, 2, true),
  };
}
