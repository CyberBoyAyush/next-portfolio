import type { LogoConcept } from '@/lib/logos';

export const signatures = [
  {
    id: 1,
    name: 'Slipstream',
    story: 'The foot of my A sweeps straight into Sharma’s S.',
    glyph: (
      <path
        fillRule="evenodd"
        d="M1 47 20 20Q22 17 26 17H32L34 37Q34.3 40 38 40H47Q50 40 50 37.5Q50 35.5 47.8 35.5H44C34 35.5 35 17 48 17H63L58 24H47Q44 24 44 26.5Q44 28.5 46.2 28.5H51C62 28.5 59 47 46 47H34Q27 47 26 41H14.5L10.5 47ZM18.7 34.5H25.5L24.6 25Z"
      />
    ),
  },
  {
    id: 2,
    name: 'Double Bowl',
    story: 'The first two letters of Ayush share a single rounded stem.',
    glyph: (
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        d="M32 26a12.5 12.5 0 1 1-25 0 12.5 12.5 0 1 1 25 0ZM32 38.5V13.5M32 26a12.5 12.5 0 0 0 25 0M57 13.5V38C57 50 47 57 36 52"
      />
    ),
  },
  {
    id: 3,
    name: 'Domain Square',
    story: 'I folded the four letters of aysh.me into two rows.',
    glyph: (
      <path
        fillRule="evenodd"
        d="M4 30V17C4 9 9 4 17 4S30 9 30 17V30H22V24H12V30ZM12 18H22V16A5 5 0 0 0 12 16ZM33 4H42L47 14 52 4H61L51 21V30H43V21ZM30 34V40.5H13A1.75 1.75 0 0 0 13 44H22A8 8 0 0 1 22 60H4V53.5H21A1.75 1.75 0 0 0 21 50H12A8 8 0 0 1 12 34ZM34 34H42V43.5H52V34H60V60H52V50.5H42V60H34Z"
      />
    ),
  },
  {
    id: 4,
    name: 'Single Thread',
    story: 'One unbroken line connects my initials like a trace through my code.',
    glyph: (
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        d="M5 50 17 17C18.5 13 23.5 13 25 17L35 44Q37.2 50 44 50H49A9 9 0 0 0 49 32H45A9 9 0 0 1 45 14H57"
      />
    ),
  },
  {
    id: 5,
    name: 'Proof Cut',
    story: 'A diagonal incision breaks the heavy stroke of my byline initial.',
    glyph: (
      <path
        fillRule="evenodd"
        d="M3 57V54C8 54 10 52 12 47L30 6H35L45 30 35 35 27 16 18.5 36H33L26 40H17L14 47C12 52 14 54 21 54V57ZM36.5 39 46.5 34 53 49Q55 54 61 54V57H35V54Q44 54 41.5 49Z"
      />
    ),
  },
] as const satisfies readonly LogoConcept[];
