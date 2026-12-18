// Loaded before the engine. The campaign can be interactive as soon as its first
// frame is drawn, even without a portal player (local previews and Basic Launch).
(() => {
  const host = window.skywingPlatform;
  let playerHold = false, held = document.hidden, listener;
  function apply() {
    const next = playerHold || document.hidden;
    if (held === next) return;
    held = next;
    listener?.(held);
  }
  host?.onPause(value => { playerHold = value; apply(); });
  document.addEventListener('visibilitychange', apply);
  for (const type of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove',
                      'touchstart', 'touchend', 'mousedown', 'click', 'wheel']) {
    window.addEventListener(type, event => {
      if (held) event.stopImmediatePropagation();
    }, true);
  }
  window.skywingHost = {
    subscribe(callback) {
      listener = callback;
      if (held) callback(true);
      return () => { listener = null; };
    },
    progress(amount) { host?.progress(amount); },
    ready() { host?.ready(); }
  };
  host?.progress(0);
})();
