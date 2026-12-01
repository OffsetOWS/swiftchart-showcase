'use client';

import { useEffect, useState } from 'react';
import { reducedMotionQuery } from './use-in-view';

/* Hero visual: live exchange data flows into the SwiftChart engine, and only confirmed setups flow out.
   Many blue packets go in; few come out. The one headed for Telegram is green: that is a signal. */

type Node = { id: string; label: string; sub: string; x: number; y: number; w: number };
type Flow = { d: string; dur: number; begin: number; tone: 'in' | 'out' | 'signal' };
type Layout = { w: number; h: number; sources: Node[]; outputs: Node[]; engine: { x: number; y: number; w: number; h: number }; flows: Flow[] };

const NODE_H = 54;

function horizontal(): Layout {
  const sources: Node[] = [
    { id: 'market', label: 'Live market data', sub: 'Prices and volume, 24/7', x: 150, y: 240, w: 230 },
  ];
  const outputs: Node[] = [
    { id: 'tg', label: 'Telegram Signals', sub: 'Confirmed setups', x: 1040, y: 130, w: 240 },
    { id: 'web', label: 'Web App', sub: 'Regimes and history', x: 1040, y: 240, w: 240 },
    { id: 'agent', label: 'Agent Swift', sub: 'Coming soon with Pro', x: 1040, y: 350, w: 240 },
  ];
  const engine = { x: 600, y: 240, w: 320, h: 236 };
  const inX = engine.x - engine.w / 2, outX = engine.x + engine.w / 2;
  const flows: Flow[] = [];
  sources.forEach(s => {
    const sx = s.x + s.w / 2;
    [-18, -9, 0, 9, 18].forEach((off, k) => {
      const ey = engine.y + off * 4;
      flows.push({ d: `M${sx} ${s.y + off * 0.6} C${sx + 100} ${s.y + off * 0.6} ${inX - 100} ${ey} ${inX} ${ey}`, dur: 2.4 + (k % 3) * 0.4, begin: k * 0.55, tone: 'in' });
    });
  });
  outputs.forEach((o, i) => {
    const ey = engine.y - 50 + i * 50;
    const ox = o.x - o.w / 2;
    flows.push({ d: `M${outX} ${ey} C${outX + 80} ${ey} ${ox - 80} ${o.y} ${ox} ${o.y}`, dur: i === 0 ? 2.4 : 3.2, begin: 1.6 + i * 1.3, tone: i === 0 ? 'signal' : 'out' });
  });
  return { w: 1200, h: 456, sources, outputs, engine, flows };
}

function vertical(): Layout {
  const sources: Node[] = [
    { id: 'market', label: 'Live market data', sub: 'Prices and volume, 24/7', x: 200, y: 44, w: 260 },
  ];
  const engine = { x: 200, y: 300, w: 344, h: 232 };
  const outputs: Node[] = [
    { id: 'tg', label: 'Telegram Signals', sub: 'Confirmed setups', x: 222, y: 500, w: 300 },
    { id: 'web', label: 'Web App', sub: 'Regimes and history', x: 222, y: 570, w: 300 },
    { id: 'agent', label: 'Agent Swift', sub: 'Coming soon with Pro', x: 222, y: 640, w: 300 },
  ];
  const top = engine.y - engine.h / 2, bottom = engine.y + engine.h / 2;
  const flows: Flow[] = [];
  sources.forEach(s => {
    [-80, 0, 80].forEach((off, k) => {
      const ex = engine.x + off;
      flows.push({ d: `M${s.x + off * 0.4} ${s.y + NODE_H / 2} C${s.x + off * 0.4} ${s.y + 100} ${ex} ${top - 80} ${ex} ${top}`, dur: 2.2 + k * 0.4, begin: k * 0.7, tone: 'in' });
    });
  });
  outputs.forEach((o, i) => {
    const left = o.x - o.w / 2;
    flows.push({ d: `M${engine.x - 150} ${bottom} V${o.y} H${left}`, dur: i === 0 ? 1.8 : 2.6, begin: 1.4 + i * 1.1, tone: i === 0 ? 'signal' : 'out' });
  });
  return { w: 400, h: 690, sources, outputs, engine, flows };
}

