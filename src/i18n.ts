export type Language = 'en' | 'de';

const translations = {
  en: {
    'language.label': 'Language',
    'controls.label': 'Workout controls',
    'meta.description': 'A simple, configurable Tabata interval timer that runs in your browser.',
    'home.label': 'Tabata Timer home',
    'top.tag': 'INTERVAL TRAINING / 01',
    'eyebrow.training': 'TRAINING SESSION',
    'title.workout': 'Your workout',
    'eyebrow.settings': 'BEFORE YOU BEGIN',
    'title.settings': 'Workout settings',
    'classic.restore': 'Restore classic',
    'field.work': 'Work',
    'field.rest': 'Rest',
    'field.rounds': 'Rounds',
    'field.prepare': 'Prepare',
    'field.cooldown': 'Cooldown',
    'unit.sec': 'sec',
    'unit.total': 'total',
    'alerts.legend': 'Workout timing and alerts',
    'alert.sounds': 'Phase sounds',
    'alert.sounds.hint': 'A tone at each transition',
    'alert.vibration': 'Vibration',
    'alert.vibration.supported': 'A short pulse at phase changes',
    'alert.vibration.unsupported': 'Not supported by this browser',
    'alert.wake': 'Keep screen awake',
    'alert.wake.supported': 'While a workout is running',
    'alert.wake.unsupported': 'Requires a supported secure browser',
    'browser.summary': 'Browser behavior',
    'browser.text':
      'Sound begins after you press Start. Vibration and screen wake are browser-dependent; wake lock needs a secure connection and can be released by your device. If the page is suspended, the timer catches up when you return, but missed background cues cannot be guaranteed.',
    'footer.account': 'NO ACCOUNT · SETTINGS STAY ON THIS DEVICE',
    'footer.repeat': 'WORK / REST / REPEAT',
    'unit.time': 'MIN : SEC',
    'phase.ready': 'Ready',
    'phase.preparation': 'Preparation',
    'phase.work': 'Work',
    'phase.rest': 'Rest',
    'phase.cooldown': 'Cooldown',
    'phase.complete': 'Complete',
    'status.motion': 'IN MOTION',
    'status.ready': 'READY',
    'status.paused': 'PAUSED',
    'status.complete': 'COMPLETE',
    'caption.ready.work': '{work} SEC WORK',
    'caption.ready.rest': '{rest} SEC REST',
    'caption.preparation': 'Get into position',
    'caption.work': 'Work interval',
    'caption.rest': 'Rest interval',
    'caption.cooldown': 'Ease out',
    'caption.complete': 'Session complete',
    'action.pause': 'Pause workout',
    'action.resume': 'Resume workout',
    'action.startAgain': 'Start again',
    'action.start': 'Start workout',
    'action.reset': 'Reset',
    'round': 'ROUND',
    'announcement.round': 'Round {round} of {totalRounds}',
    'announcement.paused': 'Paused.',
    'announcement.complete': 'Workout complete.',
    'announcement.time': 'Time remaining {time}.',
    'notice.invalidPreferences':
      'Saved preferences were invalid. Classic settings have been restored.',
    'notice.invalidWorkout':
      'Saved workout values were invalid. Classic timings have been restored.',
    'notice.storageUnavailable':
      'Local storage is unavailable. Settings will not persist on this device.',
    'notice.settingsValidation':
      'Use whole numbers within the limits shown for each setting.',
    'notice.settingsSession':
      'Settings are available for this session, but could not be saved on this device.',
    'notice.classicRestored':
      'Classic Tabata timings restored. Alert preferences were left unchanged.',
    'notice.classicSession':
      'Classic timings restored for this session, but could not be saved on this device.',
    'notice.preferenceSave': 'This preference could not be saved on this device.',
    'notice.soundUnavailable': 'Sound is not available in this browser.',
    'notice.soundStart': 'Sound could not start. Check your browser audio settings.',
    'notice.soundResume': 'Sound could not resume after returning to the app.',
    'notice.vibrationUnavailable': 'Vibration is unavailable on this device.',
    'notice.wakeUnavailable':
      'The screen could not be kept awake. You may need to adjust your device display settings.',
    'notice.wakeRelease': 'The screen wake lock could not be released by the browser.',
    'confirm.reset': 'Reset this workout and lose its current progress?',
  },
  de: {
    'language.label': 'Sprache',
    'controls.label': 'Workout-Steuerung',
    'meta.description': 'Ein einfacher, konfigurierbarer Tabata-Intervalltimer für deinen Browser.',
    'home.label': 'Tabata-Timer Startseite',
    'top.tag': 'INTERVALLTRAINING / 01',
    'eyebrow.training': 'TRAININGSEINHEIT',
    'title.workout': 'Dein Workout',
    'eyebrow.settings': 'VOR DEM START',
    'title.settings': 'Workout-Einstellungen',
    'classic.restore': 'Klassik wiederherstellen',
    'field.work': 'Arbeit',
    'field.rest': 'Pause',
    'field.rounds': 'Runden',
    'field.prepare': 'Vorbereitung',
    'field.cooldown': 'Ausklang',
    'unit.sec': 'Sek.',
    'unit.total': 'gesamt',
    'alerts.legend': 'Workout-Dauer und Signale',
    'alert.sounds': 'Phasentöne',
    'alert.sounds.hint': 'Ein Ton bei jedem Wechsel',
    'alert.vibration': 'Vibration',
    'alert.vibration.supported': 'Ein kurzer Impuls bei Phasenwechseln',
    'alert.vibration.unsupported': 'Von diesem Browser nicht unterstützt',
    'alert.wake': 'Bildschirm aktiv halten',
    'alert.wake.supported': 'Während ein Workout läuft',
    'alert.wake.unsupported': 'Benötigt einen unterstützten sicheren Browser',
    'browser.summary': 'Browser-Verhalten',
    'browser.text':
      'Der Ton beginnt, nachdem du Start drückst. Vibration und Bildschirmaktivierung hängen vom Browser ab; Wake Lock benötigt eine sichere Verbindung und kann vom Gerät beendet werden. Wenn die Seite pausiert wird, holt der Timer beim Zurückkehren den Stand auf; verpasste Hintergrundsignale können nicht garantiert werden.',
    'footer.account': 'OHNE KONTO · EINSTELLUNGEN BLEIBEN AUF DIESEM GERÄT',
    'footer.repeat': 'ARBEIT / PAUSE / WIEDERHOLEN',
    'unit.time': 'MIN : SEK',
    'phase.ready': 'Bereit',
    'phase.preparation': 'Vorbereitung',
    'phase.work': 'Arbeit',
    'phase.rest': 'Pause',
    'phase.cooldown': 'Ausklang',
    'phase.complete': 'Fertig',
    'status.motion': 'IN BEWEGUNG',
    'status.ready': 'BEREIT',
    'status.paused': 'PAUSIERT',
    'status.complete': 'FERTIG',
    'caption.ready.work': '{work} SEK. ARBEIT',
    'caption.ready.rest': '{rest} SEK. PAUSE',
    'caption.preparation': 'In Position gehen',
    'caption.work': 'Arbeitsintervall',
    'caption.rest': 'Pause',
    'caption.cooldown': 'Langsam auslaufen',
    'caption.complete': 'Einheit abgeschlossen',
    'action.pause': 'Workout pausieren',
    'action.resume': 'Workout fortsetzen',
    'action.startAgain': 'Erneut starten',
    'action.start': 'Workout starten',
    'action.reset': 'Zurücksetzen',
    'round': 'RUNDE',
    'announcement.round': 'Runde {round} von {totalRounds}',
    'announcement.paused': 'Pausiert.',
    'announcement.complete': 'Workout abgeschlossen.',
    'announcement.time': 'Verbleibende Zeit {time}.',
    'notice.invalidPreferences':
      'Gespeicherte Einstellungen waren ungültig. Die klassischen Einstellungen wurden wiederhergestellt.',
    'notice.invalidWorkout':
      'Gespeicherte Workout-Werte waren ungültig. Die klassischen Zeiten wurden wiederhergestellt.',
    'notice.storageUnavailable':
      'Der lokale Speicher ist nicht verfügbar. Einstellungen bleiben auf diesem Gerät nicht erhalten.',
    'notice.settingsValidation':
      'Verwende ganze Zahlen innerhalb der für jede Einstellung angezeigten Grenzen.',
    'notice.settingsSession':
      'Die Einstellungen gelten für diese Sitzung, konnten aber nicht auf diesem Gerät gespeichert werden.',
    'notice.classicRestored':
      'Klassische Tabata-Zeiten wiederhergestellt. Die Signal-Einstellungen bleiben unverändert.',
    'notice.classicSession':
      'Klassische Zeiten für diese Sitzung wiederhergestellt, konnten aber nicht auf diesem Gerät gespeichert werden.',
    'notice.preferenceSave': 'Diese Einstellung konnte nicht auf diesem Gerät gespeichert werden.',
    'notice.soundUnavailable': 'Ton ist in diesem Browser nicht verfügbar.',
    'notice.soundStart': 'Der Ton konnte nicht gestartet werden. Prüfe die Audio-Einstellungen deines Browsers.',
    'notice.soundResume': 'Der Ton konnte nach der Rückkehr zur App nicht fortgesetzt werden.',
    'notice.vibrationUnavailable': 'Vibration ist auf diesem Gerät nicht verfügbar.',
    'notice.wakeUnavailable':
      'Der Bildschirm konnte nicht aktiv gehalten werden. Passe gegebenenfalls die Anzeigeeinstellungen deines Geräts an.',
    'notice.wakeRelease': 'Die Bildschirmaktivierung konnte vom Browser nicht beendet werden.',
    'confirm.reset': 'Dieses Workout zurücksetzen und den aktuellen Fortschritt verlieren?',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'de';
}

export function resolveBrowserLanguage(browserLanguage: string | undefined): Language {
  return browserLanguage?.toLowerCase().startsWith('de') ? 'de'
    : browserLanguage?.toLowerCase().startsWith('en') ? 'en'
    : 'en';
}

export function resolveInitialLanguage(
  savedLanguage: unknown,
  browserLanguage: string | undefined,
): Language {
  return isLanguage(savedLanguage) ? savedLanguage : resolveBrowserLanguage(browserLanguage);
}

export function t(
  language: Language,
  key: TranslationKey,
  values: Record<string, string | number> = {},
): string {
  let text: string = translations[language][key];
  for (const [name, value] of Object.entries(values)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}
