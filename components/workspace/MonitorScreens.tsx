/**
 * Live content for the monitor. Every size uses container-query units (cqw),
 * so the screens scale with the illustration at any viewport width.
 * Note: the character's head covers the lower-middle of the screen, so key
 * content sits along the top and sides.
 */

export const screens = [
  { id: "code", label: "Code", caption: "Writing the components behind this portfolio" },
  { id: "eutopia", label: "EUTOPIA", caption: "EUTOPIA: weather app, UI preview" },
  { id: "healix", label: "HEALIX", caption: "HEALIX: report simplifier & assistant, UI preview" },
  { id: "design", label: "Design", caption: "Designing the layout of this portfolio" },
  { id: "game", label: "1% Challenge", caption: "The 1% Challenge: world building in Roblox Studio" },
] as const;

export function MonitorScreen({ index }: { index: number }) {
  const id = screens[index]?.id ?? "code";
  return (
    <div key={id} className="screen-in absolute inset-0">
      {id === "code" && <CodeScreen />}
      {id === "eutopia" && <EutopiaScreen />}
      {id === "healix" && <HealixScreen />}
      {id === "design" && <DesignScreen />}
      {id === "game" && <GameScreen />}
    </div>
  );
}

type Tok = [string, string];
const K = "#E07B6E"; // keyword
const F = "#E8BC7E"; // function / component
const S = "#A8C08F"; // string
const P = "#DCC4A3"; // plain
const C = "#7D6F60"; // comment

const code: Tok[][] = [
  [["// studio.tsx", C]],
  [["export function ", K], ["Portfolio", F], ["() {", P]],
  [["  const ", K], ["ideas = ", P], ["useCuriosity", F], ["();", P]],
  [["  return ", K], ["(", P]],
  [["    <", P], ["Experience", F]],
  [["      design=", P], ['"intentional"', S]],
  [["      code=", P], ['"precise"', S]],
  [["      ideas={ideas}", P]],
  [["    />", P]],
  [["  );", P]],
  [["}", P]],
];

function CodeScreen() {
  return (
    <div className="flex h-full bg-[#171311] font-mono text-[2.15cqw] leading-[1.75]">
      <div className="w-[15%] space-y-[1.2cqw] border-r border-white/5 bg-[#120f0d] p-[1.8cqw]">
        {["app", "components", "hero", "data"].map((f, i) => (
          <div key={f} className={`truncate ${i === 2 ? "text-[#E8BC7E]" : "text-[#7D6F60]"}`}>
            ▸ {f}
          </div>
        ))}
      </div>
      <div className="flex-1">
        <div className="flex h-[9%] items-end gap-[0.6cqw] bg-[#120f0d] px-[1.2cqw]">
          <span className="rounded-t-[0.6cqw] bg-[#171311] px-[1.6cqw] py-[0.5cqw] text-[#DCC4A3]">Portfolio.tsx</span>
          <span className="px-[1.6cqw] py-[0.5cqw] text-[#7D6F60]">projects.ts</span>
        </div>
        <div className="px-[2cqw] pt-[1.6cqw]">
          {code.map((line, i) => (
            <div key={i} className="flex">
              <span className="w-[4.5cqw] shrink-0 text-right text-[#4a3f37]">{i + 1}</span>
              <span className="type-line ml-[2cqw] whitespace-pre" style={{ animationDelay: `${i * 0.28}s` }}>
                {line.map(([t, c], j) => (
                  <span key={j} style={{ color: c }}>
                    {t}
                  </span>
                ))}
              </span>
            </div>
          ))}
          <span className="caret ml-[6.5cqw] inline-block h-[3cqw] w-[0.8cqw] bg-[#E07B6E] align-middle" />
        </div>
      </div>
    </div>
  );
}