const engineRows = ['Support and resistance mapped', 'Liquidity sweep detected', 'Regime read: 1 of 7', 'Filter: confirmed setups only'];

function NodeBox({ node, kind }: { node: Node; kind: 'source' | 'output' }) {
  const left = node.x - node.w / 2, top = node.y - NODE_H / 2;
  return (
    <g className={`net-node net-${kind} net-${node.id}`}>
      <rect x={left} y={top} width={node.w} height={NODE_H} rx="12" className="net-box" />
      <circle cx={left + 24} cy={node.y} r="4" className={kind === 'source' ? 'net-live' : node.id === 'tg' ? 'net-dot-signal' : 'net-dot'} />
      <text x={left + 42} y={node.y - 4} className="net-label">{node.label}</text>
      <text x={left + 42} y={node.y + 14} className="net-sub">{node.sub}</text>
    </g>
  );
}

function Diagram({ layout, motion, className }: { layout: Layout; motion: boolean; className: string }) {
  const { engine } = layout;
  const ex = engine.x - engine.w / 2, ey = engine.y - engine.h / 2;
  return (
    <svg className={`net ${className}`} viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden="true">
      <defs>
        <filter id={`glow-${className}`} x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
        <linearGradient id={`scan-${className}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6b9eff" stopOpacity="0" /><stop offset="1" stopColor="#6b9eff" stopOpacity="0.18" /></linearGradient>
      </defs>
      {layout.flows.map((f, i) => <path key={i} d={f.d} pathLength={1} className={`net-line net-line-${f.tone}`} style={{ animationDelay: `${200 + i * 60}ms` }} />)}

      <g className="net-engine">
        <rect x={ex} y={ey} width={engine.w} height={engine.h} rx="16" className="net-engine-box" />
        <clipPath id={`clip-${className}`}><rect x={ex} y={ey} width={engine.w} height={engine.h} rx="16" /></clipPath>
        {motion && <rect x={ex} y={ey - 60} width={engine.w} height="60" fill={`url(#scan-${className})`} clipPath={`url(#clip-${className})`} className="net-scan" />}
        <text x={ex + 22} y={ey + 34} className="net-engine-title">SwiftChart engine</text>
        <text x={ex + engine.w - 22} y={ey + 34} textAnchor="end" className="net-engine-tag">24/7</text>
        <path d={`M${ex + 22} ${ey + 52}H${ex + engine.w - 22}`} className="net-rule" />
        {engineRows.map((row, i) => (
          <g key={row} className="net-row" style={{ animationDelay: `${900 + i * 220}ms` }}>
            <circle cx={ex + 28} cy={ey + 82 + i * 38} r="3.5" className={i === 3 ? 'net-dot-blue' : 'net-dot-on'} />
            <text x={ex + 44} y={ey + 87 + i * 38} className="net-row-text">{row}</text>
          </g>
        ))}
      </g>

      {layout.sources.map(n => <NodeBox key={n.id} node={n} kind="source" />)}
      {layout.outputs.map(n => <NodeBox key={n.id} node={n} kind="output" />)}

      {motion && layout.flows.map((f, i) => (
        <circle key={i} r={f.tone === 'signal' ? 4.5 : 3.2} className={`net-packet net-packet-${f.tone}`} opacity="0">
          <animateMotion dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" path={f.d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.55 1" />
          <animate attributeName="opacity" dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.12;0.85;1" />
        </circle>
      ))}
    </svg>
  );
}

export function Network() {
  const [motion, setMotion] = useState(true);
  useEffect(() => {
    const media = window.matchMedia(reducedMotionQuery);
    const update = () => setMotion(!media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return (
    <figure className="network" role="img" aria-label="Live crypto market data flows into the SwiftChart engine, which maps zones, detects sweeps, reads the regime and filters setups. Only confirmed setups go out to Telegram Signals, the Web App and Agent Swift.">
      <Diagram layout={horizontal()} motion={motion} className="net-wide" />
      <Diagram layout={vertical()} motion={motion} className="net-tall" />
    </figure>
  );
}
