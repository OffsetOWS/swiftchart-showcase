import type { CSSProperties, ReactNode } from 'react';
import { MotionGroup } from './motion';
import { Icon } from './icon';

/* Stand-ins for the two Telegram bots until real captures are added (see config/products.ts).
   They are labelled as examples on the page; replace them with real screenshots when you have them. */

export type SignalKind = 'long' | 'short' | 'bounce';

export type SignalExample = {
  kind: SignalKind;
  pair: string;
  timeframe: string;
  note: string;
  entry: string;
  stop: string;
  target: string;
};

const kindLabel: Record<SignalKind, string> = { long: 'Clear long', short: 'Clear short', bounce: 'Bounce long' };

/** Example signals, one of each type. Labelled as examples wherever they appear. */
export const exampleSignals: SignalExample[] = [
  {
    kind: 'long', pair: 'SOLUSDT', timeframe: '4H',
    note: 'Price swept the support zone, then closed back above it. The regime has turned bullish and the sweep left resting buy-side liquidity above. Long from the reclaim, stop under the wick.',
    entry: '182.40', stop: '176.90', target: '194.00',
  },
  {
    kind: 'short', pair: 'AVAXUSDT', timeframe: '4H',
    note: 'Price ran the highs into resistance and was rejected inside the zone. The trend is down and rallies are being sold. Short from the rejection, stop above the sweep.',
    entry: '41.85', stop: '43.20', target: '38.10',
  },
  {
    kind: 'bounce', pair: 'LINKUSDT', timeframe: '1H',
    note: 'The bigger trend is still down, but price swept the range low and reclaimed it. This is a bounce, not a reversal: tighter target, quicker exit.',
    entry: '17.62', stop: '17.21', target: '18.45',
  },
];

export function SignalTag({ kind }: { kind: SignalKind }) {
  return <span className={`tag tag-${kind === 'short' ? 'short' : kind === 'bounce' ? 'bounce' : 'long'}`}>{kindLabel[kind]}</span>;
}

export function SignalBubble({ signal = exampleSignals[0], compact = false }: { signal?: SignalExample; compact?: boolean }) {
  const note = compact ? `${signal.note.split('. ')[0]}.` : signal.note;
  return (
    <div className="bubble">
      <p className="bubble-title"><SignalTag kind={signal.kind} />{signal.pair} · {signal.timeframe}</p>
      <p className="bubble-note">{note}</p>
      <dl className="levels">
        <div><dt>Entry</dt><dd>{signal.entry}</dd></div>
        <div><dt>Stop</dt><dd>{signal.stop}</dd></div>
        <div><dt>Target</dt><dd>{signal.target}</dd></div>
      </dl>
      <p className="bubble-foot">Exit window: 48 hours</p>
    </div>
  );
}

export function TakeProfitBubble() {
  return (
    <div className="bubble bubble-win">
      <p className="bubble-title"><Icon name="check" size={16} />Take-profit hit <span className="r-value">+2.1R</span></p>
      <p>SOLUSDT reached 194.00. Setup closed.</p>
    </div>
  );
}

function ChatTop({ icon, name }: { icon: 'signals' | 'agent'; name: string }) {
  return <div className="chat-top"><span className="chat-avatar"><Icon name={icon} size={18} /></span><div><b>{name}</b><span>bot</span></div></div>;
}

function Message({ children, delay, bot = false }: { children: ReactNode; delay: number; bot?: boolean }) {
  return (
    <div className={`chat-message ${bot ? 'chat-message-bot' : 'chat-message-human'}`} style={{ '--message-delay': `${delay}ms`, '--typing-delay': `${Math.max(0, delay - 600)}ms` } as CSSProperties}>
      {bot && <div className="typing" aria-hidden="true"><span /><span /><span /></div>}
      <div className="message-content">{children}</div>
    </div>
  );
}

export function SignalsExample() {
  return (
    <MotionGroup className="chat" label="Example of SwiftChart Signals messages">
      <ChatTop icon="signals" name="SwiftChart Signals" />
      <Message delay={600} bot><SignalBubble /></Message>
      <Message delay={1300} bot><TakeProfitBubble /></Message>
      <p className="example-note">Example messages. Real signals carry live prices.</p>
    </MotionGroup>
  );
}

export function AgentExample() {
  return (
    <MotionGroup className="chat" label="Example of a conversation with Agent Swift">
      <ChatTop icon="agent" name="Agent Swift" />
      <Message delay={0}><div className="bubble bubble-me"><p>Is ETH worth a look right now?</p></div></Message>
      <Message delay={700} bot><div className="bubble">
        <p>Not yet. ETH is sitting in the middle of its range, between support below and resistance above.</p>
        <p>I would wait for a sweep of the range low before looking for a long.</p>
      </div></Message>
      <Message delay={1400}><div className="bubble bubble-me"><p>What would confirm it?</p></div></Message>
      <Message delay={2100} bot><div className="bubble"><p>A quick dip under support that closes back above it, with the regime moving out of neutral.</p></div></Message>
      <p className="example-note">Example conversation.</p>
    </MotionGroup>
  );
}