function EutopiaScreen() {
  return (
    <div className="flex h-full flex-col bg-[#F4EDE3] text-[#2A211C]">
      <div className="flex h-[12%] items-center justify-between bg-[#1E1714] px-[3cqw]">
        <span className="font-display text-[3.4cqw] tracking-wide text-[#F2E6D4]">EUTOPIA</span>
        <span className="flex items-center gap-[0.8cqw] rounded-full bg-[#3a2d26] px-[1.6cqw] py-[0.4cqw] text-[1.8cqw] font-semibold text-[#DCC4A3]">
          <span className="h-[1.2cqw] w-[1.2cqw] rounded-full border-[0.3cqw] border-[#DCC4A3]" />
          Kolkata
        </span>
      </div>
      <div className="grid flex-1 grid-cols-[1.2fr_1.4fr_1fr] gap-[2cqw] p-[2.4cqw]">
        <div className="relative overflow-hidden rounded-[1.2cqw] bg-[#1E1714] p-[2cqw] text-[#F2E6D4]">
          <span className="absolute -right-[3cqw] -top-[3cqw] h-[14cqw] w-[14cqw] rounded-full bg-[#E9B44C] shadow-[0_0_4cqw_#d0743c]" />
          <p className="relative text-[1.8cqw] font-semibold uppercase tracking-wider text-[#DCC4A3]">Now</p>
          <p className="relative mt-[4cqw] font-display text-[8cqw] leading-none">28°</p>
          <p className="relative mt-[0.8cqw] text-[1.9cqw] text-[#DCC4A3]">Mostly sunny</p>
        </div>
        <div className="rounded-[1.2cqw] bg-white p-[1.8cqw] shadow-sm">
          <p className="text-[1.9cqw] font-bold uppercase tracking-wider text-[#d0743c]">Hourly</p>
          <div className="mt-[1.6cqw] grid grid-cols-5 gap-[1cqw] text-center text-[1.7cqw] font-semibold">
            {[27, 28, 29, 26, 25].map((t, i) => (
              <div key={i} className="flex flex-col items-center gap-[0.8cqw]">
                <span className={`h-[2.6cqw] w-[2.6cqw] rounded-full ${i === 3 ? "bg-[#5F8A8B]" : "bg-[#E9B44C]"}`} />
                <span>{t}°</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-[1cqw] rounded-[1.2cqw] bg-white p-[1.6cqw] shadow-sm">
          <p className="text-[1.9cqw] font-bold uppercase tracking-wider text-[#d0743c]">This week</p>
          {["Mon", "Tue", "Wed", "Thu"].map((d, i) => (
            <div key={d} className="flex items-center gap-[1cqw] text-[1.7cqw] font-semibold">
              <span className="w-[4.5cqw]">{d}</span>
              <span className={`h-[1.8cqw] w-[1.8cqw] rounded-full ${i === 2 ? "bg-[#5F8A8B]" : "bg-[#E9B44C]"}`} />
              <span className="h-[0.8cqw] flex-1 rounded-full bg-[#E9DCCB]">
                <span className="block h-full rounded-full bg-[#d0743c]" style={{ width: `${80 - i * 12}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HealixScreen() {
  return (
    <div className="flex h-full flex-col bg-[#EEF4F1] text-[#16302B]">
      <div className="flex h-[12%] items-center justify-between bg-white px-[3cqw] shadow-sm">
        <span className="flex items-center gap-[1cqw] text-[3cqw] font-bold tracking-wide">
          <span className="grid h-[3.6cqw] w-[3.6cqw] place-items-center rounded-[0.8cqw] bg-[#5fa79a] text-[2.4cqw] text-white">+</span>
          HEALIX
        </span>
        <div className="flex gap-[0.8cqw] text-[1.8cqw] font-semibold">
          <span className="rounded-full bg-[#16302B] px-[1.4cqw] py-[0.3cqw] text-white">EN</span>
          <span className="rounded-full bg-[#DCEBE6] px-[1.4cqw] py-[0.3cqw]">বাংলা</span>
          <span className="rounded-full bg-[#DCEBE6] px-[1.4cqw] py-[0.3cqw]">हिंदी</span>
        </div>
      </div>
      <div className="grid flex-1 grid-cols-[1.1fr_1fr] gap-[2.4cqw] p-[2.4cqw]">
        <div className="rounded-[1.2cqw] bg-white p-[2cqw] shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[2.1cqw] font-bold">Lab report</p>
            <span className="rounded-full bg-[#DCEBE6] px-[1.2cqw] py-[0.2cqw] text-[1.6cqw] font-semibold text-[#2f7a6c]">Simplified</span>
          </div>
          {[70, 52, 84, 60].map((w, i) => (
            <div key={i} className="mt-[1.6cqw] flex items-center gap-[1.2cqw]">
              <span className={`h-[1.6cqw] w-[1.6cqw] rounded-full ${i === 1 ? "bg-[#E9B44C]" : "bg-[#5fa79a]"}`} />
              <span className="h-[1cqw] rounded-full bg-[#D5E3DE]" style={{ width: `${w}%` }} />
            </div>
          ))}
          <svg viewBox="0 0 200 40" className="mt-[2cqw] w-full" aria-hidden="true">
            <path className="pulse-line" d="M0 22 H60 L70 8 L82 34 L94 14 L102 22 H200" stroke="#5fa79a" strokeWidth="3" fill="none" />
          </svg>
        </div>
        <div className="flex flex-col gap-[1.4cqw] text-[1.9cqw] leading-snug">
          <p className="self-end rounded-[1.4cqw] rounded-br-[0.3cqw] bg-[#16302B] px-[1.8cqw] py-[1.2cqw] text-white">
            What does my report mean?
          </p>
          <p className="rounded-[1.4cqw] rounded-bl-[0.3cqw] bg-white px-[1.8cqw] py-[1.2cqw] shadow-sm">
            Here&apos;s a simple summary of each value, with the original numbers kept alongside.
          </p>
        </div>
      </div>
    </div>
  );
}

function DesignScreen() {
  return (
    <div className="flex h-full flex-col bg-[#2A2522] text-[#DCC4A3]">
      <div className="flex h-[9%] items-center gap-[2cqw] bg-[#1C1917] px-[2cqw] text-[1.8cqw]">
        <span className="flex gap-[0.8cqw]">
          <i className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-[#E07B6E]" />
          <i className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-[#E9B44C]" />
          <i className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-[#A8C08F]" />
        </span>
        <span className="text-[#B4A693]">portfolio / hero — v3</span>
      </div>
      <div className="flex flex-1">
        <div className="w-[20%] space-y-[1.2cqw] border-r border-white/5 bg-[#211D1B] p-[1.8cqw] text-[1.8cqw]">
          <p className="font-semibold uppercase tracking-wider text-[#7D6F60]">Layers</p>
          {["Hero", "Portrait", "Heading", "Nav", "Buttons"].map((l, i) => (
            <p key={l} className={`truncate rounded-[0.5cqw] px-[0.8cqw] ${i === 2 ? "bg-[#A7352D] text-white" : ""}`}>
              ▢ {l}
            </p>
          ))}
        </div>
        <div className="relative flex-1 bg-[#3A3330] p-[3cqw]">
          <div className="relative h-full overflow-hidden rounded-[0.6cqw] bg-[#100E0D] shadow-lg">
            <p className="px-[2cqw] pt-[1.5cqw] font-display text-[9.5cqw] leading-none text-[#DCC4A3]">PORTFOLIO</p>
            <span className="absolute bottom-[-6cqw] left-1/2 h-[22cqw] w-[22cqw] -translate-x-1/2 rounded-full bg-[#57231F]" />
            <span className="absolute left-[2cqw] top-[2cqw] h-[11cqw] w-[49cqw] border-[0.3cqw] border-dashed border-[#5DA8FF]" />
          </div>
          <div className="screen-cursor absolute right-[6cqw] top-[16cqw]">
            <svg viewBox="0 0 12 16" className="h-[3cqw] w-[3cqw]" aria-hidden="true">
              <path d="M0 0 L0 13 L4 9.5 L7 16 L9 15 L6 8.5 L11 8.5Z" fill="#fff" stroke="#000" strokeWidth="0.8" />
            </svg>
            <span className="ml-[2cqw] rounded-[0.5cqw] bg-[#A7352D] px-[1cqw] py-[0.2cqw] text-[1.6cqw] text-white">Sayan</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function GameScreen() {
  return (
    <div className="relative h-full overflow-hidden bg-gradient-to-b from-[#2a1d4a] via-[#6b3f73] to-[#e48a5a]">
      <div className="absolute left-[3cqw] top-[2.4cqw]">
        <p className="font-display text-[4.6cqw] leading-none text-white drop-shadow">THE 1% CHALLENGE</p>
        <p className="mt-[0.8cqw] text-[1.8cqw] font-semibold uppercase tracking-[0.2em] text-[#ffd9a8]">Checkpoint reached</p>
      </div>
      <div className="absolute right-[3cqw] top-[2.6cqw] w-[24cqw] rounded-full bg-black/30 p-[0.6cqw]">
        <div className="h-[1.4cqw] w-[38%] rounded-full bg-[#ffd166]" />
      </div>
      {[
        [8, 70, 18],
        [32, 60, 14],
        [52, 50, 12],
        [70, 40, 14],
        [86, 30, 10],
      ].map(([x, y, w], i) => (
        <div
          key={i}
          className="absolute h-[4.5cqw] rounded-[0.5cqw] border-b-[1.5cqw] border-[#3b2a59] bg-[#8f6fd0]"
          style={{ left: `${x}%`, top: `${y}%`, width: `${w}cqw` }}
        />
      ))}
      <div className="game-hop absolute left-[12%] top-[calc(70%-6cqw)] h-[6cqw] w-[4cqw] rounded-[0.6cqw] bg-[#ffd166] shadow-[0_0_2cqw_#ffd166]" />
      <div className="absolute left-[88%] top-[calc(30%-7cqw)] h-[7cqw] w-[0.6cqw] bg-white">
        <span className="absolute left-[0.6cqw] top-0 h-[3cqw] w-[5cqw] bg-[#E07B6E]" />
      </div>
    </div>
  );
}
