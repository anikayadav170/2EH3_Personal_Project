import { Trans, useTranslation } from 'react-i18next';
import PillSelect from './PillSelect.jsx';
import {
  DETAIL_KINDS, isOther, optionsFor, placeLabel, placesInSentence, severityHintKey,
} from '../data.js';

// The "I feel…" card. The sentence grows as the person adds information, and
// every word in a coloured pill is one they chose or typed.
//
// Sentences come from the locale files with tags such as <feeling/> marking
// where each dropdown goes, so every language can use its own word order.
export default function SentenceCard({ state, setSensation, toggleLocation, setDetail, removeDetail }) {
  const { t, i18n } = useTranslation();
  const { sensation, locations, details } = state;
  const shown = DETAIL_KINDS.filter((kind) => kind in details);
  const available = DETAIL_KINDS.filter((kind) => !(kind in details));

  const startValue = (kind) => (kind === 'worse' || kind === 'better' ? [] : kind === 'other' ? '' : null);

  const places = locations.length === 0 ? (
    <span className="location is-empty">{t('sentence.placesEmpty')}</span>
  ) : (
    <span className="location">
      {t('sentence.placesFilled', { places: placesInSentence(t, locations, i18n.language) })}
    </span>
  );

  return (
    <section className="sentence-card" aria-labelledby="sentence-title">
      <h2 id="sentence-title" className="sentence-header">{t('sentence.header')}</h2>

      <div className="sentence-body">
        <p className="sentence-line">
          <Trans
            i18nKey="sentence.main"
            components={{
              feeling: (
                <PillSelect
                  label={t('sentence.feelingLabel')}
                  value={sensation}
                  options={optionsFor(t, 'sensation')}
                  placeholder={t('sentence.chooseFeeling')}
                  onChange={setSensation}
                />
              ),
              places,
            }}
          />
        </p>

        {locations.length > 0 && (
          <ul className="location-chips" aria-label={t('sentence.chosenPlaces')}>
            {locations.map((id) => (
              <li key={id}>
                <button type="button" className="chip" onClick={() => toggleLocation(id)}>
                  {placeLabel(t, id)}
                  <span aria-hidden="true"> ×</span>
                  <span className="visually-hidden"> {t('sentence.remove')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {shown.map((kind) => (
          <DetailLine
            key={kind}
            kind={kind}
            value={details[kind]}
            onChange={(v) => setDetail(kind, v)}
            onRemove={() => removeDetail(kind)}
          />
        ))}
      </div>

      {available.length > 0 && (
        <div className="add-details">
          <p className="add-details-title">{t('sentence.additionalOptions')}</p>
          <div className="add-details-buttons">
            {available.map((kind) => (
              <button key={kind} type="button" className="add-button" onClick={() => setDetail(kind, startValue(kind))}>
                + {t(`detailKinds.${kind}`)}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function DetailLine({ kind, value, onChange, onRemove }) {
  const { t } = useTranslation();
  let content;

  switch (kind) {
    case 'severity': {
      const hint = value != null && !isOther(value)
        ? <span className="hint">{t('sentence.severityHint', { hint: t(`severityHints.${severityHintKey(value)}`) })}</span>
        : <></>;
      content = (
        <Trans
          i18nKey="sentence.severity"
          components={{
            value: (
              <PillSelect
                label={t('sentence.severityLabel')}
                value={value}
                options={optionsFor(t, 'severity')}
                placeholder={t('sentence.severityPlaceholder')}
                tone="blue"
                onChange={onChange}
                renderOption={(o) => t('sentence.severityOption', { value: o.text, hint: o.hint })}
              />
            ),
            hint,
          }}
        />
      );
      break;
    }
    case 'onset':
      content = (
        <Trans
          i18nKey="sentence.onset"
          components={{
            value: (
              <PillSelect
                label={t('sentence.onsetLabel')}
                value={value}
                options={optionsFor(t, 'onset')}
                placeholder={t('sentence.onsetPlaceholder')}
                tone="blue"
                onChange={onChange}
              />
            ),
          }}
        />
      );
      break;
    case 'worse':
    case 'better':
      content = (
        <Trans
          i18nKey={`sentence.${kind}`}
          components={{ items: <TriggerList kind={kind} value={value} onChange={onChange} /> }}
        />
      );
      break;
    case 'other':
      content = (
        <label className="notes">
          <span className="visually-hidden">{t('sentence.otherLabel')}</span>
          <textarea
            value={value}
            rows={4}
            placeholder={t('sentence.otherPlaceholder')}
            autoFocus
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
      );
      break;
    default:
      content = null;
  }

  return (
    <div className="sentence-line detail-line">
      <div className="detail-content">{content}</div>
      <button type="button" className="remove-detail" onClick={onRemove} aria-label={t('sentence.removeLine')}>
        ×
      </button>
    </div>
  );
}

// Chips for "what makes it worse / better", plus the "+ add" dropdown.
function TriggerList({ kind, value, onChange }) {
  const { t } = useTranslation();
  const options = optionsFor(t, 'trigger');
  const textFor = (id) => options.find((o) => o.id === id).text;

  return (
    <>
      {value.map((item, i) =>
        isOther(item) ? (
          <span key={i} className="chip chip--inline chip--custom">
            <input
              type="text"
              value={item.other}
              placeholder={t('pill.typeHere')}
              aria-label={t(kind === 'worse' ? 'sentence.otherWorseLabel' : 'sentence.otherBetterLabel')}
              size={Math.max(item.other.length, 9) + 1}
              autoFocus={item.other === ''}
              onChange={(e) => onChange(value.map((v, j) => (j === i ? { other: e.target.value } : v)))}
            />
            <button type="button" aria-label={t('sentence.remove')} onClick={() => onChange(value.filter((_, j) => j !== i))}>
              ×
            </button>
          </span>
        ) : (
          <button key={item} type="button" className="chip chip--inline" onClick={() => onChange(value.filter((v) => v !== item))}>
            {textFor(item)}
            <span aria-hidden="true"> ×</span>
            <span className="visually-hidden"> {t('sentence.remove')}</span>
          </button>
        )
      )}
      <PillSelect
        label={t(kind === 'worse' ? 'sentence.addWorseLabel' : 'sentence.addBetterLabel')}
        value={null}
        options={options.filter((o) => !value.includes(o.id))}
        placeholder={t('pill.add')}
        tone="blue"
        onChange={(v) => v && onChange([...value, v])}
      />
    </>
  );
}
