import init, { CarviesWeb } from './pkg/carvies_web.js';
import { SoundEngine } from './sound.js';

// Set live URLs here on release day to automatically activate the store buttons.
const STORE_LINKS = {
  ios: '',
  android: '',
};

const CMD_RESET = 0;
const CMD_FINISH = 1;
const CMD_TOGGLE_HINT = 2;
const CMD_SHOW_MOVE = 4;

const TASK_PLAYING = 0;
const TASK_READY = 1;
const TASK_WON = 2;
const TASK_LOST = 3;

const HINT_HIDDEN = 0;
const HINT_AVAILABLE = 1;
const HINT_ACTIVE = 2;
const HINT_NO_SOLUTION = 3;

const LEVEL_COUNT = 12;

const dom = {
  stage: document.getElementById('game-stage'),
  canvas: document.getElementById('game-canvas'),
  loading: document.getElementById('stage-loading'),
  fallback: document.getElementById('stage-fallback'),
  boardOverlay: document.getElementById('board-overlay'),
  boardHeader: document.getElementById('board-header'),
  levelLabel: document.getElementById('level-label'),
  hintBtn: document.getElementById('btn-hint'),
  hintLabel: document.getElementById('btn-hint-label'),
  skipBtn: document.getElementById('btn-skip'),
  boardCaption: document.getElementById('board-caption'),
  resultCard: document.getElementById('result-card'),
  resultStars: document.getElementById('result-stars'),
  resultTitle: document.getElementById('result-title'),
  resultSubtitle: document.getElementById('result-subtitle'),
  resultDemoNote: document.getElementById('result-demo-note'),
  actionBar: document.getElementById('action-bar'),
  btnShowMove: document.getElementById('btn-show-move'),
  btnUndo: document.getElementById('btn-undo'),
  btnShare: document.getElementById('btn-share'),
  btnRetry: document.getElementById('btn-retry'),
  btnNext: document.getElementById('btn-next'),
  btnNextLabel: document.getElementById('btn-next-label'),
  btnMute: document.getElementById('btn-mute'),
  toast: document.getElementById('store-toast'),
};

const sound = new SoundEngine();

let game = null;
let startMs = performance.now();
let currentLevelIdx = 0;
let activePointerId = null;
let rafId = 0;
let lastBoardKey = '';
let lastUiKey = '';
let toastTimer = 0;

function elapsedSecs() {
  return (performance.now() - startMs) / 1000;
}

function showToast(message) {
  if (!dom.toast) return;
  dom.toast.textContent = message;
  dom.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove('is-visible');
  }, 2400);
}

function configureStoreButtons() {
  const buttons = document.querySelectorAll('[data-store]');
  for (const btn of buttons) {
    const store = btn.getAttribute('data-store');
    const url = STORE_LINKS[store];
    const sub = btn.querySelector('.store-sub');
    if (url) {
      btn.setAttribute('href', url);
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener noreferrer');
      btn.removeAttribute('aria-disabled');
      btn.classList.remove('is-coming-soon');
      if (sub) {
        sub.textContent = store === 'ios' ? 'Download on the' : 'Get it on';
      }
    } else {
      btn.setAttribute('href', '#');
      btn.classList.add('is-coming-soon');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const label = store === 'ios' ? 'App Store' : 'Google Play';
        showToast(`Carvies is coming soon to ${label}!`);
      });
    }
  }
}

function updateMuteButton() {
  if (!dom.btnMute) return;
  dom.btnMute.classList.toggle('is-muted', sound.muted);
  dom.btnMute.setAttribute('aria-pressed', sound.muted ? 'true' : 'false');
  dom.btnMute.setAttribute('aria-label', sound.muted ? 'Unmute sound' : 'Mute sound');
  dom.btnMute.title = sound.muted ? 'Sound off' : 'Sound on';
}

function resizeCanvas() {
  if (!dom.stage || !dom.canvas) return { width: 1, height: 1, scale: 1 };
  const rect = dom.stage.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * scale));
  const height = Math.max(1, Math.round(rect.height * scale));
  if (dom.canvas.width !== width || dom.canvas.height !== height) {
    dom.canvas.width = width;
    dom.canvas.height = height;
  }
  if (game) {
    game.resize(width, height, scale);
  }
  return { width, height, scale };
}

function positionBoardOverlay(frame) {
  const key = `${Math.round(frame.board_x)}:${Math.round(frame.board_y)}:${Math.round(frame.board_w)}:${Math.round(frame.board_h)}`;
  if (key === lastBoardKey || frame.board_w <= 0) return;
  lastBoardKey = key;

  dom.boardOverlay.style.left = `${frame.board_x}px`;
  dom.boardOverlay.style.top = `${frame.board_y}px`;
  dom.boardOverlay.style.width = `${frame.board_w}px`;
  dom.boardOverlay.style.height = `${frame.board_h}px`;
  dom.boardOverlay.classList.add('is-ready');
}

