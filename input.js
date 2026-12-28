// Manette, tactile et clavier réunis dans un seul objet : INPUT.
const INPUT = (() => {
  const I = {mx:0,my:0,cx:0,cy:0,dragX:0,dragY:0,jump:false,slide:false,hold:false,mode:'touch',pad:null,blocked:false,ps:false};
  const keys = new Set(), hits = new Set();
  let prev = [], prevDir = '';
  const dead = v => Math.abs(v) < .16 ? 0 : (v - Math.sign(v)*.16) / .84;

  addEventListener('keydown', e => {
    if (!e.repeat) {
      const m = {Space:'jump',Enter:'ok',Escape:'pause',KeyP:'pause',KeyE:'use',KeyR:'reroll',KeyF:'banish',KeyQ:'dash',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.code];
      if (m) hits.add(m);
      if (e.code === 'Space') hits.add('ok');
    }
    keys.add(e.code); I.mode = 'keys';
    if (/Space|Arrow|Enter/.test(e.code)) e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  // Tactile : moitié gauche = déplacement, le reste = caméra.
  const view = document.getElementById('view'), stick = document.getElementById('stick'), knob = stick.firstElementChild;
  let mv = null, cam = null, tx = 0, ty = 0;
  view.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') I.mode = 'touch';
    if (e.pointerType !== 'mouse' && e.clientX < innerWidth*.45 && !mv) mv = {id:e.pointerId,x:e.clientX,y:e.clientY};
    else if (!cam) cam = {id:e.pointerId,x:e.clientX,y:e.clientY};
    try { view.setPointerCapture(e.pointerId); } catch {}
  });
  view.addEventListener('pointermove', e => {
    if (mv && mv.id === e.pointerId) {
      let x = (e.clientX-mv.x)/46, y = (e.clientY-mv.y)/46; const l = Math.hypot(x,y);
      if (l > 1) { x /= l; y /= l; }
      tx = x; ty = y; knob.style.transform = `translate(${x*36}px,${y*36}px)`;
    } else if (cam && cam.id === e.pointerId) {
      I.dragX += e.clientX-cam.x; I.dragY += e.clientY-cam.y; cam.x = e.clientX; cam.y = e.clientY;
    }
  });
  const up = e => {
    if (mv && mv.id === e.pointerId) { mv = null; tx = ty = 0; knob.style.transform = ''; }
    if (cam && cam.id === e.pointerId) cam = null;
  };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  let tSlide = false, tJump = false;
  const jb = document.getElementById('tJump'), sb = document.getElementById('tSlide');
  jb.addEventListener('pointerdown', () => { hits.add('jump'); tJump = true; });
  for (const n of ['pointerup','pointercancel','pointerleave']) jb.addEventListener(n, () => tJump = false);
  document.getElementById('tUse').addEventListener('pointerdown', () => hits.add('use'));
  document.getElementById('tDash').addEventListener('pointerdown', () => hits.add('dash'));
  sb.addEventListener('pointerdown', () => tSlide = true);
  for (const n of ['pointerup','pointercancel','pointerleave']) sb.addEventListener(n, () => tSlide = false);
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('contextmenu', e => e.preventDefault());

  I.poll = () => {
    const on = c => keys.has(c) ? 1 : 0;
    I.mx = tx + on('KeyD') - on('KeyA'); I.my = ty + on('KeyS') - on('KeyW');
    I.cx = on('ArrowRight') - on('ArrowLeft'); I.cy = on('ArrowDown') - on('ArrowUp');
    I.slide = tSlide || !!(on('ShiftLeft') || on('ShiftRight')); I.hold = !!on('Space') || tJump;
    let p = null;
    try { p = I.natif || [...navigator.getGamepads()].find(g => g && g.connected && g.buttons.length) || null; I.blocked = false; }
    catch { I.blocked = true; }
    I.pad = p;
    if (p) {
      I.ps = /dual|playstation|sony|054c/i.test(p.id);
      const b = p.buttons.map(x => x.pressed || x.value > .4), a = p.axes.map(dead);
      const hit = i => b[i] && !prev[i];
      if (hit(0)) { hits.add('jump'); hits.add('ok'); }
      if (hit(9)) hits.add('pause');
      if (hit(3)) hits.add('reroll');
      if (hit(2)) { hits.add('use'); hits.add('banish'); }
      if (hit(8)) hits.add('map');
      if (hit(1)) hits.add('back');
      if (hit(4) || hit(5) || hit(6)) hits.add('dash');
      const x = a[0]||0, y = a[1]||0;
      const d = b[14]||x<-.55 ? 'left' : b[15]||x>.55 ? 'right' : b[12]||y<-.55 ? 'up' : b[13]||y>.55 ? 'down' : '';
      if (d && d !== prevDir) hits.add(d);
      prevDir = d; prev = b;
      if (b.some(Boolean) || a.some(Boolean)) I.mode = 'pad';
      if (I.mode === 'pad') {
        I.mx = x + (b[15]?1:0) - (b[14]?1:0); I.my = y + (b[13]?1:0) - (b[12]?1:0);
        I.cx = a[2]||0; I.cy = a[3]||0;
        I.slide = !!(b[1]||b[7]); I.hold = !!b[0];
      }
    }
    const l = Math.hypot(I.mx,I.my); if (l > 1) { I.mx /= l; I.my /= l; }
  };
  I.take = n => hits.delete(n);
  I.clear = () => hits.clear();
  I.rumble = (s, ms) => { try { I.mode === 'pad' && I.pad?.vibrationActuator?.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:s})?.catch?.(()=>{}); } catch {} };
  return I;
})();
