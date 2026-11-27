// Loads the channel character into the rig. Put this file and mascot-skin.js + parts/ in the project's assets/ folder (node faceless.mjs new <style> <name> --rig),
// then in src/main.js, before the shots are built:   await (await import('../assets/load-skin.js')).installSkin();
import { setSkin } from '../src/core/rig/mascot.js';
export async function installSkin() {
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image failed: ' + src)); i.src = src; });
  try { const m = await import('./mascot-skin.js'); setSkin(await m.loadMascotSkin(load, 'assets/parts/')); } catch (e) { console.warn('channel character not loaded, using Box Buddy:', e.message); }
}
