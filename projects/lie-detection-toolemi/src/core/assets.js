// Image assets. Box Buddy needs none. To use your own character, put assets/mascot-skin.js (it must `export async function loadMascotSkin(load)`) and its parts in assets/;
// it is picked up automatically (see the mascot-rig kit). The Node preview can fill IMG itself.
export const IMG = { photos: {} };
export async function loadAssets() {
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image failed: ' + src)); i.src = src; });
  try { const man = await (await fetch('assets/photos/manifest.json', { cache: 'no-store' })).json(); for (const [k, f] of Object.entries(man)) IMG.photos[k] = await load('assets/photos/' + f); } catch { /* no photos: icons are used */ }
  try { const m = await import('../../assets/mascot-skin.js'); IMG.skin = await m.loadMascotSkin(load, 'assets/parts/'); } catch { /* no custom character: Box Buddy */ }
}
