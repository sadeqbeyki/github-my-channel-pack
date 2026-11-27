// The "white leather book" mascot as a rig skin (artwork by the channel owner). Parts live in ./parts (594x572 px each, transparent outside the part).
import { rasterSkin } from '../src/core/rig/skins/raster.js';
export const geometry = { hipX: 60, thigh: 57, shin: 48, ankleH: 64, kneeRest: 0.985, hipInset: 12, shoulderX: 202, shoulderY: 187, upper: 80, fore: 101, shadowW: 150, drawW: 594, bodyW: 398 };
export async function loadMascotSkin(load, base = 'assets/parts/') {
  const I = {}; for (const n of ['torso', 'armL_up', 'armL_low', 'armR_up', 'armR_low', 'legL_up', 'legL_low', 'legR_up', 'legR_low', 'shoeL', 'shoeR']) I[n] = await load(base + n + '.png');
  return rasterSkin({ geometry, torso: { img: I.torso, origin: [297, 415] },
    armL: { up: { img: I.armL_up, shoulder: [92, 228], elbow: [56, 300] }, low: { img: I.armL_low, elbow: [56, 300], hand: [40, 402] } },
    armR: { up: { img: I.armR_up, shoulder: [497, 228], elbow: [537, 300] }, low: { img: I.armR_low, elbow: [537, 300], hand: [555, 402] } },
    legL: { up: { img: I.legL_up, hip: [237, 403], knee: [237, 460] }, low: { img: I.legL_low, knee: [237, 460], ankle: [236, 508] }, shoe: { img: I.shoeL, ankle: [236, 508] } },
    legR: { up: { img: I.legR_up, hip: [357, 403], knee: [355, 460] }, low: { img: I.legR_low, knee: [355, 460], ankle: [352, 508] }, shoe: { img: I.shoeR, ankle: [352, 508] } } });
}
