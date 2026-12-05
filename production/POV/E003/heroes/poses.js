// лист поз: новые суставы рига (crouch, shrug, hipDx, hunch) на Хэнке, анфас и 3/4
import { hank } from 'engine';
const C = document.createElement('canvas'); C.width = 2400; C.height = 1300; document.body.style.margin = 0; document.body.appendChild(C); const g = C.getContext('2d');
g.fillStyle = '#2a2622'; g.fillRect(0, 0, C.width, C.height);
const H = hank(); const P = [
  ['стоит', {}], ['присел .5', { crouch: .5 }], ['присед 1', { crouch: 1, lean: .1 }], ['плечами', { shrug: 1, brows: [.6, .2], mouth: 'flat' }],
  ['вес влево', { hipDx: -30 }], ['сутулый', { hunch: 1, view: 'threeQuarter', facing: 1 }], ['пригнулся', { crouch: .8, hunch: 1, view: 'threeQuarter', facing: 1, eyes: 'wideS' }], ['3/4 присед', { crouch: .7, view: 'threeQuarter', facing: -1 }]];
P.forEach(([name, p], i) => { const x = 100 + (i % 4) * 580, y = i < 4 ? 610 : 1260; g.save(); g.translate(x + 200, y); g.scale(.42, .42);
  H.draw(g, { ...p, arms: p.shrug ? [{ to: [-180, -450] }, { to: [180, -450] }] : undefined }); g.restore(); g.fillStyle = '#fff'; g.font = '36px Arial'; g.fillText(name, x, y - 540); });
window.FRAMES = 1; window.FPS = 1; window.draw = () => {};
