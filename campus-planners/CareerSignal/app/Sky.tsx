import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import "./sky.css";

export default function Sky({
  studio = false,
  roles,
  select,
  edit,
  saved,
}: {
  studio?: boolean;
  roles: { name: string; score: number }[];
  select: (i: number) => void;
  edit: () => void;
  saved: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const [index, set] = useState(0);
  const role = roles[index];
  useEffect(() => {
    const el = ref.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function scroll() {
      if (!media.matches)
        el.style.setProperty(
          "--shift",
          Math.min(100, Math.max(0, -el.getBoundingClientRect().top * 0.22)) +
            "px",
        );
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  function enter() {
    document
      .getElementById("workspace")
      ?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  return (
    <section
      className={"sky " + (studio ? "dusk" : "day")}
      ref={ref}
      aria-label="Career explorer"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse")
          e.currentTarget.style.setProperty(
            "--wind",
            (e.clientX / innerWidth - 0.5) * 24 + "px",
          );
      }}
      onPointerLeave={(e) => e.currentTarget.style.setProperty("--wind", "0px")}
    >
      <svg
        className="bay"
        aria-hidden="true"
        viewBox="0 0 1440 650"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="water" x2="0" y2="1">
            <stop stopColor="var(--sea)" />
            <stop offset="1" stopColor="#fce4af" />
          </linearGradient>
          <g id="tower">
            {[0, 21].map((x) => (
              <path key={x} d={`M${x} 0 l-3 136 h10 L${x + 4} 0Z`} />
            ))}
            {[5, 16, 34, 60, 90, 116].map((y) => (
              <rect key={y} y={y} width="25" height="5" />
            ))}
          </g>
          <path
            id="pine"
            d="M0 0l-5 19 2 -1 -6 15 3 -2 -6 18 10 -2v9h4v-9l10 2 -6 -18 3 2 -6 -15 2 1z"
          />
        </defs>
        <g className="distance">
          <circle cx="330" cy="370" r="95" fill="#fff5c8" opacity=".92" />
          <g className="cloud" fill="white" opacity=".53">
            {[
              [50, 160],
              [984, 280],
              [1230, 80],
              [250, 366],
            ].map(([x, y]) => (
              <path
                key={x}
                transform={`translate(${x} ${y})`}
                d="M0 0q28 -8 52 -7q41 -36 84 -6q42 -4 57 7l60 6Z"
              />
            ))}
          </g>
          <path
            fill="var(--far)"
            d="M0 315L100 374 190 350 365 430 492 396 707 453 903 399 948 413 1120 355 1220 381 1440 280V600H0Z"
          />
          <path
            fill="var(--mid)"
            d="M0 380L220 433 300 410 522 463 590 444 760 464 950 424 1030 446 1440 354V575H0Z"
          />
          <path fill="url(#water)" d="M0 465H1440V650H0Z" />
          {Array.from({ length: 44 }, (_, i) => (
            <rect
              key={i}
              x={(i * 237) % 1430}
              y={470 + ((i * 23) % 110)}
              width={14 + ((i * 17) % 76)}
              height="2"
              fill="#fff7d4"
              opacity=".65"
            />
          ))}
        </g>
        <g className="near">
          <g fill="#bc5440" transform="translate(0 354)">
            <use href="#tower" x="125" />
            <use href="#tower" x="398" y="12" />
            <path d="M-20 92L630 110" stroke="#98493c" strokeWidth="7" />
            <path
              d="M-16 86 Q68 78 137 2 Q271 181 410 14 Q492 98 630 106"
              stroke="#bc5440"
              strokeWidth="3"
              fill="none"
            />
            {Array.from({ length: 25 }, (_, i) => (
              <path
                key={i}
                d={`M${140 + 10.7 * i} ${8 + 13.8 * i - 0.55 * i * i} V${95 + i * 0.32}`}
                stroke="#a85744"
              />
            ))}
          </g>
          <path
            fill="var(--ridge)"
            d="M0 454Q192 471 410 546L603 564Q920 515 1190 435L1440 400V650H0Z"
          />
          <g transform="translate(1180 166)">
            <path fill="#fdf1cf" d="M-37 330L-30 98H29L38 330Z" />
            <path fill="#c19d76" d="M10 98H29L38 330H13Z" />
            <path fill="#496460" d="M-33 98L0 0 33 98Z" />
            <path fill="#82a49b" d="M-33 98L0 0 10 98Z" />
            <path d="M0 -21V6" stroke="#664d32" strokeWidth="3" />
            <circle cy="-20" r="5" fill="#eaa537" />
            {[-24, -13, -2, 16].map((x) => (
              <rect
                key={x}
                x={x}
                y="108"
                width="7"
                height="35"
                rx="3"
                fill="#354858"
              />
            ))}
            {[98, 148, 185].map((y) => (
              <rect
                key={y}
                y={y}
                x="-35"
                width="70"
                height="5"
                fill="#b68e64"
              />
            ))}
            <circle
              cx="-10"
              cy="167"
              r="13"
              fill="#fffaf0"
              stroke="#53483b"
              strokeWidth="2"
            />
            <path
              d="M-10 156v11l8 3"
              fill="none"
              stroke="#53483b"
              strokeWidth="2"
            />
            {[-23, -13, -3, 19].map((x) => (
              <rect
                key={x}
                x={x}
                y="196"
                width="4"
                height="125"
                fill="#a08968"
                opacity=".6"
              />
            ))}
          </g>
          {[0, 1, 2].map((j) => (
            <g
              key={j}
              fill={["var(--ridge)", "var(--forest)", "var(--ink)"][j]}
            >
              {Array.from({ length: 74 }, (_, i) => (
                <use
                  href="#pine"
                  key={i}
                  transform={`translate(${i * 21 - 32} ${475 + 56 * j + 98 * Math.sin(i / 23) - i * 1.1 - ((i * 37) % 55)}) scale(${1 + ((i * 31) % 13) / 10})`}
                />
              ))}
              <path
                d={`M-30 ${490 + j * 55}Q670 ${691 + j * 48} 1480 ${410 + j * 55}V720H-30Z`}
              />
            </g>
          ))}
        </g>
        <g
          className="birds"
          fill="none"
          stroke="#244054"
          strokeWidth="3"
          strokeLinecap="round"
        >
          {[
            [128, 195],
            [83, 167],
            [169, 150],
          ].map(([x, y]) => (
            <path
              key={x}
              transform={`translate(${x} ${y})`}
              d="M0 0q12 -1 18 9q6 -11 18 -10"
            />
          ))}
        </g>
      </svg>
      <div className="intro">
        <span>
          {studio ? "CAREER SIGNAL UX" : "CAREER SIGNAL"} &nbsp; / &nbsp;{" "}
          {saved ? "YOUR PROFILE" : "SAMPLE PROFILE"}
        </span>
        <h1>
          {studio ? "Tell your" : "Find your"}{" "}
          <em>{studio ? "story." : "direction."}</em>
        </h1>
        <p>
          {studio
            ? "Connect your major to the work you want to do."
            : "Explore 44 careers through your skills, studies and goals."}
        </p>
        <div className="skyActions">
          <button onClick={enter}>
            {studio ? "Open studio" : "Explore rankings"} <ArrowDown />
          </button>
          <button onClick={edit}>
            {saved ? "Update profile" : "Make it yours"} <ArrowRight />
          </button>
        </div>
      </div>
      <div className="picker">
        <button
          aria-label="Previous match"
          onClick={() => set((index + roles.length - 1) % roles.length)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-live="polite"
          onClick={() => {
            select(index);
            if (studio) enter();
          }}
        >
          <span key={index}>
            <small>
              #{index + 1} &nbsp; / &nbsp; {role.score}% FIT
            </small>
            {role.name} <ArrowRight />
          </span>
        </button>
        <button
          aria-label="Next match"
          onClick={() => set((index + 1) % roles.length)}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
