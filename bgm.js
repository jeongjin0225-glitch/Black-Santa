(() => {
  const audio = new Audio("assets/black-santa-bgm.mp3");
  const positionKey = "blackSantaBgmPosition";
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.2;

  let restored = false;
  function restorePosition() {
    if (restored || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    restored = true;
    try {
      const saved = Number(localStorage.getItem(positionKey));
      if (Number.isFinite(saved) && saved >= 0) audio.currentTime = saved % audio.duration;
    } catch (e) {}
  }
  function playSilently() {
    restorePosition();
    audio.play().catch(() => {});
  }
  audio.addEventListener("loadedmetadata", playSilently, { once: true });
  audio.addEventListener("timeupdate", () => {
    try { localStorage.setItem(positionKey, String(audio.currentTime)); } catch (e) {}
  });
  window.addEventListener("pagehide", () => {
    try { localStorage.setItem(positionKey, String(audio.currentTime)); } catch (e) {}
  });
  document.addEventListener("pointerdown", playSilently, { once: true, capture: true });
  document.addEventListener("keydown", playSilently, { once: true, capture: true });
  playSilently();
})();
