'use client';

import { useEffect, useRef, useState } from 'react';
import { exampleSignals, SignalTag } from './previews';
import { Icon } from './icon';
import { reducedMotionQuery } from './use-in-view';
import { steps } from '@/config/products';

/* "How a setup gets made", played like a short clip: candles print, the sweep fires, the regime flips,
   the setup is sent, the Telegram note lands and the target is hit. Then it loops.
   Prices are on a 0-100 scale; nothing here is market data. */
const closes = [60,63,61,66,70,74,79,81,77,79,73,68,70,64,58,60,54,49,51,45,40,42,37,39,35,37,34,36,33,35,36,40,38,44,49,47,54,58,56,63,61,67,65,71,74,72,77,80];
const SWEEP = 30;
const W = 1000, H = 350, TOP = 24, SCALE = 3.5, STEP = 19.6, LEFT = 30;
const y = (price: number) => TOP + (92 - price) * SCALE;
const x = (index: number) => LEFT + index * STEP;

const candles = closes.map((close, i) => {
  const open = i === 0 ? 58 : closes[i - 1];
  const wick = ((i * 7) % 5) + 1.5;
  const high = Math.max(open, close) + wick * 0.8;
  const low = i === SWEEP ? 23 : Math.min(open, close) - wick * 0.7;
  return { open, close, high, low, up: close >= open };
});

// Trade levels on the drawing's 0-100 scale, and the prices they stand for.
const ENTRY = 36, STOP = 21.8, TP1 = 66, TP2 = 80;
const firstHit = (level: number) => candles.findIndex((c, i) => i > SWEEP && c.high >= level);
const TP1_AT = firstHit(TP1);
const TP2_AT = firstHit(TP2);

// Timeline, in seconds
const LOOP = 15;
const T_ZONES = 0.3;
const T_CANDLES = 0.8;
const PER_CANDLE = 0.12;
const candleAt = (i: number) => T_CANDLES + i * PER_CANDLE;
const T_SWEEP = candleAt(SWEEP);
const T_REGIME = T_SWEEP + 0.7;
const T_SENT = T_REGIME + 0.8;
const T_NOTE = T_SENT + 0.4;
const T_TP1 = candleAt(TP1_AT) + 0.15;
const T_TP2 = candleAt(TP2_AT) + 0.15;
const T_FADE = LOOP - 0.9;
const FINAL = LOOP - 1.2;

function Marker({ n, cx, cy }: { n: number; cx: number; cy: number }) {
  return <g className="chart-marker pop"><circle cx={cx} cy={cy} r="15" className="marker-dot" /><text x={cx} y={cy + 5.5} textAnchor="middle" className="marker-num">{n}</text></g>;
}

