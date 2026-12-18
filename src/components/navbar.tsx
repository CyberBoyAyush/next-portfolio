import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { usePathname } from '@/lib/navigation';
import { Identity, Socials } from './print';
import { useTheme } from './theme-provider';
import Link from './link';

const links = [['Home', '/'], ['Projects', '/projects'], ['Blogs', '/blogs']];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, font, toggleTheme, toggleFont } = useTheme();
  const [open, setOpen] = useState(false);
  const fontLabel = `Switch to ${font === 'geist' ? 'JetBrains Mono' : 'Geist Sans'}`;
  const themeLabel = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="masthead" onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
      <div className="wrap mast-inner">
        <Identity />
        <nav id="site-menu" aria-label="Main" data-open={open} onClick={() => setOpen(false)}>
          {links.map(([label, href]) => (
            <Link key={href} href={href} className={pathname === href || pathname.startsWith(`${href}/`) ? 'current' : ''}>{label}</Link>
          ))}
          <a className="compact" href={pathname === '/' ? '#contact' : '/#contact'}>Contact</a>
          <div className="compact"><Socials /></div>
        </nav>
        <div className="nav-actions">
          <button type="button" title={fontLabel} aria-label={fontLabel} onClick={toggleFont}>Aa</button>
          <button type="button" title={themeLabel} aria-label={themeLabel} onClick={toggleTheme}>{theme === 'dark' ? <Sun /> : <Moon />}</button>
          <a className="pill" href={pathname === '/' ? '#contact' : '/#contact'}>Let’s talk <ArrowUpRight /></a>
          <button className="compact" type="button" aria-label="Menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}