function captionText(frame) {
  if (frame.showing_move) {
    return 'Watch how to make the cut';
  }
  if (frame.hint_status === HINT_NO_SOLUTION) {
    return 'No cut found. Try restarting.';
  }
  if (frame.hint_status === HINT_ACTIVE) {
    if (currentLevelIdx === 0 && !frame.has_cut) {
      return 'Cut the apple in half';
    }
    return frame.target_parts > 2 ? 'Cut along the dashed lines' : 'Cut along the dashed line';
  }
  if (currentLevelIdx === 0) {
    return 'Cut the apple in half';
  }
  if (frame.target_parts === 2) return 'Split in half';
  if (frame.target_parts === 3) return 'Share equally among three';
  return 'Share equally among four';
}

function renderStars(stars, isWon) {
  if (!isWon) {
    dom.resultStars.innerHTML = '';
    dom.resultStars.hidden = true;
    return;
  }
  dom.resultStars.hidden = false;
  let html = '';
  for (let i = 1; i <= 3; i++) {
    const filled = i <= stars;
    html += `<svg class="result-star ${filled ? 'is-filled' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.82 5.72 6.31.92-4.56 4.45 1.08 6.28L12 16.8l-5.65 2.97 1.08-6.28-4.56-4.45 6.31-.92L12 2.4z"/></svg>`;
  }
  dom.resultStars.innerHTML = html;
}

function winTitle(stars, score) {
  if (score >= 960) return 'Perfect!';
  if (stars >= 3) return 'Great share!';
  if (stars === 2) return 'Nice cut!';
  return 'Everyone\u2019s full!';
}

function lostSubtitle(frame) {
  if (frame.piece_count < frame.target_parts) {
    return 'Not enough portions';
  }
  if (frame.loss_percent > frame.max_loss_percent) {
    return 'Too much food lost';
  }
  return 'The portions are too uneven';
}

function formatPortions(frame) {
  const parts = Math.max(2, Math.min(4, frame.target_parts));
  const raw = [frame.portion_p0, frame.portion_p1, frame.portion_p2, frame.portion_p3].slice(0, parts);
  const nonZero = raw.filter((v) => v > 0);
  const list = nonZero.length === parts ? raw : raw;
  const pctStr = list.map((p) => `${p}%`).join(' \u00b7 ');
  const ptsWord = frame.score === 1 ? 'point' : 'points';
  return `${pctStr} \u2014 ${frame.score} ${ptsWord}`;
}

function updateHud(frame) {
  const showResult = frame.result_ready && (frame.task_status === TASK_WON || frame.task_status === TASK_LOST);
  const showOnboardingBtn = !showResult && frame.can_show_move && !frame.has_cut;

  const uiKey = [
    currentLevelIdx,
    frame.task_status,
    frame.target_parts,
    frame.piece_count,
    frame.stars,
    frame.has_cut ? 1 : 0,
    frame.result_ready ? 1 : 0,
    frame.score,
    frame.hint_status,
    frame.can_show_move ? 1 : 0,
    frame.showing_move ? 1 : 0,
    frame.portion_p0,
    frame.portion_p1,
    frame.portion_p2,
    frame.portion_p3,
  ].join('|');

  if (uiKey === lastUiKey) return;
  lastUiKey = uiKey;

  dom.levelLabel.textContent = `Level ${currentLevelIdx + 1} / ${LEVEL_COUNT}`;

  const hintActive = frame.hint_status === HINT_ACTIVE;
  dom.hintBtn.hidden = frame.hint_status === HINT_HIDDEN;
  dom.hintBtn.classList.toggle('is-active', hintActive);
  dom.hintLabel.textContent = hintActive ? 'Hide hint' : 'Hint';

  dom.boardHeader.classList.toggle('is-hidden', showResult);
  dom.boardCaption.classList.toggle('is-hidden', showResult);
  dom.boardCaption.textContent = captionText(frame);

  if (showResult) {
    const isWon = frame.task_status === TASK_WON;
    if (isWon) {
      sound.ensureVictoryOnWin(frame.target_parts);
    }
    renderStars(frame.stars, isWon);
    dom.resultTitle.textContent = isWon ? winTitle(frame.stars, frame.score) : 'Try again!';
    dom.resultSubtitle.textContent = isWon ? formatPortions(frame) : lostSubtitle(frame);
    const isLastWin = isWon && currentLevelIdx === LEVEL_COUNT - 1;
    dom.resultDemoNote.hidden = !isLastWin;
    dom.resultCard.classList.add('is-visible');
  } else {
    dom.resultCard.classList.remove('is-visible');
  }

  dom.btnShowMove.hidden = !showOnboardingBtn;
  dom.btnShowMove.disabled = frame.showing_move;

  const showPlayBtns = !showResult && !showOnboardingBtn;
  dom.btnUndo.hidden = !showPlayBtns;
  dom.btnShare.hidden = !showPlayBtns;
  dom.btnUndo.disabled = !frame.has_cut;
  dom.btnShare.disabled = frame.task_status !== TASK_READY;

  dom.btnRetry.hidden = !showResult;
  dom.btnNext.hidden = !showResult;
  if (showResult) {
    const isLast = currentLevelIdx === LEVEL_COUNT - 1;
    dom.btnNextLabel.textContent = isLast ? 'Play again' : 'Next level';
  }
}

