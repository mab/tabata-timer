import './style.css';
import {
  resolveInitialLanguage,
  t,
  type Language,
  type TranslationKey,
} from './i18n';
import {
  DEFAULT_WORKOUT,
  TabataTimer,
  WORKOUT_LIMITS,
  isWorkoutConfig,
  type TimerSnapshot,
  type WorkoutConfig,
  type WorkoutPhase,
} from './timer/model';

interface Preferences {
  workout: WorkoutConfig;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  wakeLockEnabled: boolean;
  language: Language;
}

type NoticeKey = TranslationKey | '';

const PREFERENCES_KEY = 'tabata-timer.preferences.v1';
const DEFAULT_PREFERENCES: Preferences = {
  workout: { ...DEFAULT_WORKOUT },
  soundEnabled: true,
  vibrationEnabled: false,
  wakeLockEnabled: true,
  language: 'en',
};

const app = requiredElement<HTMLDivElement>('#app');
const ring = requiredElement<HTMLDivElement>('#timer-ring');
const phaseLabel = requiredElement<HTMLSpanElement>('#phase-label');
const timeRemaining = requiredElement<HTMLSpanElement>('#time-remaining');
const roundCount = requiredElement<HTMLParagraphElement>('#round-count');
const phaseCaption = requiredElement<HTMLParagraphElement>('#phase-caption');
const timerStatus = requiredElement<HTMLSpanElement>('#timer-status');
const primaryAction = requiredElement<HTMLButtonElement>('#primary-action');
const resetAction = requiredElement<HTMLButtonElement>('#reset-action');
const settingsForm = requiredElement<HTMLFormElement>('#settings-form');
const settingsFieldset = requiredElement<HTMLFieldSetElement>('#settings-fieldset');
const classicDefaults = requiredElement<HTMLButtonElement>('#classic-defaults');
const appNotice = requiredElement<HTMLParagraphElement>('#app-notice');
const spokenStatus = requiredElement<HTMLParagraphElement>('#spoken-status');
const vibrationNote = requiredElement<HTMLSpanElement>('#vibration-note');
const wakeLockNote = requiredElement<HTMLSpanElement>('#wake-lock-note');

