import type { LogoConcept } from '@/lib/logos';

export const symbols = [
  {
    id: 6,
    name: 'Apsis',
    story: 'A lone satellite traces the orbit from aysh.me through the A in Ayush.',
    glyph: (
      <g>
        <path
          fillRule="evenodd"
          d="M54 32a22 22 0 1 1-44 0 22 22 0 1 1 44 0ZM16 45l13-28h6l13 28h-7l-4-9-12 5-2 4Zm11.5-11 7.5-3-3-7Z"
        />
        <path d="M11 31C1 42 4 45 13 43l3 4C-1 51-3 43 11 31ZM50 25q11-6 10-11 6 7-8 16Z" />
        <circle cx="53" cy="12" r="4.5" />
      </g>
    ),
  },
  {
    id: 7,
    name: 'Bytepaw',
    story: 'The cat that follows my cursor on aysh.me gets angle-bracket eyes for my cyberboyayush handle.',
    glyph: (
      <path
        fillRule="evenodd"
        d="M8 9Q8 6 11 8L24 17Q32 15 40 17L53 8Q56 6 56 9L55 29 61 37 54 38 59 44 50 45Q44 55 32 55T14 45L5 44 10 38 3 37 9 29ZM24 26l-10 8 10 8 3-4-5-4 5-4Zm16 0-3 4 5 4-5 4 3 4 10-8Zm-12 15 4 5 4-5Z"
      />
    ),
  },
  {
    id: 8,
    name: 'Throughput',
    story: 'Five bands fold into Sharma’s S, one for each million of the 5M+ requests we serve daily at Kakiyo.',
    glyph: (
      <path d="M24 7h37L50 18H13ZM10 21h16l-12 16-9-9Zm8 17 9-12h19l-9 12Zm20 5 12-16 9 9-5 7ZM3 57l11-11h37L40 57Z" />
    ),
  },
  {
    id: 9,
    name: 'Dilli Port',
    story: 'A square socket cuts into a pointed arch borrowed from the gateways of my home city, Delhi.',
    glyph: (
      <path
        fillRule="evenodd"
        d="M5 57V29h5V18h7V11L32 5l15 6v7h7v11h5v28H45V39c0-8-5-13-13-18-8 5-13 10-13 18v18ZM11 36v15h3V36Zm39 0v15h3V36ZM24 57V40q0-7 8-12 8 5 8 12v17h-5V45h-6v12Z"
      />
    ),
  },
  {
    id: 10,
    name: 'Clock Edge',
    story: 'I cut a timing mark into the twelve-ray printer’s star as a nod to the latency I track at Kakiyo.',
    glyph: (
      <g>
        <path d="M30 2h9v7h-9Zm0 11h6l-2.5 9h-3Z" />
        {Array.from({ length: 11 }, (_, index) => (
          <path
            key={index}
            transform={`rotate(${30 * (index + 1)} 32 32)`}
            d="M39 2v10c-4 1-5.5 5-5.5 10h-3C29 13 31 6 39 2Z"
          />
        ))}
      </g>
    ),
  },
] as const satisfies readonly LogoConcept[];
