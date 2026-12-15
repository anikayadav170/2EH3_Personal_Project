// ---------------------------------------------------------------------------
// Localization setup (i18next + react-i18next)
// ---------------------------------------------------------------------------
// All words shown to the user live in ./locales/<language>.json. The code only
// ever refers to them by key, e.g. t('settings.title').
//
// To add a language, see "Adding a language" in README.md. In short:
//   1. copy locales/en.json to locales/<code>.json and translate the values
//   2. import it below and add it to LANGUAGES
//   3. run `npm run check-locales`
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import fr from './locales/fr.json';

// `name` is written in the language itself, so people can find their own
// language even when the page is in another one. `dir` is 'rtl' for
// right-to-left languages such as Arabic or Hebrew.
export const LANGUAGES = [
  { code: 'en', name: 'English', dir: 'ltr', messages: en },
  { code: 'fr', name: 'Français', dir: 'ltr', messages: fr },
];

export const DEFAULT_LANGUAGE = 'en';

// Start in the browser's preferred language if we support it. Nothing is
// stored, matching the "nothing is saved" promise on the page.
function detectLanguage() {
  const supported = LANGUAGES.map((l) => l.code);
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag?.toLowerCase().split('-')[0];
    if (supported.includes(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

// Keep the <html> element and tab title in step with the language, for
// screen readers, browser translation tools and correct hyphenation.
function applyToDocument(code) {
  const language = LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
  document.documentElement.lang = language.code;
  document.documentElement.dir = language.dir;
  document.title = i18n.t('app.title');
}

i18n.on('languageChanged', applyToDocument);

i18n.use(initReactI18next).init({
  resources: Object.fromEntries(LANGUAGES.map((l) => [l.code, { translation: l.messages }])),
  lng: detectLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false }, // React already escapes text
  returnNull: false,
});

applyToDocument(i18n.language);

// Joins a list the way each language does it: "a, b, and c" / "a, b et c".
export function formatList(items, language = i18n.language) {
  return new Intl.ListFormat(language, { style: 'long', type: 'conjunction' }).format(items);
}

// Today's date written the way each language does it.
export function formatToday(language = i18n.language) {
  return new Date().toLocaleDateString(language, { year: 'numeric', month: 'long', day: 'numeric' });
}

export default i18n;
