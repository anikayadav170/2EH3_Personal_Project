import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PLATES, IMAGE_W, IMAGE_H, placeLabel } from '../data.js';
import Greeting from './Greeting.jsx';

const pct = (value, total) => `${(value / total) * 100}%`;

// Coeur is shown exactly as drawn (one full-body image). Each body plate is a
// separate, invisible button laid over the image. Inside each button is a
// placeholder slot for that plate's own image, to be added later in data.js.
export default function Robot({ selected, onToggle, showOutlines, showGreeting, onGreetingDone }) {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState(null);

  return (
    <div className="robot-card">
      <div className="robot-stage" style={{ aspectRatio: `${IMAGE_W} / ${IMAGE_H}` }}>
        <img className="robot-image" src="coeur.png" alt={t('robot.alt')} draggable="false" />

        {PLATES.map((plate) => {
          const isSelected = selected.includes(plate.id);
          return (
            <button
              key={plate.id}
              type="button"
              className={[
                'plate',
                isSelected && 'is-selected',
                showOutlines && 'show-outline',
              ].filter(Boolean).join(' ')}
              style={{
                left: pct(plate.x, IMAGE_W),
                top: pct(plate.y, IMAGE_H),
                width: pct(plate.w, IMAGE_W),
                height: pct(plate.h, IMAGE_H),
              }}
              aria-label={t('robot.plateLabel', { place: placeLabel(t, plate.id) })}
              aria-pressed={isSelected}
              onClick={() => onToggle(plate.id)}
              onMouseEnter={() => setHovered(plate.id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(plate.id)}
              onBlur={() => setHovered(null)}
            >
              {plate.image ? (
                <img className="plate-image" src={plate.image} alt="" draggable="false" />
              ) : (
                <span className="plate-placeholder" aria-hidden="true" />
              )}
            </button>
          );
        })}

        <span className="side-label side-label--right" aria-hidden="true">{t('robot.rightShort')}</span>
        <span className="side-label side-label--left" aria-hidden="true">{t('robot.leftShort')}</span>

        {showGreeting && <Greeting onDone={onGreetingDone} />}
      </div>

      <p className={`robot-caption ${hovered ? 'is-part' : ''}`} aria-live="polite">
        {hovered ? placeLabel(t, hovered) : t('robot.caption')}
      </p>
    </div>
  );
}
