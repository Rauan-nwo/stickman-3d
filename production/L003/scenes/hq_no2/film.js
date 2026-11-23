// hq_no2/film.js — L003 #97 (гл. 3, «No chief operating officer. No number two.»): ночной коридор штаба Nvidia — сцена L001
// hq_corridor (плита GPT, 5 слоёв глубины, параллакс; ассеты — production/L001/scenes/hq_corridor/assets, слои и шейдер — как там),
// без гашения ламп по очереди и без склейки на кабинет. Событие шотлиста: проезд мимо дверей; на «officer» табличка «COO» на
// пилястре справа срывается и падает на пол, лампа в кабинете за ней гаснет (кабинет пуст); на «two» закрытая дверь «No. 2» в торце
// открывается внутрь — за ней тёмный пустой кабинет. Камера: «проезд → стоп → рывок» на «officer», второй рывок на «two».
// Время — из L003 animatic/timing.json + words.json по ключу плана (../timing.js).
//   --set dur=<с>  длина клипа (фильм передаёт длину плана)
import { THREE, V, clamp, E } from 'engine';
import { glow, noirLook, setRes, tex } from 'engine/sets/noirInteriors.js';
import plateLit from '../../../L001/scenes/hq_corridor/assets/plate_lit.jpg';
import plateOff from '../../../L001/scenes/hq_corridor/assets/plate_off.jpg';
import META from '../../../L001/scenes/hq_corridor/assets/layers_meta.json';
import { clipTimes } from '../timing.js';

const PI = Math.PI, FOV = 40, OS = 1.05;
const TAN = Math.tan(FOV / 2 * Math.PI / 180);
const DEPTH = hw => 1000 / hw;
const ZEND = .6;                                       // проезд вперёд (м): табличка на пилястре (слой 1) остаётся в кадре после рывков
const LAMP_COO = 3;                                    // лампа кабинета справа за пилястрой с табличкой (META.lamps)
const sstep = (t, a, d) => { const k = clamp((t - a) / d); return k * k * (3 - 2 * k); };
const fovZoom = (fov, z) => 2 * Math.atan(Math.tan(fov * PI / 360) / z) * 180 / PI;

function loadTex(url) {
  const t = new THREE.Texture(); const img = new Image(); img.style.display = 'none'; document.body.appendChild(img);
  img.onload = () => { t.image = img; t.needsUpdate = true; }; img.src = url;
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return t;
}

