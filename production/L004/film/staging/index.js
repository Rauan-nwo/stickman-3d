// staging/index.js — все локации L004: id локации (для animatic/timing.json loc) -> модуль (L, draw, views, fsAt, plane + помощники локации).
// Сгенерировано plates/gen_modules.py. Новые плейты — staging/plates/bg_*.png (GPT Image); «берём» — по ссылке на L001/L002/L003.
import * as intel71 from './intel71.js';
import * as pcstore from './pcstore.js';
import * as intel_ceo from './intel_ceo.js';
import * as apple11 from './apple11.js';
import * as kitchen from './kitchen.js';
import * as intel from './intel.js';
import * as event_hall from './event_hall.js';
import * as openai17 from './openai17.js';
import * as intel_fab from './intel_fab.js';
import * as tsmc_fab from './tsmc_fab.js';
import * as tsmc from './tsmc.js';
import * as wwdc from './wwdc.js';
import * as idm_studio from './idm_studio.js';
import * as fab_site from './fab_site.js';
import * as congress from './congress.js';
import * as corridor from './corridor.js';
import * as trading from './trading.js';
import * as press from './press.js';
import * as oval from './oval.js';
import * as newsroom from './newsroom.js';
import * as earnings_call from './earnings_call.js';
import * as fab_israel from './fab_israel.js';
import * as court from './court.js';
export const LOC = {
  'L01-intel71': intel71,
  'L02-pcstore': pcstore,
  'L03-intel-ceo': intel_ceo,
  'L04-apple-office': apple11,
  'L05-kitchen': kitchen,
  'L06-intel-board': intel,
  'L07-siggraph': event_hall,
  'L08-openai17': openai17,
  'L09-intel-fab': intel_fab,
  'L10-tsmc-fab': tsmc_fab,
  'L11-tsmc-office': tsmc,
  'L12-wwdc': wwdc,
  'L13-idm-studio': idm_studio,
  'L14-fab-site': fab_site,
  'L15-congress': congress,
  'L16-corridor': corridor,
  'L17-trading': trading,
  'L18-press': press,
  'L19-oval': oval,
  'L20-newsroom': newsroom,
  'L21-earnings': earnings_call,
  'L22-fab-israel': fab_israel,
  'L23-court': court,
};
export const EXTRA_PLATES = {};
// 3D-сцены (не плейты): берутся готовые сцены движка (ИИ-агенты, дата-центр; конвейер чипов)
export const SCENES3D = { '3D-dc': 'production/L002/scenes/colossus', '3D-conveyor': 'production/L001/scenes/conveyor' };
