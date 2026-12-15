// ---------------------------------------------------------------------------
// Structure only: no words shown to the user live in this file.
// Every id below has its text in src/i18n/locales/<language>.json.
// ---------------------------------------------------------------------------
import { formatList } from './i18n/index.js';

// ---------------------------------------------------------------------------
// Coeur's body plates
// ---------------------------------------------------------------------------
// Coordinates are in pixels on the original coeur.png (1200 x 1800).
// They are turned into percentages at render time, so the plates stay lined
// up at any screen size. Text for each plate: "places.<id>" in the locales.
//
// "image" is a placeholder slot: leave it null for now. Later, drop a PNG of a
// single plate into /public/plates/ and set e.g. image: 'plates/left-forearm.png'.
//
// Left / right are from Coeur's point of view (the way a clinician reads a
// body chart), so Coeur's RIGHT arm is on the viewer's LEFT.
export const IMAGE_W = 1200;
export const IMAGE_H = 1800;

const centre = [
  { id: 'head', x: 450, y: 95, w: 300, h: 320 },
  { id: 'neck', x: 555, y: 415, w: 95, h: 50 },
  { id: 'chest', x: 480, y: 465, w: 240, h: 195 },
  { id: 'abdomen', x: 475, y: 660, w: 250, h: 170 },
  { id: 'pelvis', x: 430, y: 830, w: 340, h: 135 },
];

// Defined once for Coeur's right side (viewer's left), then mirrored.
const rightSide = [
  { part: 'upper-arm', x: 335, y: 450, w: 145, h: 245 },
  { part: 'forearm', x: 265, y: 660, w: 135, h: 205 },
  { part: 'hand', x: 205, y: 820, w: 115, h: 215 },
  { part: 'thigh', x: 405, y: 965, w: 190, h: 135 },
  { part: 'knee', x: 405, y: 1100, w: 155, h: 115 },
  { part: 'shin', x: 400, y: 1215, w: 150, h: 270 },
  { part: 'foot', x: 390, y: 1485, w: 145, h: 180 },
];

const sided = rightSide.flatMap(({ part, ...box }) => [
  { ...box, id: `right-${part}` },
  { ...box, id: `left-${part}`, x: IMAGE_W - box.x - box.w },
]);

export const PLATES = [...centre, ...sided].map((p) => ({ image: null, ...p }));

// ---------------------------------------------------------------------------
// Choices the user picks from (text: "sensations.<id>", "onset.<id>", …).
// Nothing is ever written for them: the sentence is only built from these
// choices and their own typed words.
// ---------------------------------------------------------------------------
export const SENSATION_IDS = [
  'stabbing', 'sharp', 'dull', 'throbbing', 'burning', 'pressure', 'cramping',
  'tingling', 'numbness', 'stiffness', 'weakness', 'itching', 'swelling',
];

export const SEVERITY_IDS = Array.from({ length: 11 }, (_, n) => String(n));

export function severityHintKey(id) {
  const n = Number(id);
  if (n === 0) return 'none';
  if (n <= 3) return 'mild';
  if (n <= 6) return 'moderate';
  if (n <= 9) return 'severe';
  return 'worst';
}

export const ONSET_IDS = ['today', 'yesterday', 'days', 'week', 'weeks', 'months', 'year'];

export const TRIGGER_IDS = [
  'moving', 'resting', 'walking', 'standing', 'sitting', 'lying', 'eating',
  'breathing', 'touching', 'night', 'morning', 'heat', 'cold', 'medication',
];

// Extra details, loosely following the OPQRST history clinicians use.
export const DETAIL_KINDS = ['severity', 'onset', 'worse', 'better', 'other'];

// ---------------------------------------------------------------------------
// Turning ids into words for the current language.
// ---------------------------------------------------------------------------
// Any dropdown can hold the person's own words instead of a listed option.
// Those are stored as { other: 'what they typed' }, never translated.
export const OTHER = '__other__';
export const isOther = (value) => value != null && typeof value === 'object' && 'other' in value;

export const placeLabel = (t, id) => t(`places.${id}.label`);

export function optionsFor(t, kind) {
  switch (kind) {
    case 'sensation':
      return SENSATION_IDS.map((id) => ({ id, text: t(`sensations.${id}.text`) }));
    case 'severity':
      return SEVERITY_IDS.map((id) => ({ id, text: id, hint: t(`severityHints.${severityHintKey(id)}`) }));
    case 'onset':
      return ONSET_IDS.map((id) => ({ id, text: t(`onset.${id}`) }));
    case 'trigger':
      return TRIGGER_IDS.map((id) => ({ id, text: t(`triggers.${id}`) }));
    default:
      return [];
  }
}

// The words for a dropdown value, whether listed or typed.
export function textOf(t, kind, value) {
  if (value == null) return '';
  if (isOther(value)) return value.other.trim();
  return optionsFor(t, kind).find((o) => o.id === value)?.text ?? '';
}

// The chosen places as they read inside a sentence, joined the way the
// current language joins lists ("left hand" → "ma main gauche", etc.).
export function placesInSentence(t, ids, language) {
  return formatList(ids.map((id) => t(`places.${id}.inSentence`)), language);
}

// Plain-text version of the sentence, used by Export.
export function buildSummary(t, language, state) {
  const { sensation, locations, details } = state;
  const lines = [];
  const feeling = textOf(t, 'sensation', sensation);
  const places = placesInSentence(t, locations, language);

  if (feeling || places) {
    lines.push(t('summary.main', {
      feeling: feeling || t('summary.feelingMissing'),
      places: places || t('summary.placesMissing'),
    }));
  }

  const severity = textOf(t, 'severity', details.severity);
  if (severity) {
    const hint = isOther(details.severity)
      ? ''
      : t('sentence.severityHint', { hint: t(`severityHints.${severityHintKey(details.severity)}`) });
    lines.push(t('summary.severity', { value: severity, hint }));
  }

  const onset = textOf(t, 'onset', details.onset);
  if (onset) lines.push(t('summary.onset', { value: onset }));

  for (const kind of ['worse', 'better']) {
    const items = (details[kind] ?? []).map((v) => textOf(t, 'trigger', v)).filter(Boolean);
    if (items.length) lines.push(t(`summary.${kind}`, { items: items.join(', ') }));
  }

  if (details.other?.trim()) lines.push(details.other.trim());
  return lines.join('\n');
}
