import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { OTHER, isOther } from '../data.js';

// A pill-shaped dropdown, like "STABBING PAIN ⌄" in the mockup.
// It's a real <select> laid invisibly over the pill, so it works with the
// keyboard, screen readers and phone pickers for free.
//
// Every dropdown ends with "Other (type your own)". Choosing it turns the pill
// into a text box, and the value becomes { other: 'what they typed' }.
// The chevron stays a dropdown, so they can switch back to a listed option.
export default function PillSelect({ value, options, placeholder, onChange, label, tone = 'red', renderOption }) {
  const { t } = useTranslation();
  const custom = isOther(value);
  const current = custom ? null : options.find((o) => o.id === value);
  const inputRef = useRef(null);
  const wasCustom = useRef(custom);

  // Put the cursor in the text box as soon as "Other" is chosen.
  useEffect(() => {
    if (custom && !wasCustom.current) inputRef.current?.focus();
    wasCustom.current = custom;
  }, [custom]);

  function handleSelect(e) {
    const id = e.target.value;
    if (id === OTHER) onChange({ other: '' });
    else onChange(id || null);
  }

  const select = (
    <select aria-label={label} value={custom ? OTHER : value ?? ''} onChange={handleSelect}>
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => (
        <option key={o.id} value={o.id}>{renderOption ? renderOption(o) : o.text}</option>
      ))}
      <option value={OTHER}>{t('pill.other')}</option>
    </select>
  );

  if (custom) {
    const typePlaceholder = t('pill.typeHere');
    return (
      <span className={`pill pill--${tone} pill--custom`}>
        <input
          ref={inputRef}
          className="pill-input"
          type="text"
          value={value.other}
          placeholder={typePlaceholder}
          aria-label={t('pill.ownWords', { label })}
          size={Math.max(value.other.length, typePlaceholder.length) + 1}
          onChange={(e) => onChange({ other: e.target.value })}
        />
        <span className="pill-chevron-select">
          <Chevron />
          {select}
        </span>
      </span>
    );
  }

  return (
    <span className={`pill pill--${tone} ${current ? '' : 'is-empty'}`}>
      <span className="pill-text">{current ? current.text : placeholder}</span>
      <Chevron />
      {select}
    </span>
  );
}

export function Chevron() {
  return (
    <svg className="chevron" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
