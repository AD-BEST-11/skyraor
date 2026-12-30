import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';

const PASSAGES = [
  'Practice typing every day for five minutes and your accuracy will improve faster than forcing speed. Keep your eyes on the upcoming words and let your fingers find a steady rhythm.',
  'Good tools stay out of your way and finish the job in seconds. Whether you are compressing photos for a form, building a resume, or sending an invoice, speed and privacy matter most.',
  'Learning a new skill compounds over time when you show up consistently. Small daily improvements turn into effortless fluency after just a few weeks of focused practice.',
];

export default function TypingSpeedTest() {
  const [duration, setDuration] = useState(60);
  const [passageIdx, setPassageIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [bestWpm, setBestWpm] = useState(() => {
    try {
      return Number(localStorage.getItem('skyraor-best-wpm')) || 0;
    } catch {
      return 0;
    }
  });

  const inputRef = useRef(null);
  const promptText = PASSAGES[passageIdx % PASSAGES.length];

  useEffect(() => {
    if (!started || finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      setStarted(false);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [started, finished, timeLeft]);

  const metrics = useMemo(() => {
    let correct = 0;
    for (let i = 0; i < typed.length; i += 1) {
      if (typed[i] === promptText[i]) correct += 1;
    }
    const elapsedSec = Math.max(1, duration - timeLeft);
    const wpm = started || finished ? Math.round((correct / 5) / (elapsedSec / 60)) : 0;
    const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
    return { wpm, accuracy, correct, chars: typed.length };
  }, [typed, promptText, duration, timeLeft, started, finished]);

  useEffect(() => {
    if (finished && metrics.wpm > bestWpm) {
      setBestWpm(metrics.wpm);
      try {
        localStorage.setItem('skyraor-best-wpm', String(metrics.wpm));
      } catch {
        // ignore
      }
    }
  }, [finished, metrics.wpm, bestWpm]);

  const resetTest = (nextDur = duration, nextIdx = passageIdx) => {
    setDuration(nextDur);
    setPassageIdx(nextIdx);
    setTyped('');
    setTimeLeft(nextDur);
    setStarted(false);
    setFinished(false);
    setTimeout(() => inputRef.current?.focus(), 30);
  };

  const handleInput = (val) => {
    if (finished) return;
    if (!started && val.length > 0) setStarted(true);
    const clipped = val.slice(0, promptText.length);
    setTyped(clipped);
    if (clipped.length === promptText.length) {
      setFinished(true);
      setStarted(false);
    }
  };

  return (
    <div>
      <div className="toolbar-row">
        <div className="segmented" style={{ marginBottom: 0 }} role="tablist" aria-label="Test duration">
          {[30, 60, 120].map((sec) => (
            <button
              key={sec}
              type="button"
              role="tab"
              aria-selected={duration === sec}
              className={`seg-btn ${duration === sec ? 'active' : ''}`}
              onClick={() => resetTest(sec, passageIdx)}
            >
              {sec}s
            </button>
          ))}
        </div>

        <div className="btn-group">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => resetTest(duration, (passageIdx + 1) % PASSAGES.length)}
          >
            New text
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => resetTest(duration, passageIdx)}
          >
            <RotateCcw size={14} /> Restart
          </button>
        </div>
      </div>

      <div className="stats-strip tabular">
        <div className="stat-tile">
          <div className="stat-label">Time left</div>
          <div className="stat-value">{timeLeft}s</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Speed (WPM)</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {metrics.wpm}
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Accuracy</div>
          <div className="stat-value">{metrics.accuracy}%</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Personal best</div>
          <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Trophy size={16} color="#d97706" /> {bestWpm}
          </div>
        </div>
      </div>

      <div
        className="typing-passage mono"
        onClick={() => inputRef.current?.focus()}
        aria-label="Typing prompt"
      >
        {promptText.split('').map((ch, idx) => {
          let cls = 'typing-char';
          if (idx < typed.length) {
            cls += typed[idx] === ch ? ' correct' : ' wrong';
          } else if (idx === typed.length && !finished) {
            cls += ' current';
          }
          return (
            <span key={idx} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>

      <textarea
        ref={inputRef}
        id="typing-input"
        className="textarea mono"
        style={{ minHeight: 110, marginTop: 14, fontSize: 15 }}
        value={typed}
        disabled={finished}
        onChange={(e) => handleInput(e.target.value)}
        placeholder={finished ? 'Test finished — click Restart to try again!' : 'Start typing here to begin the timer…'}
        spellCheck="false"
        autoComplete="off"
        autoCapitalize="off"
      />
    </div>
  );
}