export function SetupDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(FINAL); // server render and reduced motion show the finished state
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const last = useRef<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia(reducedMotionQuery);
    const update = () => { setReduced(media.matches); if (media.matches) setT(FINAL); };
    update();
    media.addEventListener('change', update);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (box.current) io.observe(box.current);
    return () => { media.removeEventListener('change', update); io.disconnect(); };
  }, []);

  // Start from the top the first time it scrolls into view.
  const started = useRef(false);
  useEffect(() => { if (visible && !reduced && !started.current) { started.current = true; setT(0); } }, [visible, reduced]);

  useEffect(() => {
    if (!visible || !playing || reduced) { last.current = null; return; }
    let frame = 0;
    const tick = (now: number) => {
      if (last.current !== null) {
        const dt = Math.min(0.1, (now - last.current) / 1000);
        setT(prev => (prev + dt) % LOOP);
      }
      last.current = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); last.current = null; };
  }, [visible, playing, reduced]);

  const shown = t < T_CANDLES ? 0 : Math.min(closes.length, Math.floor((t - T_CANDLES) / PER_CANDLE) + 1);
  // On narrow screens the chart scrolls sideways: keep the newest candle in view as it prints.
  useEffect(() => {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth + 4) return;
    const ratio = el.scrollWidth / W;
    const target = Math.max(0, x(Math.max(0, shown - 1)) * ratio - el.clientWidth * 0.65);
    el.scrollLeft = Math.min(target, el.scrollWidth - el.clientWidth);
  }, [shown]);

  const regimeSplit = x(SWEEP + 1) + 6;
  const goWidth = Math.max(0, Math.min(1, (t - T_REGIME) / 0.6)) * (W - regimeSplit - 6);
  const fading = t > T_FADE;
  const regimeGo = t >= T_REGIME;
  const sent = t >= T_SENT;
  const step = sent ? 3 : regimeGo ? 2 : t >= T_SWEEP ? 1 : 0;
  const signal = exampleSignals[0];

  return (
    <div className="console" ref={box}>
      <div className="console-bar">
        <span className="console-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="console-pair">SOLUSDT · 4H</span>
        <span className={`chip ${regimeGo ? 'chip-blue' : ''}`}>{regimeGo ? 'Regime: edge confirmed' : 'Regime: neutral, waiting'}</span>
        {sent && <span className="chip chip-long pop" key="sent">Setup sent</span>}
      </div>

      <div className={`console-body ${fading ? 'is-fading' : ''}`}>
        <div className="console-chart">
          <div className="read-scroll" ref={scroller} tabIndex={0} role="group" aria-label="Example chart, scrolls sideways on small screens">
            <svg className="read-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="read-title read-desc">
              <title id="read-title">How SwiftChart reads a chart</title>
              <desc id="read-desc">Price falls from a resistance zone to a support zone, spikes briefly below support, then recovers. The market regime changes from neutral to confirmed, and a setup is sent.</desc>
              {[0, 1, 2, 3].map(i => <path key={i} d={`M0 ${TOP + i * 78}H${W}`} className="grid-line" />)}

              {t >= T_ZONES && <g className="fade-in">
                <rect x="0" y={y(84)} width={W} height={y(77) - y(84)} className="zone zone-supply" />
                <text x={W - 14} y={y(84) - 8} textAnchor="end" className="zone-label supply-text">Resistance zone</text>
                <rect x="0" y={y(37)} width={W} height={y(30) - y(37)} className="zone zone-demand" />
                <text x={W - 14} y={y(30) + 19} textAnchor="end" className="zone-label demand-text">Support zone</text>
              </g>}

              {candles.slice(0, shown).map((c, i) => (
                <g key={i} className={`candle grow ${i === SWEEP ? 'candle-sweep' : c.up ? 'candle-up' : 'candle-down'}`}>
                  <path d={`M${x(i)} ${y(c.high)}V${y(c.low)}`} />
                  <rect x={x(i) - 5.5} y={y(Math.max(c.open, c.close))} width="11" height={Math.max(2, Math.abs(c.close - c.open) * SCALE)} rx="1" />
                </g>
              ))}
              {t >= T_SWEEP && t < T_SWEEP + 1.2 && <circle cx={x(SWEEP)} cy={y(23)} r="10" className="sweep-ping" />}

              {sent && <g className="fade-in">
                <path d={`M${x(SWEEP + 1)} ${y(TP2)}H${W - 8}`} className={`tp-line ${t >= T_TP2 ? 'is-hit' : ''}`} />
                <text x={W - 10} y={y(TP2) - 6} textAnchor="end" className={`tp-label ${t >= T_TP2 ? 'is-hit' : ''}`}>TP2 199.50</text>
                <path d={`M${x(SWEEP + 1)} ${y(TP1)}H${W - 8}`} className={`tp-line ${t >= T_TP1 ? 'is-hit' : ''}`} />
                <text x={W - 10} y={y(TP1) - 6} textAnchor="end" className={`tp-label ${t >= T_TP1 ? 'is-hit' : ''}`}>TP1 194.00</text>
                <path d={`M${x(SWEEP + 1)} ${y(ENTRY)}H${W - 8}`} className="entry-line" />
                <path d={`M${x(SWEEP + 1)} ${y(STOP)}H${W - 8}`} className="stop-line" />
                <text x={W - 10} y={y(STOP) + 16} textAnchor="end" className="stop-label">Stop 176.90</text>
              </g>}
              {sent && <g transform={`translate(${x(SWEEP + 3) + 4} ${y(ENTRY) + 22})`}><g className="pop">
                <rect width="112" height="30" rx="6" className="sent-flag" />
                <text x="56" y="20" textAnchor="middle" className="sent-text">Setup sent</text>
              </g></g>}
              {t >= T_TP1 && t < T_TP1 + 1.2 && <circle cx={x(TP1_AT)} cy={y(TP1)} r="10" className="tp-ping" />}
              {t >= T_TP2 && t < T_TP2 + 1.2 && <circle cx={x(TP2_AT)} cy={y(TP2)} r="10" className="tp-ping" />}

              <rect x="0" y={H - 22} width={regimeSplit} height="8" rx="4" className="regime regime-wait" />
              {regimeGo && <rect x={regimeSplit + 6} y={H - 22} width={goWidth} height="8" rx="4" className="regime regime-go" />}
              <text x="14" y={H - 32} className="regime-label wait-text">Regime: neutral, waiting</text>
              {regimeGo && <text x={regimeSplit + 20} y={H - 32} className="regime-label go-text fade-in">Regime: edge confirmed</text>}

              {t >= T_ZONES + 0.5 && <Marker n={1} cx={x(7)} cy={y(84) - 14} />}
              {t >= T_SWEEP && <Marker n={2} cx={x(SWEEP) - 30} cy={y(24)} />}
              {regimeGo && <Marker n={3} cx={regimeSplit + 3} cy={H - 56} />}
              {sent && <Marker n={4} cx={x(SWEEP + 3) - 22} cy={y(ENTRY) + 37} />}
            </svg>
          </div>
          <p className="console-note">Drawn example, not live market data.<span className="swipe-hint"> Swipe sideways to see all of it.</span></p>
        </div>

        <aside className="console-side">
          <p className="side-label">What lands in Telegram</p>
          {t >= T_NOTE ? (
            <div className="signal-note slide-in">
              <p className="signal-top"><SignalTag kind="long" /><span>SOLUSDT · 4H</span></p>
              <p className="signal-body">{signal.note}</p>
              <dl className="levels levels-4">
                <div><dt>Entry</dt><dd>{signal.entry}</dd></div>
                <div><dt>Stop</dt><dd>{signal.stop}</dd></div>
                <div><dt>TP1</dt><dd>194.00</dd></div>
                <div><dt>TP2</dt><dd>199.50</dd></div>
              </dl>
              <p className="signal-foot">Exit window 48h</p>
            </div>
          ) : (
            <div className="signal-wait"><span className="wait-dot" />Waiting for a confirmed setup…</div>
          )}
          <div className="wins">
            {t >= T_TP1
              ? <div className="signal-win pop-big"><p><Icon name="check" size={15} />TP1 hit · 194.00</p><span>+2.1R</span></div>
              : <div className="signal-win is-placeholder" aria-hidden="true"><p>TP1 hit</p><span>+2.1R</span></div>}
            {t >= T_TP2
              ? <div className="signal-win signal-win-2 pop-big"><p><Icon name="check" size={15} />TP2 hit · 199.50</p><span>+3.1R</span></div>
              : <div className="signal-win is-placeholder" aria-hidden="true"><p>TP2 hit</p><span>+3.1R</span></div>}
          </div>
        </aside>
      </div>

      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s.title} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>
            <span className="step-num">{i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="player">
        <button className="player-btn" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pause the example' : 'Play the example'} disabled={reduced}>
          {playing && !reduced
            ? <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="3" y="2" width="3" height="10" rx="1" /><rect x="8" y="2" width="3" height="10" rx="1" /></svg>
            : <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.5v9l7.5-4.5z" /></svg>}
        </button>
        <div className="player-track" aria-hidden="true"><span style={{ transform: `scaleX(${t / LOOP})` }} /></div>
        <span className="player-time" aria-hidden="true">0:{String(Math.floor(t)).padStart(2, '0')}</span>
      </div>
    </div>
  );
}
