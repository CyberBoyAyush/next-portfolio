import { ArrowUp, Heart } from 'lucide-react';
import { Identity, Socials } from './print';

export default function Footer() {
  return (
    <footer className="colophon">
      <div className="wrap">
        <Identity />
        <small>© 2026 Built with <Heart size={13} fill="currentColor" /> by Ayush Sharma</small>
        <Socials />
        <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}><ArrowUp size={19} /></button>
      </div>
    </footer>
  );
}
