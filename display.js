function detectQuality() {
  let q = '';
  try { q = new URLSearchParams(location.search).get('q') || ''; } catch (e) { }
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  const save = !!(navigator.connection && navigator.connection.saveData);
  const low = q === 'low' || mem <= 3 || (coarse && cores <= 4) || save;
  const phone = low || coarse || q === 'phone';
  return { low, phone, aa: !phone, dpr: low ? 1 : phone ? 1.25 : 1.75 };
}
export const Q = detectQuality();
export const context = document.getElementById('game').getContext('webgl2', {
  alpha: true, antialias: Q.aa, powerPreference: Q.low ? 'low-power' : 'default',
});
