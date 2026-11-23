// staging/index.js — все локации L003: id из animatic/timing.json (loc) -> модуль (L, draw, views, fsAt + помощники локации).
// Сгенерировано plates/gen_modules.py. Дополнительные плейты (обратные точки, вид сверху) — EXTRA_PLATES.
import * as boardroom from './boardroom.js';
import * as ceo_office from './ceo_office.js';
import * as ceo_office_rev from './ceo_office_rev.js';
import * as two_desks from './two_desks.js';
import * as congress from './congress.js';
import * as newsroom from './newsroom.js';
import * as megaspeed from './megaspeed.js';
import * as dennys from './dennys.js';
import * as dennys_top from './dennys_top.js';
import * as sega from './sega.js';
import * as nvidia90s from './nvidia90s.js';
import * as toronto from './toronto.js';
import * as trading from './trading.js';
import * as kitchen from './kitchen.js';
import * as court from './court.js';
import * as hp from './hp.js';
import * as hp_board from './hp_board.js';
import * as intel from './intel.js';
import * as burger from './burger.js';
import * as michelin from './michelin.js';
import * as michelin_rev from './michelin_rev.js';
import * as google from './google.js';
import * as ship from './ship.js';
import * as press from './press.js';
import * as apple85 from './apple85.js';
import * as apple11 from './apple11.js';
import * as podcast from './podcast.js';
import * as ring from './ring.js';
import * as oval from './oval.js';
import * as doj from './doj.js';
import * as tsmc from './tsmc.js';
export const LOC = {
  'L01-boardroom': boardroom,
  'L02-ceo-office': ceo_office,
  'L03-two-desks': two_desks,
  'L04-congress': congress,
  'L05-newsroom': newsroom,
  'L06-megaspeed': megaspeed,
  'L07-dennys': dennys,
  'L08-sega': sega,
  'L09-nvidia-90s': nvidia90s,
  'L10-toronto': toronto,
  'L11-trading': trading,
  'L12-kitchen': kitchen,
  'L13-court': court,
  'L14-hp': hp,
  'L15-intel': intel,
  'L16-burger': burger,
  'L17-michelin': michelin,
  'L18-google': google,
  'L19-ship': ship,
  'L20-press': press,
  'L21-apple85': apple85,
  'L22-apple11': apple11,
  'L23-podcast': podcast,
  'L24-ring': ring,
  'L25-oval': oval,
  'L26-doj': doj,
  'L27-tsmc': tsmc,
};
export const EXTRA_PLATES = { 'L02-ceo-office:rev': ceo_office_rev, 'L07-dennys:top': dennys_top, 'L14-hp:board': hp_board, 'L17-michelin:rev': michelin_rev };
// 3D-сцены (не плейты): берутся готовые сцены движка
export const SCENES3D = { '3D-hq': 'production/L001/scenes/hq_corridor', '3D-dc': 'production/L002/scenes/colossus', '3D-conveyor': 'production/L001/scenes/conveyor' };