const workoutFields: Record<keyof WorkoutConfig, HTMLInputElement> = {
  workSeconds: requiredElement<HTMLInputElement>('#workSeconds'),
  restSeconds: requiredElement<HTMLInputElement>('#restSeconds'),
  rounds: requiredElement<HTMLInputElement>('#rounds'),
  preparationSeconds: requiredElement<HTMLInputElement>('#preparationSeconds'),
  cooldownSeconds: requiredElement<HTMLInputElement>('#cooldownSeconds'),
};
const soundField = requiredElement<HTMLInputElement>('#soundEnabled');
const vibrationField = requiredElement<HTMLInputElement>('#vibrationEnabled');
const wakeLockField = requiredElement<HTMLInputElement>('#wakeLockEnabled');

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing required element: ${selector}`);
  return element;
}

function readPreferences(): { preferences: Preferences; notice: NoticeKey } {
  try {
    const stored = localStorage.getItem(PREFERENCES_KEY);
    if (!stored) {
      return {
        preferences: {
          ...structuredClone(DEFAULT_PREFERENCES),
          language: resolveInitialLanguage(undefined, navigator.language),
        },
        notice: '',
      };
    }

    const value: unknown = JSON.parse(stored);
    if (typeof value !== 'object' || value === null) {
      return {
        preferences: {
          ...structuredClone(DEFAULT_PREFERENCES),
          language: resolveInitialLanguage(undefined, navigator.language),
        },
        notice: 'notice.invalidPreferences',
      };
    }

    const saved = value as Record<string, unknown>;
    const workout = isWorkoutConfig(saved.workout) ? saved.workout : { ...DEFAULT_WORKOUT };
    const invalidWorkout = saved.workout !== undefined && !isWorkoutConfig(saved.workout);
    const language = resolveInitialLanguage(saved.language, navigator.language);

    return {
      preferences: {
        workout,
        soundEnabled:
          typeof saved.soundEnabled === 'boolean'
            ? saved.soundEnabled
            : DEFAULT_PREFERENCES.soundEnabled,
        vibrationEnabled:
          typeof saved.vibrationEnabled === 'boolean'
            ? saved.vibrationEnabled
            : DEFAULT_PREFERENCES.vibrationEnabled,
        wakeLockEnabled:
          typeof saved.wakeLockEnabled === 'boolean'
            ? saved.wakeLockEnabled
            : DEFAULT_PREFERENCES.wakeLockEnabled,
        language,
      },
      notice: invalidWorkout ? 'notice.invalidWorkout' : '',
    };
  } catch {
    return {
      preferences: {
        ...structuredClone(DEFAULT_PREFERENCES),
        language: resolveInitialLanguage(undefined, navigator.language),
      },
      notice: 'notice.storageUnavailable',
    };
  }
}

let preferences = readPreferences();
let currentLanguage = preferences.preferences.language;
let timer = new TabataTimer(preferences.preferences.workout);
let snapshot = timer.snapshot(Date.now());
let audioContext: AudioContext | null = null;
let wakeLock: WakeLockSentinel | null = null;
let ticker: number | undefined;
let lastAnnouncementKey = '';
let currentNotice: NoticeKey = '';

const languageButtons = [
  requiredElement<HTMLButtonElement>('#language-en'),
  requiredElement<HTMLButtonElement>('#language-de'),
];

function applyLanguage(language: Language): void {
  currentLanguage = language;
  preferences.preferences.language = language;
  document.documentElement.lang = language;

  for (const element of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const key = element.dataset.i18n as TranslationKey;
    element.textContent = t(language, key);
  }
  for (const element of document.querySelectorAll<HTMLElement>('[data-i18n-aria-label]')) {
    const key = element.dataset.i18nAriaLabel as TranslationKey;
    element.setAttribute('aria-label', t(language, key));
  }

  document.querySelector('.language-switch')?.setAttribute(
    'aria-label',
    t(language, 'language.label'),
  );
  for (const button of languageButtons) {
    const active = button.dataset.language === language;
    button.setAttribute('aria-pressed', String(active));
  }

  document.title = 'Tabata Timer';
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = t(language, 'meta.description');
  vibrationNote.textContent =
    typeof navigator.vibrate === 'function'
      ? t(language, 'alert.vibration.supported')
      : t(language, 'alert.vibration.unsupported');
  wakeLockNote.textContent =
    'wakeLock' in navigator && window.isSecureContext
      ? t(language, 'alert.wake.supported')
      : t(language, 'alert.wake.unsupported');
  lastAnnouncementKey = '';
  renderCurrent(false);
  showNotice(savePreferences() ? currentNotice : 'notice.preferenceSave');
}

function showNotice(key: NoticeKey): void {
  currentNotice = key;
  appNotice.textContent = key ? t(currentLanguage, key) : '';
}

function savePreferences(): boolean {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences.preferences));
    return true;
  } catch {
    return false;
  }
}

function formatTime(milliseconds: number): string {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function phaseName(phase: WorkoutPhase): string {
  const names: Record<WorkoutPhase, string> = {
    ready: t(currentLanguage, 'phase.ready'),
    preparation: t(currentLanguage, 'phase.preparation'),
    work: t(currentLanguage, 'phase.work'),
    rest: t(currentLanguage, 'phase.rest'),
    cooldown: t(currentLanguage, 'phase.cooldown'),
    complete: t(currentLanguage, 'phase.complete'),
  };
  return names[phase];
}

function updateAnnouncement(current: TimerSnapshot): void {
  const key = `${current.phase}:${current.round}:${current.status}`;
  if (key !== lastAnnouncementKey) {
    const detail = `${phaseName(current.phase)}. ${t(currentLanguage, 'announcement.round', {
      round: current.round,
      totalRounds: current.totalRounds,
    })}.`;
    const status =
      current.status === 'paused'
        ? ` ${t(currentLanguage, 'announcement.paused')}`
        : current.status === 'complete'
          ? ` ${t(currentLanguage, 'announcement.complete')}`
          : '';
    const announcement = `${detail}${status} ${t(currentLanguage, 'announcement.time', {
      time: formatTime(current.remainingMs),
    })}`;
    spokenStatus.textContent = announcement;
    lastAnnouncementKey = key;
  }
}

function render(current: TimerSnapshot): void {
  const phaseProgress =
    current.phaseDurationMs > 0
      ? Math.min(1, Math.max(0, 1 - current.remainingMs / current.phaseDurationMs))
      : 1;

  app.dataset.phase = current.phase;
  app.classList.toggle(
    'workout-active',
    current.status === 'running' || current.status === 'paused',
  );
  ring.style.setProperty('--timer-progress', `${phaseProgress * 100}%`);
  phaseLabel.textContent = phaseName(current.phase).toUpperCase();
  timeRemaining.textContent = formatTime(current.remainingMs);
  roundCount.innerHTML = `${t(currentLanguage, 'round')} ${String(current.round).padStart(2, '0')} <span>/</span> ${String(current.totalRounds).padStart(2, '0')}`;
  timerStatus.textContent =
    current.status === 'running'
      ? t(currentLanguage, 'status.motion')
      : current.status === 'idle'
        ? t(currentLanguage, 'status.ready')
        : current.status === 'paused'
          ? t(currentLanguage, 'status.paused')
          : t(currentLanguage, 'status.complete');
  timerStatus.dataset.status = current.status;

  if (current.phase === 'ready') {
    const { workSeconds, restSeconds } = preferences.preferences.workout;
    phaseCaption.innerHTML = `${t(currentLanguage, 'caption.ready.work', { work: workSeconds })} <span>·</span> ${t(currentLanguage, 'caption.ready.rest', { rest: restSeconds })}`;
  } else if (current.phase === 'preparation') {
    phaseCaption.textContent = t(currentLanguage, 'caption.preparation');
  } else if (current.phase === 'work') {
    phaseCaption.textContent = t(currentLanguage, 'caption.work');
  } else if (current.phase === 'rest') {
    phaseCaption.textContent = t(currentLanguage, 'caption.rest');
  } else if (current.phase === 'cooldown') {
    phaseCaption.textContent = t(currentLanguage, 'caption.cooldown');
  } else {
    phaseCaption.textContent = t(currentLanguage, 'caption.complete');
  }

  primaryAction.textContent =
    current.status === 'running'
      ? t(currentLanguage, 'action.pause')
      : current.status === 'paused'
        ? t(currentLanguage, 'action.resume')
        : current.status === 'complete'
          ? t(currentLanguage, 'action.startAgain')
          : t(currentLanguage, 'action.start');
  resetAction.disabled = current.status === 'idle';
  settingsFieldset.disabled = current.status === 'running' || current.status === 'paused';
  classicDefaults.disabled = current.status === 'running' || current.status === 'paused';
  updateAnnouncement(current);
}

function renderCurrent(playCue = true): TimerSnapshot {
  const previous = snapshot;
  snapshot = timer.snapshot(Date.now());
  render(snapshot);

  const phaseAdvanced = previous.phase !== snapshot.phase || previous.round !== snapshot.round;
  if (playCue && phaseAdvanced && !document.hidden) {
    if (snapshot.phase === 'complete') {
      playCompletionCue();
      vibrate([180, 90, 180]);
    } else if (snapshot.status === 'running') {
      playPhaseCue(snapshot.phase);
      vibrate([90]);
    }
  }

  if (snapshot.status === 'complete') {
    stopTicker();
    void releaseWakeLock();
  }
  return snapshot;
}

function startTicker(): void {
  stopTicker();
  ticker = window.setInterval(() => renderCurrent(), 200);
}

function stopTicker(): void {
  if (ticker !== undefined) window.clearInterval(ticker);
  ticker = undefined;
}

async function enableAudio(): Promise<void> {
  if (!preferences.preferences.soundEnabled) return;
  try {
    if (!audioContext) {
      const Context = window.AudioContext;
      if (!Context) {
        showNotice('notice.soundUnavailable');
        return;
      }
      audioContext = new Context();
    }
    if (audioContext.state === 'suspended') await audioContext.resume();
  } catch {
    showNotice('notice.soundStart');
  }
}

function playTone(frequency: number, when: number, duration: number, volume = 0.12): void {
  if (!audioContext || !preferences.preferences.soundEnabled) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(when);
  oscillator.stop(when + duration + 0.02);
}

function playPhaseCue(phase: WorkoutPhase): void {
  if (!audioContext || !preferences.preferences.soundEnabled) return;
  const frequency = phase === 'work' ? 780 : phase === 'rest' ? 510 : phase === 'cooldown' ? 650 : 590;
  const now = audioContext.currentTime;
  playTone(frequency, now, 0.22);
  if (phase === 'preparation') playTone(740, now + 0.28, 0.22);
}

function playCompletionCue(): void {
  if (!audioContext || !preferences.preferences.soundEnabled) return;
  const now = audioContext.currentTime;
  playTone(660, now, 0.2);
  playTone(830, now + 0.24, 0.2);
  playTone(1040, now + 0.48, 0.42, 0.15);
}

function vibrate(pattern: number | number[]): void {
  if (!preferences.preferences.vibrationEnabled || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    showNotice('notice.vibrationUnavailable');
  }
}

async function requestWakeLock(): Promise<void> {
  if (
    !preferences.preferences.wakeLockEnabled ||
    snapshot.status !== 'running' ||
    document.hidden ||
    wakeLock?.released
  ) {
    return;
  }

  const wakeLockApi = navigator.wakeLock;
  if (!wakeLockApi || !window.isSecureContext) return;

  try {
    const requestedLock = await wakeLockApi.request('screen');
    if (snapshot.status !== 'running' || !preferences.preferences.wakeLockEnabled || document.hidden) {
      await requestedLock.release();
      return;
    }
    wakeLock = requestedLock;
    const currentLock = requestedLock;
    currentLock.addEventListener('release', () => {
      if (wakeLock === currentLock) wakeLock = null;
    });
  } catch {
    showNotice('notice.wakeUnavailable');
  }
}

async function releaseWakeLock(): Promise<void> {
  const currentLock = wakeLock;
  wakeLock = null;
  if (!currentLock || currentLock.released) return;
  try {
    await currentLock.release();
  } catch {
    showNotice('notice.wakeRelease');
  }
}

function syncForm(): void {
  for (const [key, input] of Object.entries(workoutFields) as [keyof WorkoutConfig, HTMLInputElement][]) {
    input.value = String(preferences.preferences.workout[key]);
    input.removeAttribute('aria-invalid');
  }
  soundField.checked = preferences.preferences.soundEnabled;
  vibrationField.checked = preferences.preferences.vibrationEnabled;
  wakeLockField.checked = preferences.preferences.wakeLockEnabled;
}

function readWorkoutForm(): WorkoutConfig {
  return {
    workSeconds: Number(workoutFields.workSeconds.value),
    restSeconds: Number(workoutFields.restSeconds.value),
    rounds: Number(workoutFields.rounds.value),
    preparationSeconds: Number(workoutFields.preparationSeconds.value),
    cooldownSeconds: Number(workoutFields.cooldownSeconds.value),
  };
}

function updateWorkoutFromForm(): void {
  const workout = readWorkoutForm();
  if (!isWorkoutConfig(workout)) {
    for (const key of Object.keys(workoutFields) as (keyof WorkoutConfig)[]) {
      const field = workoutFields[key];
      const value = Number(field.value);
      const bounds = WORKOUT_LIMITS[key];
      const invalid =
        field.value.trim() === '' ||
        !Number.isInteger(value) ||
        value < bounds.min ||
        value > bounds.max;
      field.toggleAttribute('aria-invalid', invalid);
    }
    showNotice('notice.settingsValidation');
    return;
  }

  preferences.preferences.workout = workout;
  timer.setConfig(workout);
  showNotice(
    savePreferences()
      ? ''
      : 'notice.settingsSession',
  );
  renderCurrent(false);
}

function setClassicDefaults(): void {
  preferences.preferences.workout = { ...DEFAULT_WORKOUT };
  timer.setConfig(preferences.preferences.workout);
  syncForm();
  showNotice(
    savePreferences()
      ? 'notice.classicRestored'
      : 'notice.classicSession',
  );
  renderCurrent(false);
}

async function handlePrimaryAction(): Promise<void> {
  if (snapshot.status === 'running') {
    timer.pause(Date.now());
    renderCurrent(false);
    stopTicker();
    await releaseWakeLock();
    return;
  }

  if (snapshot.status === 'paused') {
    await enableAudio();
    timer.resume(Date.now());
  } else {
    await enableAudio();
    timer.start(Date.now());
  }

  showNotice('');
  const current = renderCurrent();
  if (current.status === 'running') {
    startTicker();
    void requestWakeLock();
  }
}

function handleReset(): void {
  const inProgress = snapshot.status === 'running' || snapshot.status === 'paused';
  if (inProgress && !window.confirm(t(currentLanguage, 'confirm.reset'))) return;

  timer.reset();
  stopTicker();
  vibrate(0);
  void releaseWakeLock();
  showNotice('');
  renderCurrent(false);
}

primaryAction.addEventListener('click', () => void handlePrimaryAction());
resetAction.addEventListener('click', handleReset);
classicDefaults.addEventListener('click', setClassicDefaults);
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    const language = button.dataset.language;
    if (language === 'en' || language === 'de') applyLanguage(language);
  });
}

for (const input of Object.values(workoutFields)) {
  input.addEventListener('change', updateWorkoutFromForm);
}

soundField.addEventListener('change', () => {
  preferences.preferences.soundEnabled = soundField.checked;
  showNotice(savePreferences() ? '' : 'notice.preferenceSave');
});

vibrationField.addEventListener('change', () => {
  preferences.preferences.vibrationEnabled = vibrationField.checked;
  showNotice(savePreferences() ? '' : 'notice.preferenceSave');
});

wakeLockField.addEventListener('change', () => {
  preferences.preferences.wakeLockEnabled = wakeLockField.checked;
  const saved = savePreferences();
  if (wakeLockField.checked && snapshot.status === 'running') {
    void requestWakeLock();
  } else {
    void releaseWakeLock();
  }
  showNotice(saved ? '' : 'notice.preferenceSave');
});

settingsForm.addEventListener('submit', (event) => event.preventDefault());

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (audioContext?.state === 'suspended' && preferences.preferences.soundEnabled) {
    void audioContext.resume().catch(() =>
      showNotice('notice.soundResume'),
    );
  }
  renderCurrent();
  if (snapshot.status === 'running') void requestWakeLock();
});

syncForm();
vibrationField.disabled = typeof navigator.vibrate !== 'function';
applyLanguage(currentLanguage);
showNotice(preferences.notice);
render(snapshot);
