// Trava do zoom. O iPhone ignora o pedido da página para não ampliar, então a pinça e o toque duplo são barrados aqui. Usada no 2D e, pela página inicial, também no 3D.
export function trava(d) {
  if (d.comTrava) return; d.comTrava = true; const op = { passive: false, capture: true }, barra = e => { if (e.cancelable) e.preventDefault(); }; let t = 0, x = 0, y = 0;
  for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) d.addEventListener(n, barra, op);
  d.addEventListener('touchmove', e => { if (e.touches.length > 1) barra(e); }, op); // dois dedos: nunca amplia, nem dentro das telas que rolam
  // dois toques rápidos no mesmo lugar: barra o segundo, menos em botões e campos, que precisam dele
  d.addEventListener('touchend', e => { const q = e.changedTouches[0], a = e.timeStamp; if (a - t < 350 && Math.hypot(q.clientX - x, q.clientY - y) < 40 && !e.target.closest?.('button,a,input,select,textarea,label,[role=button],[data-f]')) barra(e); t = a; x = q.clientX; y = q.clientY; }, op);
}
