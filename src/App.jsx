import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Robot from './components/Robot.jsx';
import SearchBox from './components/SearchBox.jsx';
import SentenceCard from './components/SentenceCard.jsx';
import { buildSummary } from './data.js';
import { exportTxt, exportPdf } from './export.js';
import { LANGUAGES } from './i18n/index.js';

const EMPTY = { sensation: null, locations: [], details: {} };

// Nothing is saved or sent anywhere: everything lives in this page's memory
// and disappears when the tab is closed.
export default function App() {
  const [state, setState] = useState(EMPTY);
  const [panel, setPanel] = useState(null); // 'settings' | 'summary' | null
  const [showOutlines, setShowOutlines] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const { t, i18n } = useTranslation();
  const [showGreeting, setShowGreeting] = useState(true); // Coeur says hi on every load

  const setSensation = (sensation) => setState((s) => ({ ...s, sensation }));
  const toggleLocation = (id) =>
    setState((s) => ({
      ...s,
      locations: s.locations.includes(id) ? s.locations.filter((l) => l !== id) : [...s.locations, id],
    }));
  const addLocation = (id) =>
    setState((s) => (s.locations.includes(id) ? s : { ...s, locations: [...s.locations, id] }));
  const setDetail = (kind, value) => setState((s) => ({ ...s, details: { ...s.details, [kind]: value } }));
  const removeDetail = (kind) =>
    setState((s) => {
      const { [kind]: _removed, ...rest } = s.details;
      return { ...s, details: rest };
    });

  return (
    <div className={`app ${largeText ? 'large-text' : ''}`}>
      <a className="skip-link" href="#sentence-title">{t('app.skipLink')}</a>

      <main className="layout">
        <div className="column column--left">
          <SearchBox onPickLocation={addLocation} onPickSensation={setSensation} />
          <Robot
            selected={state.locations}
            onToggle={toggleLocation}
            showOutlines={showOutlines}
            showGreeting={showGreeting}
            onGreetingDone={() => setShowGreeting(false)}
          />
        </div>

        <div className="column column--right">
          <SentenceCard
            state={state}
            setSensation={setSensation}
            toggleLocation={toggleLocation}
            setDetail={setDetail}
            removeDetail={removeDetail}
          />

          <div className="round-buttons">
            <button type="button" className="round-button" aria-label={t('app.settingsButton')} onClick={() => setPanel('settings')}>
              <GearIcon />
            </button>
            <button type="button" className="round-button" aria-label={t('app.exportButton')} onClick={() => setPanel('summary')}>
              <SaveIcon />
            </button>
          </div>

          <p className="privacy-note">{t('app.privacyNote')}</p>
        </div>
      </main>

      {panel === 'settings' && (
        <Dialog title={t('settings.title')} onClose={() => setPanel(null)}>
          <label className="setting-select">
            {t('settings.language')}
            <select value={i18n.resolvedLanguage} onChange={(e) => i18n.changeLanguage(e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} lang={l.code}>{l.name}</option>
              ))}
            </select>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={largeText} onChange={(e) => setLargeText(e.target.checked)} />
            {t('settings.largerText')}
          </label>
          <label className="toggle">
            <input type="checkbox" checked={showOutlines} onChange={(e) => setShowOutlines(e.target.checked)} />
            {t('settings.showOutlines')}
          </label>
          <button
            type="button"
            className="text-button"
            onClick={() => { setShowGreeting(true); setPanel(null); }}
          >
            {t('settings.replayGreeting')}
          </button>
          <button
            type="button"
            className="text-button danger"
            onClick={() => { setState(EMPTY); setPanel(null); }}
          >
            {t('settings.startOver')}
          </button>
        </Dialog>
      )}

      {panel === 'summary' && <SummaryDialog text={buildSummary(t, i18n.language, state)} onClose={() => setPanel(null)} />}
    </div>
  );
}

function SummaryDialog({ text, onClose }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <Dialog title={t('export.title')} onClose={onClose}>
      {text ? (
        <>
          <blockquote className="summary-text">
            {text.split('\n').map((line, i) => <p key={i}>{line}</p>)}
          </blockquote>
          <div className="dialog-actions">
            <button type="button" className="text-button" onClick={copy}>{copied ? t('export.copied') : t('export.copy')}</button>
            <button type="button" className="text-button" onClick={() => exportTxt(t, text)}>{t('export.txt')}</button>
            <button type="button" className="text-button" onClick={() => exportPdf(t, text)}>{t('export.pdf')}</button>
          </div>
        </>
      ) : (
        <p>{t('export.empty')}</p>
      )}
    </Dialog>
  );
}

function Dialog({ title, onClose, children }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    const handleClose = () => onCloseRef.current();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      <div className="dialog-inner">
        <div className="dialog-header">
          <h2 id="dialog-title">{title}</h2>
          <button type="button" className="close-button" aria-label={t('app.close')} onClick={() => ref.current.close()}>×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1L11 21h4l.4-2.9a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5L19.4 13ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
        transform="translate(-1 0)"
      />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M5 3h11l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-2Zm2 2v4h8V5H7Zm0 9v5h10v-5H7Z" />
      <rect x="8.5" y="15.5" width="7" height="1.4" rx=".7" fill="var(--blue)" />
      <rect x="8.5" y="17.6" width="7" height="1.4" rx=".7" fill="var(--blue)" />
    </svg>
  );
}
