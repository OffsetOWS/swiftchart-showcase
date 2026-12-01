import { builtOn, facts, faqs, links, pricing, products, siteConfig } from '@/config/products';
import { AccessLink } from './access-link';
import { FaqItem } from './faq-item';
import { Header } from './header';
import { SetupDemo } from './how-it-works';
import { Brand, Icon } from './icon';
import { CountPrice, MotionGroup, MotionSection, PlanMotion } from './motion';
import { Network } from './network';
import { exampleSignals, SignalTag } from './previews';

const pad = (n: number) => String(n).padStart(2, '0');

/* Small glass UI cards that sit on each product tile, Lightspark style. Example content only. */
function TileArt({ id }: { id: string }) {
  if (id === 'signals') return (
    <div className="glass">
      <p className="glass-top"><span className="tag tag-long">Clear long</span><span>4H</span></p>
      <p className="glass-big">SOLUSDT</p>
      <div className="glass-levels"><span>Entry<b>182.40</b></span><span>Stop<b>176.90</b></span><span>TP<b>194.00</b></span></div>
    </div>
  );
  if (id === 'web') return (
    <div className="glass">
      <p className="glass-label">Market regime</p>
      <p className="glass-big">Bearish, selective</p>
      <svg className="glass-spark" viewBox="0 0 120 32"><path d="M0 8 L14 10 L26 7 L38 14 L50 12 L62 19 L74 17 L86 23 L98 21 L120 28" /></svg>
    </div>
  );
  if (id === 'agent') return (
    <div className="glass glass-chat">
      <p className="glass-me">Why is BTC weak today?</p>
      <p className="glass-bot">It lost the 4H range low and the regime flipped bearish. Wait for a reclaim before longs.</p>
    </div>
  );
  return null;
}

function SectionHead({ index, title, lede, id }: { index: string; title: string; lede?: string; id?: string }) {
  return (
    <div className="section-head">
      <p className="section-index"><span>{index}</span>{id}</p>
      <h2>{title}</h2>
      {lede && <p className="section-lede">{lede}</p>}
    </div>
  );
}

