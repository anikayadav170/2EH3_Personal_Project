import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const SHOW_FOR_MS = 10_000;
const FADE_MS = 600; // keep in step with .greeting-wrap transition in styles.css

// Coeur's speech bubble, shown every time the page loads. Fades in, stays for
// 10 seconds, then fades out. The × fades it out straight away.
//
// It sits just right of Coeur's head, and the tail reaches across to the right
// corner of Coeur's mouth (around x 640, y 347 on the 1200 x 1800 coeur.png).
// The positions are in styles.css under "Coeur's speech bubble".
export default function Greeting({ onDone }) {
  const { t } = useTranslation();
  const [fading, setFading] = useState(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => setFading(true), SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!fading) return undefined;
    const timer = setTimeout(() => onDoneRef.current(), FADE_MS);
    return () => clearTimeout(timer);
  }, [fading]);

  return (
    <div className={`greeting-wrap ${fading ? 'is-fading' : ''}`}>
      <div className="greeting" role="status">
        <p className="greeting-text">{t('greeting.text')}</p>
        <button
          type="button"
          className="greeting-close"
          aria-label={t('greeting.close')}
          onClick={() => setFading(true)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* The tail: white fill, navy outline on its two outer edges only, so it
          joins the bubble without a line between them. */}
      <svg className="greeting-tail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="100,8 0,88 100,77" fill="var(--white)" />
        <polyline
          points="100,8 0,88 100,77"
          fill="none"
          stroke="var(--navy)"
          strokeWidth="4"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
