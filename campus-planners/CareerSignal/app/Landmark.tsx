const landmarks: Record<string, string> = {
  Princeton: "Cleveland Tower|gothic",
  MIT: "Great Dome|dome",
  Harvard: "Memorial Hall|spire",
  Stanford: "Hoover Tower|bell",
  Yale: "Harkness Tower|gothic",
  UChicago: "Rockefeller Chapel|gothic",
  Duke: "Duke Chapel|gothic",
  "Johns Hopkins": "Gilman Hall|cupola",
  Northwestern: "Weber Arch|arch",
  Penn: "College Hall|spire",
  Caltech: "Beckman Auditorium|tent",
  Cornell: "McGraw Tower|clock",
  Brown: "University Hall|cupola",
  Dartmouth: "Baker Tower|spire",
  Columbia: "Low Memorial Library|dome",
  "UC Berkeley": "The Campanile|clock",
  Rice: "Lovett Hall|gate",
  UCLA: "Royce Hall|twin",
  Vanderbilt: "Kirkland Hall|clock",
  "Carnegie Mellon": "Hamerschlag Hall|bell",
  Michigan: "Burton Memorial Tower|clock",
  "Notre Dame": "Golden Dome|dome",
  WashU: "Brookings Hall|gate",
  Georgetown: "Healy Hall|spire",
  Emory: "Candler Library|hall",
  NYU: "Washington Square Arch|arch",
  USC: "Doheny Memorial Library|hall",
  "UC Davis": "Water Tower|water",
  "UC Irvine": "Aldrich Park|park",
  "UC Riverside": "Bell Tower|square",
  "UC San Diego": "Geisel Library|geisel",
  UCSF: "Parnassus Heights|city",
  "UC Santa Barbara": "Storke Tower|square",
  "UC Santa Cruz": "Coast redwoods|trees",
  "UC Merced": "New Beginnings sculpture|beginnings",
};
export default function Landmark({ school }: { school: string }) {
  const [name, type] = landmarks[school].split("|");
  const gold = "var(--trim)",
    dark = "var(--college)";
  const tall = ["gothic", "clock", "bell", "spire", "square"].includes(type);
  const facade = ["cupola", "hall", "dome", "twin", "gate", "spire"].includes(
    type,
  );
  return (
    <figure className="landmark" key={school}>
      <svg viewBox="0 0 300 180" aria-hidden="true" fill="#fff5da">
        <circle cx="185" cy="82" r="66" fill={gold} opacity=".82" />
        <path
          d="M0 164Q65 100 149 143T300 121V178H0Z"
          fill="white"
          opacity=".22"
        />
        <path
          d="M35 64q12 0 16 8q5 -9 15 -8M85 40q8 0 11 6q4 -6 12 -6"
          stroke="white"
          fill="none"
          strokeWidth="2"
        />
        {facade && (
          <g>
            <path d="M46 177V114L150 90L254 114V177Z" />
            <path
              d="M37 118L150 85L263 118Z"
              fill={gold}
              stroke={dark}
              strokeWidth="3"
            />
            {Array.from({ length: 12 }, (_, i) => (
              <rect
                key={i}
                x={56 + i * 16}
                y="125"
                width="10"
                height="52"
                rx="5"
                fill={dark}
              />
            ))}
          </g>
        )}
        {["dome", "cupola"].includes(type) && (
          <g>
            <path
              d="M100 97V78A50 48 0 0 1 200 78V97Z"
              fill={school === "Notre Dame" ? gold : "#fff5da"}
              stroke={dark}
              strokeWidth="3"
            />
            <path d="M95 79H205M150 31V13" stroke={dark} strokeWidth="5" />
          </g>
        )}
        {["gate", "twin"].includes(type) &&
          [43, 205].map((x) => (
            <g key={x}>
              <path
                transform={`translate(${x} 0)`}
                d="M0 177V68H52V177M-4 68L26 48L56 68Z"
              />
              {[6, 21, 36].map((d) => (
                <rect
                  key={d}
                  x={x + d}
                  y="78"
                  rx="5"
                  width="10"
                  height="33"
                  fill={dark}
                />
              ))}
            </g>
          ))}
        {tall && (
          <g>
            <path d="M126 177L130 59H170L174 177Z" />
            <path fill={dark} opacity=".27" d="M160 59H170L174 177H161Z" />
            {type === "gothic" ? (
              <path d="M124 66L128 21L134 49H141L144 40H156L160 49H166L173 21L176 66Z" />
            ) : type === "bell" ? (
              <path d="M128 60a22 24 0 0 1 44 0Z" />
            ) : (
              type !== "square" && (
                <path d="M127 60L150 4L173 60Z" fill="#87b5ab" stroke={dark} />
              )
            )}
            {[134, 144, 154, 164].map((x) => (
              <rect
                key={x}
                x={x}
                y="65"
                width="5"
                height="20"
                rx="2"
                fill={dark}
              />
            ))}
            {type === "clock" && (
              <>
                <circle
                  cx="145"
                  cy="100"
                  r="10"
                  stroke={dark}
                  strokeWidth="2"
                />
                <path
                  d="M145 92V100L152 103"
                  stroke={dark}
                  strokeWidth="2"
                  fill="none"
                />
              </>
            )}
            <path
              d="M135 117V175M145 117V175M155 117V175"
              stroke={dark}
              opacity=".4"
              strokeWidth="3"
            />
          </g>
        )}
        {type === "arch" && (
          <path d="M77 177V48H69V32H231V48H223V177H191V117A41 41 0 0 0 109 117V177Z" />
        )}
        {type === "tent" && (
          <path d="M52 177V124H22Q142 74 150 28Q158 74 278 124H248V177Z" />
        )}
        {type === "geisel" && (
          <>
            <path d="M120 177L78 113H222L180 177Z" />
            {[0, 1, 2, 3, 4].map((n) => (
              <rect
                key={n}
                x={30 + Math.abs(n - 2) * 18}
                y={45 + n * 16}
                width={240 - Math.abs(n - 2) * 36}
                height="16"
                stroke={dark}
                strokeWidth="4"
              />
            ))}
          </>
        )}
        {type === "water" && (
          <>
            <path
              d="M113 177L126 89L186 177M126 177L174 89L187 177"
              fill="none"
              stroke="white"
              strokeWidth="6"
            />
            <rect x="98" y="36" width="104" height="68" rx="24" />
            <text
              x="150"
              y="78"
              textAnchor="middle"
              fill={dark}
              fontWeight="bold"
            >
              UC DAVIS
            </text>
          </>
        )}
        {type === "beginnings" && (
          <path d="M149 177Q5 66 138 20Q38 72 149 177M152 177Q293 66 162 20Q258 81 152 177" />
        )}
        {type === "city" &&
          [50, 100, 150, 200].map((x) => (
            <rect
              key={x}
              x={x}
              y={40 + (x % 87)}
              height={138 - (x % 87)}
              width="46"
            />
          ))}
        {["trees", "park"].includes(type) &&
          [60, 105, 150, 195, 240].map((x, i) => (
            <g key={x}>
              <rect x={x - 4} y="100" width="8" height="78" />
              {type === "trees" ? (
                <path d={`M${x} ${10 + ((i * 29) % 65)}l-29 105h58z`} />
              ) : (
                <circle cx={x} cy={96 - (i % 3) * 13} r="37" />
              )}
            </g>
          ))}
        <path d="M8 177H292" stroke="white" strokeWidth="3" />
      </svg>
      <figcaption>{name}</figcaption>
    </figure>
  );
}
