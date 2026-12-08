// staging/index.js — все локации L005: id локации (для animatic/timing.json loc) -> модуль (L, draw, views, fsAt, plane + помощники локации).
// Сгенерировано plates/gen_modules.py. Новые плейты — staging/plates/bg_*.png (GPT Image); «берём» — по ссылке (L003 конгресс, style-test кабинет ведущего); суд — L002 с правкой эпохи.
import * as texas30 from './texas30.js';
import * as joiner_shack from './joiner_shack.js';
import * as hl_office from './hl_office.js';
import * as libya61 from './libya61.js';
import * as living71 from './living71.js';
import * as hunt_office from './hunt_office.js';
import * as vault from './vault.js';
import * as airfield from './airfield.js';
import * as hotel79 from './hotel79.js';
import * as mex_office from './mex_office.js';
import * as town80 from './town80.js';
import * as smelter from './smelter.js';
import * as film_factory from './film_factory.js';
import * as host from './host.js';
import * as comex_floor from './comex_floor.js';
import * as comex_board from './comex_board.js';
import * as ring from './ring.js';
import * as bache from './bache.js';
import * as tiffany from './tiffany.js';
import * as boca from './boca.js';
import * as congress from './congress.js';
import * as court from './court.js';
import * as auction from './auction.js';
export const LOC = {
  'L01-texas30': texas30,
  'L02-joiner-shack': joiner_shack,
  'L03-hl-office': hl_office,
  'L04-libya61': libya61,
  'L05-living71': living71,
  'L06-hunt-office': hunt_office,
  'L07-vault': vault,
  'L08-airfield': airfield,
  'L09-hotel79': hotel79,
  'L10-mexico': mex_office,
  'L11-town80': town80,
  'L12-smelter': smelter,
  'L13-film-factory': film_factory,
  'L14-moneyman': host,
  'L15-comex-floor': comex_floor,
  'L16-comex-board': comex_board,
  'L17-ring': ring,
  'L18-bache': bache,
  'L19-tiffany': tiffany,
  'L20-boca': boca,
  'L21-congress80': congress,
  'L22-court88': court,
  'L23-auction': auction,
};
export const EXTRA_PLATES = {};
// L005: ложка → монета → гора слитков (хук/финал) и пролёт над вышками (запас) — новые 3D-сцены движка, делаются на этапе 3D (assets_needed.md)
export const SCENES3D = { '3D-spoon': 'production/L005/scenes/spoon', '3D-derricks': 'production/L005/scenes/derricks' };
