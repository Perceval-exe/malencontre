// Version installée sur l'écran d'accueil : hors connexion, écran allumé, invitation à installer.
(() => {
  const posee = navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent);
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('hors-ligne.js').catch(() => {});
  try { navigator.storage?.persist?.().catch(() => {}); } catch {}
  // À la manette, personne ne touche l'écran : sans ceci l'iPhone se mettrait en veille
  let veille = null, attente = false;
  const garde = async () => { if (veille || attente || document.hidden || !navigator.wakeLock) return; attente = true; try { veille = await navigator.wakeLock.request('screen'); veille.addEventListener('release',() => veille = null); } catch {} attente = false; };
  document.addEventListener('visibilitychange',garde); addEventListener('pointerup',garde); setInterval(garde,15000); garde();
  if (posee || !ios) return;
  const d = document.createElement('div'); d.id = 'installe'; d.hidden = true; d.innerHTML = '<b>Joue en plein écran</b><span>Dans Safari : Partager, puis « Sur l’écran d’accueil ».</span>'; document.body.append(d);
  d.onclick = () => { d.remove(); clearInterval(t); }; const t = setInterval(() => { d.hidden = !(typeof ecA !== 'undefined' && ecA === 'titre'); },400);
})();
