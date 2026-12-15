import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PLATES, SENSATION_IDS, placeLabel } from '../data.js';

// Lower-case and drop accents, so "epaule" finds "épaule" and "Wrist" finds "wrist".
function normalize(text, language) {
  return text.toLocaleLowerCase(language).normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();
}

// "Search keyword…" – type a body part ("wrist", "stomach") or a feeling
// ("burning", "pins and needles") instead of clicking. Search words come from
// the current language's locale file.
export default function SearchBox({ onPickLocation, onPickSensation }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const searching = open && query.trim().length >= 2;

  // Everything searchable in the current language, built once per language.
  const index = useMemo(() => {
    const entry = (type, id, text, keywords) => ({
      type, id, text,
      terms: [text, ...keywords].map((k) => normalize(k, language)),
    });
    return [
      ...PLATES.map((p) =>
        entry('place', p.id, placeLabel(t, p.id), t(`places.${p.id}.keywords`, { returnObjects: true }))),
      ...SENSATION_IDS.map((id) =>
        entry('feeling', id, t(`sensations.${id}.text`), t(`sensations.${id}.keywords`, { returnObjects: true }))),
    ];
  }, [t, language]);

  const q = normalize(query, language);
  const results = searching
    ? index.filter((item) => item.terms.some((term) => term.includes(q) || q.includes(term))).slice(0, 8)
    : [];

  function pick(result) {
    if (result.type === 'place') onPickLocation(result.id);
    else onPickSensation(result.id);
    setQuery('');
    setActive(0);
  }

  function onKeyDown(e) {
    if (!results.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % results.length); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + results.length) % results.length); }
    if (e.key === 'Enter') { e.preventDefault(); pick(results[active]); }
    if (e.key === 'Escape') setQuery('');
  }

  return (
    <div className="search">
      <div className="search-box">
        <svg className="search-icon" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="13" cy="13" r="10" fill="var(--navy)" />
          <circle cx="13" cy="13" r="6" fill="var(--grey)" />
          <line x1="21" y1="21" x2="28" y2="28" stroke="var(--navy)" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          placeholder={t('search.placeholder')}
          aria-label={t('search.label')}
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={results.length ? `search-${active}` : undefined}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        />
      </div>

      {searching && (
        <ul id="search-results" className="search-results" role="listbox">
          {results.length === 0 && <li className="search-empty">{t('search.noMatches')}</li>}
          {results.map((r, i) => (
            <li
              key={`${r.type}-${r.id}`}
              id={`search-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : ''}
              onMouseDown={(e) => { e.preventDefault(); pick(r); }}
              onMouseEnter={() => setActive(i)}
            >
              <span className={`search-type search-type--${r.type}`}>
                {r.type === 'place' ? t('search.typePlace') : t('search.typeFeeling')}
              </span>{' '}
              {r.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
