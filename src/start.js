// Keep the first user gesture for fullscreen. Audio starts on the separate play gesture.
export function startScreen(onStart) {
  const root = document.documentElement;
  const expand = document.querySelector('#fullscreen');
  const start = document.querySelector('#start');
  const rotate = document.querySelector('#rotate');
  const help = document.querySelector('#screenHelp');
  const tips = document.querySelector('#tips');
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const mobile = ios || matchMedia('(pointer: coarse)').matches || navigator.userAgentData?.mobile === true;
  const fullscreen = matchMedia('(display-mode: fullscreen)');
  const standard = document.fullscreenEnabled !== false && typeof root.requestFullscreen === 'function';
  const canExpand =
    standard ||
    (document.webkitFullscreenEnabled !== false && typeof root.webkitRequestFullscreen === 'function');
  const standalone =
    mobile &&
    (ios || !canExpand) &&
    (navigator.standalone || matchMedia('(display-mode: standalone)').matches);
  let wasFull = false;
  let failed = false;

  function unavailable() {
    if (window !== window.top)
      return 'Открой игру в отдельной вкладке браузера, чтобы включить полный экран.';
    if (ios)
      return 'В Safari открой ссылку на игру, нажми «Поделиться» → «На экран Домой» и запусти игру с иконки.';
    return 'Здесь недоступен полный экран. Открой игру в Chrome или Firefox.';
  }

  async function lockLandscape() {
    try {
      await screen.orientation?.lock?.('landscape');
    } catch {
      // Manual rotation still works. Only the actual viewport determines readiness.
    }
  }

  function update() {
    if (document.body.dataset.mode !== 'start') return;
    const full =
      document.fullscreenElement === root ||
      document.webkitFullscreenElement === root ||
      fullscreen.matches ||
      standalone;
    const portrait = mobile && innerWidth <= innerHeight;
    const entered = full && !wasFull;
    wasFull = full;
    if (entered && mobile) lockLandscape();
    if (full) failed = false;

    let message = '';
    if (!full && (!canExpand || (failed && ios))) message = unavailable();
    else if (failed) message = 'Разреши полный экран в браузере и попробуй ещё раз.';
    else if (full && portrait) message = 'Экран не повернулся? Включи автоповорот.';

    expand.hidden = full || !canExpand;
    start.hidden = start.disabled = !full || portrait;
    rotate.hidden = !portrait || (!full && !!message);
    if (help.textContent !== message) help.textContent = message;
    help.hidden = !message;
    tips.hidden = !rotate.hidden || !help.hidden;
    return !start.disabled;
  }

  function denied() {
    failed = true;
    update();
  }
  expand.onclick = async () => {
    if (expand.hidden || expand.disabled) return;
    expand.disabled = true;
    failed = false;
    try {
      if (standard) await root.requestFullscreen({ navigationUI: 'hide' });
      else await root.webkitRequestFullscreen();
    } catch {
      failed = true;
    } finally {
      expand.disabled = false;
      update();
    }
  };
  start.querySelector('span').textContent = 'НАЧАТЬ';
  start.onclick = () => {
    if (update()) onStart();
  };
  document.addEventListener('fullscreenchange', update);
  document.addEventListener('webkitfullscreenchange', update);
  document.addEventListener('fullscreenerror', denied);
  document.addEventListener('webkitfullscreenerror', denied);
  fullscreen.addEventListener('change', update);
  window.addEventListener('resize', update);
  update();
}
