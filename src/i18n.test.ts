import { describe, expect, it } from 'vitest';
import { resolveBrowserLanguage, resolveInitialLanguage, t } from './i18n';

describe('language selection', () => {
  it('uses English and German browser-language prefixes', () => {
    expect(resolveBrowserLanguage('de-DE')).toBe('de');
    expect(resolveBrowserLanguage('en-US')).toBe('en');
  });

  it('falls back to English for unsupported browser languages', () => {
    expect(resolveBrowserLanguage('fr-FR')).toBe('en');
    expect(resolveBrowserLanguage(undefined)).toBe('en');
  });

  it('prefers a valid locally saved language', () => {
    expect(resolveInitialLanguage('de', 'en-US')).toBe('de');
    expect(resolveInitialLanguage('en', 'de-DE')).toBe('en');
  });

  it('uses the browser language when no valid saved selection exists', () => {
    expect(resolveInitialLanguage(undefined, 'de-AT')).toBe('de');
    expect(resolveInitialLanguage('fr', 'fr-FR')).toBe('en');
  });

  it('provides translated interface copy', () => {
    expect(t('de', 'action.start')).toBe('Workout starten');
    expect(t('en', 'caption.ready.work', { work: 20 })).toBe('20 SEC WORK');
  });
});
