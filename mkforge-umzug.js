// Bei fehlendem DNS oder Ausfall bleibt die bisherige Seite lesbar.
(() => {
  const here = window.location;
  if (here.hostname !== "stackitvinfo-creator.github.io") return;
  const to = "https://mkforgegames.de" + here.pathname + here.search + here.hash;
  const probe = new Image();
  const stop = () => { probe.onload = null; };
  for (const type of ["pointerdown", "keydown", "input", "pagehide"]) {
    window.addEventListener(type, stop, {once:true, capture:true});
  }
  window.setTimeout(stop, 5500);
  probe.referrerPolicy = "no-referrer";
  probe.onload = () => here.replace(to);
  probe.src = "https://mkforgegames.de/media/katzenhai/lampi-an-froh.webp";
})();