export function Site() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        {/* Hero */}
        <MotionSection className="hero" id="top">
          <div className="hero-glow" aria-hidden="true" />
          <div className="shell hero-copy">
            <h1>Your next setup, <span className="h1-muted">confirmed.</span></h1>
            <p className="hero-lede">SwiftChart reads the crypto market around the clock and messages you on Telegram only when a setup is confirmed, with the entry, the stop, the targets and the reason why.</p>
            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#pricing">Get started<Icon name="arrow" size={18} /></a>
              <a className="btn btn-ghost btn-lg" href={links.app} target="_blank" rel="noopener noreferrer">Open the web app<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
          </div>
          <div className="shell">
            <div className="frame hero-frame">
              <span className="frame-corner tl" /><span className="frame-corner tr" /><span className="frame-corner bl" /><span className="frame-corner br" />
              <Network />
            </div>
          </div>
        </MotionSection>

        {/* Stats */}
        <section className="stats" aria-label="SwiftChart at a glance">
          <MotionGroup className="shell stats-grid">
            {facts.map((f, i) => (
              <div className="stat" key={f.label}>
                <p className="stat-label">{f.label}</p>
                <div>
                  <p className="stat-value">{f.value}</p>
                  <p className="stat-caption">{f.caption}</p>
                  <p className="stat-note">{f.note}</p>
                </div>
                <p className="stat-index">{pad(i + 1)}</p>
              </div>
            ))}
          </MotionGroup>
        </section>

        {/* Intro statement */}
        <MotionSection className="statement">
          <div className="shell">
            <p className="statement-text">Most days, SwiftChart sends nothing. <span>That is the point. It drops every setup that is not clean, so what reaches your phone is the short list: the trades worth taking, written up so you know why.</span></p>
          </div>
        </MotionSection>

        {/* Products */}
        <section id="products" className="section">
          <div className="shell">
            <SectionHead index="01" id="Products" title="Three ways to use it" lede="The same analysis sits behind all three. Use the one that fits how you trade, or all of them together." />
            <MotionGroup className="tiles">
              {products.map(p => (
                <article className="tile" key={p.id} id={`product-${p.id}`}>
                  <div className={`tile-visual tile-${p.id}`} aria-hidden="true">
                    <TileArt id={p.id} />
                  </div>
                  <p className="tile-meta">{p.platform}<span>·</span>{p.plan}</p>
                  <h3>{p.shortName}</h3>
                  <p className="tile-line">{p.headline}</p>
                  <div className="tile-link"><AccessLink product={p} /></div>
                </article>
              ))}
            </MotionGroup>
          </div>
        </section>

        {/* Showcase */}
        <section id="how" className="section showcase">
          <div className="shell">
            <SectionHead index="02" id="How it works" title="How a setup gets made" lede="One example from start to finish. The numbers on the chart match the four steps underneath." />
            <SetupDemo />
          </div>
        </section>

        {/* Signal types */}
        <section id="signals" className="section section-tight">
          <div className="shell">
            <SectionHead index="03" id="Signals" title="Every signal explains itself" lede="Each setup says what kind of trade it is and why, written like a note from an analyst, not a ticker and two numbers." />
            <MotionGroup className="notes">
              {exampleSignals.map(s => (
                <article className="card note-card" key={s.kind}>
                  <p className="signal-top"><SignalTag kind={s.kind} /><span>{s.pair} · {s.timeframe}</span></p>
                  <p className="signal-body">{s.note}</p>
                  <dl className="levels">
                    <div><dt>Entry</dt><dd>{s.entry}</dd></div>
                    <div><dt>Stop</dt><dd>{s.stop}</dd></div>
                    <div><dt>Target</dt><dd>{s.target}</dd></div>
                  </dl>
                </article>
              ))}
            </MotionGroup>
            <p className="fine">Example signals. Real ones carry live prices.</p>
          </div>
        </section>

        {/* Trust */}
        <MotionSection className="section trust">
          <div className="shell">
            <p className="section-index"><span>04</span>Discipline</p>
            <p className="trust-text">The same rules, every candle, every pair. <span>SwiftChart doesn’t chase, doesn’t get bored and doesn’t revenge-trade. It checks the zone, the sweep and the regime every single time, and only speaks up when all three line up.</span></p>
            <div className="built-on">
              <p>Built on the data and tools traders already use</p>
              <ul>{builtOn.map(name => <li key={name}>{name}</li>)}</ul>
            </div>
          </div>
        </MotionSection>

        {/* Pricing */}
        <section id="pricing" className="section">
          <div className="shell">
            <SectionHead index="05" id="Pricing" title="Simple pricing" lede="Signals for $9.99. Every tool for $19.99. Billed monthly." />
            <div className="plans">
              {pricing.plans.map((plan, i) => (
                <PlanMotion className={`card plan plan-${plan.id}`} key={plan.id} index={i}>
                  <div className="plan-head">
                    <h3>{plan.name}</h3>
                    {plan.id === 'pro' && <span className="chip chip-blue">All tools</span>}
                  </div>
                  <p className="plan-summary">{plan.summary}</p>
                  <p className="plan-price"><CountPrice price={plan.price} delay={i * 140} /><span>{plan.period}</span></p>
                  <p className="plan-daily">{plan.daily}</p>
                  <ul className="ticks">
                    {plan.features.map(f => <li key={f}><Icon name="check" size={15} />{f}</li>)}
                  </ul>
                  <div className="plan-actions">
                    {pricing.checkoutAvailable ? (
                      <a className={`btn ${plan.id === 'pro' ? 'btn-primary' : 'btn-ghost'} btn-block`} href={pricing.checkoutUrl} target="_blank" rel="noopener noreferrer">{plan.cta}<span className="sr-only"> (opens in a new tab)</span></a>
                    ) : (
                      <>
                        <a className={`btn ${plan.id === 'pro' ? 'btn-primary' : 'btn-ghost'} btn-block`} href={links.signals} target="_blank" rel="noopener noreferrer">Start the Telegram bot<span className="sr-only"> (opens in a new tab)</span></a>
                        <p className="plan-soon"><span className="pending-dot" />Checkout opens soon</p>
                      </>
                    )}
                  </div>
                </PlanMotion>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section">
          <div className="shell faq-grid">
            <SectionHead index="06" id="FAQ" title="Questions" lede="Anything else, ask Agent Swift on Telegram." />
            <div className="faq-list">
              {faqs.map(f => <FaqItem key={f.question} question={f.question} answer={f.answer} />)}
            </div>
          </div>
        </section>

        {/* CTA */}
        <MotionSection className="cta">
          <div className="cta-glow" aria-hidden="true" />
          <div className="shell cta-inner">
            <h2>Let the setup find you.</h2>
            <p>Start with Basic for the signals, or go Pro for every tool.</p>
            <a className="btn btn-primary btn-lg" href="#pricing">Get started<Icon name="arrow" size={18} /></a>
          </div>
        </MotionSection>
      </main>

      <footer className="footer">
        <div className="shell">
          <div className="footer-grid">
            <div className="footer-brand">
              <Brand />
              <p>Crypto trade setups, sent to Telegram only when they are confirmed.</p>
            </div>
            <div className="footer-col">
              <p>Products</p>
              <a href="#product-signals">Signals</a>
              <a href="#product-web">Web App</a>
              <a href="#product-agent">Agent Swift</a>
            </div>
            <div className="footer-col">
              <p>Learn</p>
              <a href="#how">How it works</a>
              <a href="#signals">Signal types</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
            </div>
            <div className="footer-col">
              <p>Open</p>
              <a href={links.signals} target="_blank" rel="noopener noreferrer">Signals bot</a>
              <a href={links.agent} target="_blank" rel="noopener noreferrer">Agent Swift</a>
              <a href={links.app} target="_blank" rel="noopener noreferrer">Web app</a>
              {siteConfig.contactLinks.map(l => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
            </div>
          </div>
          <div className="footer-base">
            <p>© {new Date().getFullYear()} SwiftChart</p>
            <p className="disclaimer">SwiftChart provides market analysis for information only. It is not financial advice, and it does not place trades. Trading crypto carries a high risk of loss. Past setups do not predict future results.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