function tick() {
  if (!game) return;
  const now = elapsedSecs();
  const frame = game.render_frame(now);

  positionBoardOverlay(frame);
  updateHud(frame);

  if (frame.sound_events) {
    sound.handleEvents(frame.sound_events, frame.target_parts, now, (seat, delay, chewingEnd, t) => {
      if (game) game.sync_meal(seat, delay, chewingEnd, t);
    });
  }

  frame.free();
  rafId = requestAnimationFrame(tick);
}

function loadLevel(nextIdx) {
  if (!game) return;
  sound.resetAttempt();
  currentLevelIdx = ((nextIdx % LEVEL_COUNT) + LEVEL_COUNT) % LEVEL_COUNT;
  game.load_level(currentLevelIdx, elapsedSecs());
  lastUiKey = '';
}

function canvasPoint(e) {
  const rect = dom.canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  };
}

function bindEvents() {
  dom.canvas.addEventListener('pointerdown', (e) => {
    if (!game || e.button > 0) return;
    sound.unlock();
    activePointerId = e.pointerId;
    try {
      dom.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    const pt = canvasPoint(e);
    game.pointer(e.pointerId, 0, pt.x, pt.y, elapsedSecs());
  });

  dom.canvas.addEventListener('pointermove', (e) => {
    if (!game || e.pointerId !== activePointerId) return;
    const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
    const now = elapsedSecs();
    for (const ev of events.length ? events : [e]) {
      const pt = canvasPoint(ev);
      game.pointer(e.pointerId, 1, pt.x, pt.y, now);
    }
  });

  const endPointer = (phase) => (e) => {
    if (!game || e.pointerId !== activePointerId) return;
    activePointerId = null;
    const pt = canvasPoint(e);
    game.pointer(e.pointerId, phase, pt.x, pt.y, elapsedSecs());
  };

  dom.canvas.addEventListener('pointerup', endPointer(2));
  dom.canvas.addEventListener('pointercancel', endPointer(3));

  dom.hintBtn.addEventListener('click', () => {
    if (!game) return;
    sound.unlock();
    game.command(CMD_TOGGLE_HINT, elapsedSecs());
  });

  dom.skipBtn.addEventListener('click', () => {
    sound.unlock();
    loadLevel(currentLevelIdx + 1);
  });

  dom.btnShowMove.addEventListener('click', () => {
    if (!game) return;
    sound.unlock();
    game.command(CMD_SHOW_MOVE, elapsedSecs());
  });

  dom.btnUndo.addEventListener('click', () => {
    if (!game) return;
    sound.unlock();
    sound.resetAttempt();
    game.command(CMD_RESET, elapsedSecs());
  });

  dom.btnShare.addEventListener('click', () => {
    if (!game) return;
    sound.unlock();
    game.command(CMD_FINISH, elapsedSecs());
  });

  dom.btnRetry.addEventListener('click', () => {
    if (!game) return;
    sound.unlock();
    sound.resetAttempt();
    game.command(CMD_RESET, elapsedSecs());
  });

  dom.btnNext.addEventListener('click', () => {
    sound.unlock();
    loadLevel(currentLevelIdx + 1);
  });

  if (dom.btnMute) {
    dom.btnMute.addEventListener('click', () => {
      sound.setMuted(!sound.muted);
      if (!sound.muted) sound.unlock();
      updateMuteButton();
    });
  }

  const ro = new ResizeObserver(() => {
    resizeCanvas();
  });
  ro.observe(dom.stage);
}

function showFallback(reason) {
  if (reason) {
    console.warn('Carvies web demo fallback:', reason);
  }
  dom.loading.hidden = true;
  dom.fallback.hidden = false;
  dom.actionBar.hidden = true;
}

async function boot() {
  configureStoreButtons();
  updateMuteButton();

  // Quick WebGL2 capability check before spinning up wgpu.
  const testCanvas = document.createElement('canvas');
  const hasWebGL2 = Boolean(testCanvas.getContext('webgl2'));
  if (!hasWebGL2) {
    showFallback('WebGL2 unavailable');
    return;
  }

  try {
    const [, hareRes] = await Promise.all([
      init(),
      fetch('assets/hare.png'),
    ]);
    if (!hareRes.ok) {
      throw new Error(`Failed to fetch hare atlas (${hareRes.status})`);
    }
    const harePng = new Uint8Array(await hareRes.arrayBuffer());
    const { width, height, scale } = resizeCanvas();

    game = await CarviesWeb.create(dom.canvas, width, height, scale, harePng);
    startMs = performance.now();

    dom.loading.hidden = true;
    bindEvents();
    rafId = requestAnimationFrame(tick);
  } catch (err) {
    showFallback(err);
  }
}

window.addEventListener('beforeunload', () => {
  if (rafId) cancelAnimationFrame(rafId);
});

boot();