export default {
  fps: 30, size: [1920, 1080],
  options: { dur: '' },
  setup(stage, o) {
    const T = clipTimes('3|No chief operating officer');
    const DUR = o.dur ? +o.dur : T.dur, tO = T.ev[0] ?? T.word('officer'), tTwo = T.ev[1] ?? T.word('two');
    setRes(stage.W, stage.H);
    stage.renderer.toneMapping = THREE.NoToneMapping;
    stage.setVignette({ alpha: .35, color: '6,8,16', inner: .5, outer: 1.08, cy: .5 });
    const G = new THREE.Group(); stage.add(G);
    const tLit = loadTex(plateLit), tOff = loadTex(plateOff);
    const { W, H } = META, AR = W / H;

    // ---------- слои (как L001 hq_corridor) ----------
    const uL = { value: META.lamps.map(l => new THREE.Vector4(l.u, l.v, l.r, 0)) };
    const layers = META.layers.map((L, i) => {
      const D = DEPTH(L.hw), h = 2 * D * TAN * OS, w = h * AR;
      const mat = new THREE.MeshBasicMaterial({ map: tLit, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false });
      const hole = L.hole || [0, 0, 0, 0], outer = i > 0 ? META.layers[i - 1].hole : null;
      const U = { tOff: { value: tOff }, uHole: { value: new THREE.Vector4(...hole) }, uHasHole: { value: L.hole ? 1 : 0 }, uSize: { value: new THREE.Vector2(W, H) }, uFeather: { value: 2.5 }, uL,
        uOuter: { value: new THREE.Vector4(...(outer || [0, 0, 0, 0])) }, uHasOuter: { value: outer ? 1 : 0 }, uVP: { value: new THREE.Vector2(...META.vp) } };
      mat.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform sampler2D tOff; uniform vec4 uHole, uOuter; uniform vec2 uSize, uVP; uniform float uFeather, uHasHole, uHasOuter; uniform vec4 uL[' + META.lamps.length + '];')
          .replace('#include <map_fragment>', `
            vec2 px0 = vec2(vMapUv.x * uSize.x, (1. - vMapUv.y) * uSize.y), pq = px0;
            if (uHasOuter > .5) { vec2 d = px0 - uVP; float s = 1.;
              if (d.x < -.01) s = min(s, (uOuter.x + 2. - uVP.x) / d.x); if (d.x > .01) s = min(s, (uOuter.z - 2. - uVP.x) / d.x);
              if (d.y < -.01) s = min(s, (uOuter.y + 2. - uVP.y) / d.y); if (d.y > .01) s = min(s, (uOuter.w - 2. - uVP.y) / d.y);
              pq = uVP + d * max(s, 0.); }
            vec2 uv2 = vec2(pq.x / uSize.x, 1. - pq.y / uSize.y);
            float sm = (pq == px0) ? 0. : 2.2;
            vec4 cLit = texture2D(map, uv2, sm), cOff = texture2D(tOff, uv2, sm);
            float wOff = 0.;
            for (int i = 0; i < ${META.lamps.length}; i++) { vec4 L = uL[i]; float d = length((uv2 - L.xy) * vec2(uSize.x / uSize.y, 1.)) / L.z;
              wOff = max(wOff, L.w * (1. - smoothstep(.9, 1.04, d))); }
            diffuseColor.rgb *= mix(cLit.rgb, cOff.rgb, wOff);
            if (uHasHole > .5) { vec2 px = px0;
              float inside = min(min(px.x - uHole.x, uHole.z - px.x), min(px.y - uHole.y, uHole.w - px.y));
              diffuseColor.a *= smoothstep(-uFeather, uFeather, -inside); }`);
      };
      mat.customProgramCacheKey = () => 'hqLayer';
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(0, 0, -D); m.renderOrder = -i; G.add(m);
      return { m, D, w, h };
    });
    const lampGlow = META.lamps.map(l => {
      const ly = layers[l.layer], p = V((l.u - .5) * ly.w, (l.v - .5) * ly.h, -ly.D + .002), size = l.r * ly.h * .55;
      const g = glow(G, p, { size, color: 0xffb35c, opacity: 0 }); g.renderOrder = 5; g.material.depthTest = false;
      return g;
    });
    // точка плиты (px) на плоскости слоя i -> мир; метров на пиксель плиты на слое i
    const at = (i, px, py, dz = 0) => { const L = layers[i]; return V((px / W - .5) * L.w, (.5 - py / H) * L.h, -L.D + dz); };
    const pxs = i => layers[i].h / H;

    // ---------- табличка COO на пилястре справа (слой 1, между первым и вторым кабинетами) ----------
    const cooT = tex(256, 128, (x, w, h) => { x.fillStyle = '#c9a25a'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 12); x.fill();
      x.lineWidth = 7; x.strokeStyle = '#2a1a10'; x.stroke(); x.fillStyle = '#e8cf8e'; x.fillRect(14, 14, w - 28, 8);
      x.fillStyle = '#1d140e'; x.font = 'bold 66px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('COO', w / 2, h / 2 + 6);
      x.fillStyle = '#5a4128'; for (const sx of [22, w - 22]) { x.beginPath(); x.arc(sx, h / 2, 5, 0, 7); x.fill(); } });
    const k1 = pxs(1), PW = 64 * k1, PH = 32 * k1, P0 = at(1, 1233, 455, .004);
    const plq = new THREE.Group(); G.add(plq);
    const plqM = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: cooT, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    plqM.renderOrder = 6; plq.add(plqM);
    // след на дереве (светлее, не выгорел) и два винта — на месте таблички после падения
    const ghost = new THREE.Mesh(new THREE.PlaneGeometry(PW * .98, PH * .96), new THREE.MeshBasicMaterial({ color: 0xa8743f, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    ghost.position.copy(P0); ghost.renderOrder = 5.5; G.add(ghost);
    const FLOORY = at(1, 1233, 742).y + PH * .5;           // пол у основания пилястры (низ пилястры на плите — y 742 px)
    // падение: на «officer» срывается левый винт — табличка повисает на правом и качается (~0.16 с), затем срывается и падает
    // с ускорением (g), переворачиваясь, ложится на пол у основания пилястры (короткий отскок) — не исчезает
    const PIV = PW / 2 * .82, A1 = -.95, tFall = tO + .16, Y1 = P0.y + PIV * Math.sin(A1), FALLT = Math.sqrt(2 * Math.max(.05, Y1 - FLOORY) / 9.8);
    const plaque = t => {
      plq.position.copy(P0); plq.rotation.set(0, 0, 0); plq.scale.y = 1;
      if (t < tO) return;
      if (t < tFall) { const a = A1 * E.outBack(clamp((t - tO) / .14));       // поворот вокруг правого винта
        plq.position.set(P0.x + PIV - PIV * Math.cos(a), P0.y + PIV * Math.sin(a), P0.z); plq.rotation.z = a; return; }
      const d = t - tFall, k = Math.min(d, FALLT), q = k / FALLT;
      let y = Y1 - .5 * 9.8 * k * k, r = A1 + (-PI - A1) * q; plq.scale.y = 1;
      if (d > FALLT) { const b = d - FALLT; y = FLOORY + .025 * Math.abs(Math.sin(b * 18)) * Math.exp(-b * 10); r = -PI + .1 * Math.exp(-b * 9) * Math.sin(b * 22); plq.scale.y = 1 - .7 * clamp(b / .08); }   // легла плашмя: в 2.5D — сплющена по высоте
      plq.position.set(P0.x + PIV - PIV * Math.cos(A1) + .05 * q, y, P0.z + .05 * q); plq.rotation.z = r;
    };

    // ---------- дверь «No. 2» в торце (проём кабинета между слоями 3 и 4) ----------
    const k3 = pxs(3), DX0 = 722, DX1 = 954, DY0 = 336, DY1 = 607;
    const dW = (DX1 - DX0) * k3, dH = (DY1 - DY0) * k3, hinge = at(3, DX0, (DY0 + DY1) / 2, -.03);
    const doorT = tex(256, 300, (x, w, h) => { x.fillStyle = '#6b3f22'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#2a170c'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
      x.lineWidth = 4; x.strokeStyle = 'rgba(40,20,10,.7)'; x.strokeRect(24, 26, w - 48, 110); x.strokeRect(24, 156, w - 48, 118);
      x.fillStyle = 'rgba(255,170,90,.10)'; x.fillRect(0, 0, w, h * .45);
      x.fillStyle = '#d9b46a'; x.beginPath(); x.roundRect(w / 2 - 58, 92, 116, 50, 6); x.fill(); x.lineWidth = 4; x.strokeStyle = '#2a170c'; x.stroke();
      x.fillStyle = '#1d140e'; x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('No. 2', w / 2, 119);
      x.fillStyle = '#d9b46a'; x.beginPath(); x.arc(w - 26, 178, 8, 0, 7); x.fill(); });   // одна створка: ручка у свободного края
    const door = new THREE.Group(); door.position.copy(hinge); G.add(door);
    const doorM = new THREE.Mesh(new THREE.PlaneGeometry(dW, dH), new THREE.MeshBasicMaterial({ map: doorT, side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    doorM.position.x = dW / 2; doorM.renderOrder = -3.5; door.add(doorM);        // поверх кабинета (слой 4), под рамой проёма (слой 3)
    // пустой кабинет за дверью — тёмный (лампа на столе не горит, хозяина нет)
    const voidM = new THREE.Mesh(new THREE.PlaneGeometry(dW * 1.04, dH * 1.04), new THREE.MeshBasicMaterial({ color: 0x05070d, transparent: true, opacity: .8, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    voidM.position.copy(at(3, (DX0 + DX1) / 2, (DY0 + DY1) / 2, -.06)); voidM.renderOrder = -3.7; G.add(voidM);
    const doorOpen = t => sstep(t, tTwo - .04, .45);       // открывается внутрь кабинета на ~100°

    // ---------- время ----------
    const offK = d => d < 0 ? 0 : d > .45 ? 1 : E.inOutSine(d / .45);
    const tStop = tO - .18;
    const camera = t => {
      const u = clamp(t / tStop), e = 1 - Math.pow(1 - u, 2.2), z = -ZEND * e;
      const sw = 1 - .7 * e, x = .03 * Math.sin(t * .9 + .4) * sw, y = .015 * Math.sin(t * 1.35) * sw;
      let zm = 1;
      if (t > tO) zm *= 1 + .08 * E.outCubic(clamp((t - tO) / .17));
      if (t > tTwo) zm *= 1 + .12 * E.outCubic(clamp((t - tTwo) / .17));
      const dr = .01 * Math.max(0, t - tO - .17);
      return { pos: [x, y, z - dr], target: [x * .4, y * .5 - .02, z - dr - 2], fov: fovZoom(FOV, zm) };
    };
    const LOOK = noirLook({ bg: 0x0b0f1c, fogDensity: 0, bloom: .38, bloomThreshold: .78, bloomRadius: .55,
      grade: { sat: 1.0, tint: [1, 1, 1], lift: [0, 0, 0], contrast: 1.0 } });
    const set = { group: G, look: LOOK, tick() {} };
    return {
      duration: DUR,
      scenes: [{
        id: 'corridor', from: 0, to: DUR, set, camera,
        update(t) {
          META.lamps.forEach((l, i) => { const k = i === LAMP_COO ? offK(t - tO - .05) : 0; uL.value[i].w = k; lampGlow[i].material.opacity = .22 * (1 - k); });
          plaque(t); ghost.material.opacity = t > tO + .02 ? .55 * clamp((t - tO) / .12) : 0;
          door.rotation.y = 1.75 * E.outCubic(doorOpen(t));
        },
      }],
    };
  },
};
