import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, CalendarDays, Mail } from 'lucide-react';
import { XIcon } from './brand-icons';
import { useTheme } from './theme-provider';
import { Socials } from './print';
import AudienceSwitch from './audience-switch';
import { openCalModal, prefetchCal } from '@/lib/cal';

const TerminalCommand = lazy(() => import('./terminal-command'));
const TechTicker = lazy(() => import('./tech-ticker'));

const roles = ['a Full Stack Developer', 'an AI Engineer', 'an AI + Backend Guy', 'a Backend-Heavy Builder'];

function EngineerIntro() {
  const [role, setRole] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setRole(i => (i + 1) % roles.length), 3000);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <h1>Hi, I’m<br /><em>Ayush Sharma</em></h1>
      <p className="lead enter" key={role}>I’m {roles[role]}</p>
      <p className="bio">CTO at Kakiyo — 5M+ requests a day. I build scalable, backend-heavy AI applications engineered for production scale, low latency, and strong infrastructure. I focus on applied AI, end-to-end execution, and exceptional <strong>User Experience</strong> paired with robust <strong>System Design</strong>.</p>
    </>
  );
}

const orbitPath = 'M72 330 C-25 438 54 494 327 367 S654 106 473 158';

function Portrait({ founder }: { founder: boolean }) {
  return (
    <figure className="portrait">
      <div className="sun" />
      <div className="bust">
        <img
          src={founder ? '/images/ayush-print.webp' : '/images/ayush-mono.webp'}
          width={founder ? 760 : 760}
          height={founder ? 1014 : 760}
          alt="Ayush Sharma — CTO and founding engineer"
          fetchPriority="high"
          decoding="sync"
        />
      </div>
      <svg className="orbit" viewBox="0 0 600 570" fill="none" aria-hidden="true">
        <path d={orbitPath} stroke="currentColor" strokeWidth="1.6" />
        <path d="M74 342 C-14 437 51 504 341 360 S632 118 475 161" stroke="currentColor" strokeWidth=".8" />
        <path className="orbit-trace" d={orbitPath} pathLength="100" strokeWidth="3.6" strokeLinecap="round" />
        <g className="glints" fill="currentColor">
          <path d="M109 80Q110 137 159 137Q110 138 109 194Q108 138 59 137Q108 137 109 80" />
          <path d="M60 62Q61 90 84 90Q61 91 60 119Q59 91 36 90Q59 90 60 62" />
          <path d="M537 303Q539 347 576 347Q539 349 537 393Q535 349 498 347Q535 347 537 303" />
          <circle cx="418" cy="318" r="8" />
        </g>
      </svg>
    </figure>
  );
}

export function Schedule({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  return (
    <button
      type="button"
      className="pill primary"
      onPointerEnter={() => prefetchCal(theme)}
      onFocus={() => prefetchCal(theme)}
      onClick={() => void openCalModal(theme)}
    >
      <CalendarDays size={18} />{children}<ArrowUpRight size={18} />
    </button>
  );
}

export default function Hero({ founder = false }: { founder?: boolean }) {
  return (
    <section id="home" className={`wrap hero ${founder ? 'founder' : 'engineer'}`}>
      <div className="cover">
        <div className="intro">
          <div className="status"><i />{founder ? 'Currently shipping' : 'Available for work'} <span /> CTO at <a target="_blank" rel="noreferrer" href="https://kakiyo.com">Kakiyo</a></div>
          {founder ? <>
            <h1>I already run<br /><em>production.</em></h1>
            <p className="lead">5M+ requests a day. Tell me the outcome — <strong>I’ll ship it.</strong></p>
            <p className="bio">CTO at <a href="https://kakiyo.com" target="_blank" rel="noreferrer">kakiyo.com</a>. Replaced a BaaS with a custom stack, moved 40M+ rows with zero downtime, cut errors ~90%, and dropped infra <strong>$1.2k/mo → $200/mo</strong>. I still ship product end-to-end — plugins and products on the side.</p>
          </> : <EngineerIntro />}
          <div className="actions">
            <Schedule>{founder ? 'Schedule a call' : 'Schedule Call'}</Schedule>
            {founder ? <a href="/x" className="pill"><XIcon size={16} />DM me</a> : <a href="#contact" className="pill"><Mail size={16} />Get in touch</a>}
          </div>
        </div>
        <Portrait founder={founder} />
      </div>
      <div className="hero-rail">
        <AudienceSwitch founder={founder} />
        <a className="scroll-hint" href={founder ? '#receipts' : '#skills'}><ArrowDown size={15} />Scroll to explore</a>
        {founder ? <Socials /> : <Suspense fallback={null}><TerminalCommand /></Suspense>}
      </div>
      {!founder && <><Suspense fallback={null}><TechTicker /></Suspense><Socials /></>}
    </section>
  );
}
