// A single ink engraving keeps the inline dossier light at feed size.
export function CoverArt({ code }: { code: string }) {
  return (
    <svg
      className="cover-art"
      aria-hidden="true"
      viewBox="0 0 300 240"
      fill="none"
    >
      <defs>
        <pattern
          id="hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(30)"
        >
          <path d="M0 0v5" stroke="#5c5848" strokeWidth="1.4" />
        </pattern>
        <pattern id="rule" width="7" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 8h7" stroke="#928368" strokeWidth=".7" />
        </pattern>
      </defs>
      <g transform="rotate(-9 150 128)" stroke="#403c31" strokeLinejoin="round">
        <path
          d="m35 70 77-3 14 10 134-3 4 121-226 4z"
          fill="url(#hatch)"
          transform="translate(4 5)"
        />
        <path
          d="M31 62h81l12 11h133v119H31z"
          fill="#c6ac78"
          strokeWidth="2.2"
        />
        <path
          d="M49 55h173v122H49z"
          fill="#f8f4e9"
          transform="rotate(8 120 80)"
        />
        <path d="M75 43h150v125H75z" fill="#fffdf7" strokeWidth="1.6" />
        <path d="M88 55h45v49H88z" fill="url(#hatch)" />
        <path
          d="M91 102q2-12 15-15v-7q-9-5-6-17 9-12 19-1 3 12-5 18v6q13 4 16 16z"
          fill="#4d5044"
        />
        <path
          d="M144 60h65m-65 7h49m-49 13h62m-62 6h56m-56 6h43"
          strokeWidth="2"
        />
        <path
          d="M30 98h93l11 9h120l-5 88H35z"
          fill="#d9c39c"
          strokeWidth="2.3"
        />
        <path
          d="M36 103h83l11 9h117l-4 76H41z"
          fill="url(#rule)"
          strokeWidth=".6"
        />
        <path d="M54 127h108v43H54z" fill="#eee4cd" strokeWidth="1.3" />
        <text
          x="63"
          y="144"
          stroke="none"
          fill="#494336"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="2"
        >
          ALIBI LEDGER
        </text>
        <text
          x="63"
          y="160"
          stroke="none"
          fill="#43392c"
          fontSize="14"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {code}
        </text>
      </g>
      <g stroke="#34372f" transform="rotate(-38 210 130)">
        <path d="M205 149h11v24h-11z" fill="#a28d61" strokeWidth="2" />
        <rect
          x="200"
          y="169"
          width="20"
          height="58"
          rx="6"
          fill="#555649"
          strokeWidth="2.5"
        />
        <path d="M204 175v44m5-44v45m5-43v39" stroke="#c6baa1" />
        <circle cx="210" cy="112" r="42" fill="#ae9870" strokeWidth="2.6" />
        <circle
          cx="210"
          cy="112"
          r="37"
          fill="#eee7d1"
          fillOpacity=".89"
          strokeWidth="2"
        />
        <path
          d="M184 107q4-18 20-23m-20 30 1 4"
          stroke="#fffdf5"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M190 121h39m-38 5h31m-27 5h27"
          stroke="#8e8067"
          strokeWidth="1.4"
        />
      </g>
      <g transform="translate(65 169) rotate(-9)" stroke="#7c241d">
        <path
          d="m0-21 7 2 7 1 4 6 4 7-2 7-1 6-7 5-6 4-7-2-7-1-6-6-4-6 1-8 1-7 6-4z"
          fill="#ae3b2c"
          strokeWidth="2"
        />
        <circle r="15" fill="#9d3025" stroke="#d27757" strokeWidth="2" />
        <text
          x="0"
          y="5"
          textAnchor="middle"
          stroke="none"
          fill="#efd2a4"
          fontSize="15"
          fontFamily="Georgia"
        >
          Aℒ
        </text>
      </g>
    </svg>
  );
}
