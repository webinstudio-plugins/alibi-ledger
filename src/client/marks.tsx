import type { Suspect } from '../shared/api';

const paths = {
  file: 'M4 6h6l2 2h8v11H4z M4 10h16',
  archive: 'M3 5h18v4H3z M5 9v11h14V9 M10 13h4',
  board: 'M4 19h16 M6 15v-5 M12 15V4 M18 15V8',
  sound: 'M3 10h4l5-5v14l-5-5H3z M15 9q3 3 0 6 M18 6q6 6 0 12',
  mute: 'M3 10h4l5-5v14l-5-5H3z M16 9l6 6 M22 9l-6 6',
  clock: 'M12 3a9 9 0 1 0 .01 0 M12 7v5l4 2',
  arrow: 'M4 12h15 M14 6l6 6-6 6',
  check: 'm4 12 5 5L21 5',
  close: 'm5 5 14 14 M19 5 5 19',
  stamp:
    'M5 14h14l2 5H3z M9 14v-3q3-1 1-5a2.5 2.5 0 1 1 4 0q-2 4 1 5v3 M4 22h16',
  glass: 'M10 3a7 7 0 1 0 .01 0 M15 15l6 6',
  seal: 'm12 2 3 2 4 1 1 4 2 3-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-3 1-4 4-1z M8 12l3 3 5-6',
  copy: 'M8 8h12v13H8z M16 8V3H3v14h5',
};
export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof paths;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Portrait({
  person,
  index,
}: {
  person: Suspect;
  index: number;
}) {
  const hair = [
    'M17 25q0-19 15-18 15 1 14 17l-7-9-10 5-10 1z',
    'M16 24q-3-9 4-14 2-8 9-4 9-6 14 1 9 3 4 14l-6-6-18 3z',
    'M14 21l5-3 3-10 16-1 6 10 7 3-5 3-27 1z',
    'M16 24q-2-15 12-18 20-2 19 21l-6-4-4-10q-5 8-18 8z',
  ];
  return (
    <svg
      className="portrait"
      aria-hidden="true"
      viewBox="0 0 64 62"
      style={{ color: person.accentTone }}
    >
      <rect width="64" height="62" fill="#eee7d8" />
      <path
        d="M0 13h64M0 21h64M0 29h64M0 37h64M0 45h64M0 53h64"
        stroke="currentColor"
        opacity=".18"
      />
      <path d="M3 65q0-18 16-23l7-3h12l9 4q15 5 15 22" fill="currentColor" />
      <path
        d="m24 39 7 16 9-16-4-3V25H26v12z"
        fill="#dac9a3"
        stroke="currentColor"
      />
      <path
        d="M18 21q0-12 13-12 15 0 15 14l-2 9-8 9-7 1-8-7z"
        fill="#ecddbc"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d={hair[index % 4]} fill="currentColor" />
      <path
        d="m21 25 7-1m7 0 6 1m-10 1-2 7h4m-6 3q5 2 9-1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {index % 2 === 0 && (
        <path
          d="M19 24h11v6h-9z M33 24h11l-2 6h-9z M30 26h3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      )}
      <path d="m16 45 10 16m23-16L39 61" stroke="#efe5ce" fill="none" />
      <rect x="39" y="48" width="24" height="13" fill="currentColor" />
      <text
        x="51"
        y="58"
        textAnchor="middle"
        fontSize="9"
        fill="white"
        fontFamily="monospace"
      >
        {person.monogram}
      </text>
    </svg>
  );
}
