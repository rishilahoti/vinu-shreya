/* Car journey wedding invite — prototype in the wedding-guide style.
   React 18 + GSAP (UMD globals). Art: the invite's own PDF pieces in img/.
   Placeholders: the couple and the car are drawn in code. To swap the couple
   per outfit, set `img` in LOOKS to a transparent waist-up PNG. */

const { useState, useRef, useEffect, useLayoutEffect, useCallback } = React;

const W = 400;
const H = 2510;
const ROAD_D =
  "M200,170 C200,300 110,350 110,470 S290,630 290,750 S110,910 110,1030 S290,1190 290,1310 S110,1470 110,1590 S290,1750 290,1870 S110,2030 140,2150 S200,2200 200,2250";

const ROAD_IN = "M200,-80 L200,170" + ROAD_D.slice(ROAD_D.indexOf(" C")); // drawn only: the road enters from above the screen
const VENUE = "Heaven Space Resort";
const ADDRESS = "Mhow-Manpur Road, Indore";
const MAPS_URL = "https://www.google.com/maps/place/Heaven+sppace+resort/data=!4m2!3m1!1s0x0:0x61ed38f0ca569a2c?sa=X&ved=1t:2428&ictx=111";
const RSVP_NUM = "917354513427";
const VARMAALA_AT = "2027-02-02T13:00:00+05:30"; // time still to confirm (12 PM on the other invite)

/* Outfit colours per stop (placeholders until real couple art). */
const LOOKS = [
  { img: null, groom: { coat: "#f2c14e", safa: "#c0392b", trim: "#7a1f1f" }, bride: { dress: "#e86a1c", dupatta: "#f2c14e" } },
  { img: null, groom: { coat: "#e3a531", safa: "#b3202e", trim: "#1f6b4f" }, bride: { dress: "#b3202e", dupatta: "#e3a531" } },
  { img: null, groom: { coat: "#1a9aa0", safa: "#f2b705", trim: "#c2185b" }, bride: { dress: "#c2185b", dupatta: "#f2b705" } },
  { img: null, groom: { coat: "#1f2a52", safa: "#6e1f2a", trim: "#c9a24a" }, bride: { dress: "#6e1f2a", dupatta: "#c9a24a" } },
  { img: null, groom: { coat: "#c9a24a", safa: "#d4502a", trim: "#7a1f1f" }, bride: { dress: "#8e1b3a", dupatta: "#c9a24a" } },
  { img: null, groom: { coat: "#f4ecd8", safa: "#a5122a", trim: "#c8a04a" }, bride: { dress: "#a5122a", dupatta: "#c8a04a" } },
];

/* Ganesh Pujan: 8 AM from the user; Mon 1 Feb assumed (before Maayra); venue not given yet. Baraat: assumed at the wedding venue. */
const FUNCS = [
  { name: "Ganesh Pujan", medal: "img/m-ganesh.jpg", fx: "petals", layers: [["img/c3-bells.jpg", "bells l"], ["img/c3-bells.jpg", "bells r"], ["img/c3-lotus.jpg", "lotus"]], cls: "f5", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 AM onwards", t: "8:00 AM", venue: null,
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 470 }, pin: { x: 226, y: 460 }, side: 1 },
  { name: "Maayra", medal: "img/m-maayra.jpg", fx: "maayra", art: "img/fn3.jpg", cls: "f1", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "10:00 AM onwards", t: "10:00 AM", venue: "The Golden Royal Hall",
    dot: "#b3202e", tint: "morning", anchor: { x: 290, y: 750 }, pin: { x: 200, y: 740 }, side: -1 },
  { name: "Raas Leela", medal: "img/m-raas.jpg", fx: "smoke", feathers: true, cls: "f2", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "2:00 PM onwards", t: "2:00 PM", venue: "Outside Courtyard",
    dot: "#c2185b", tint: "afternoon", anchor: { x: 110, y: 1030 }, pin: { x: 226, y: 1020 }, side: 1 },
  { name: "Reception", medal: "img/m-reception.jpg", fx: "fireworks", art: "img/fn2.jpg", cls: "f3", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 PM onwards", t: "8:00 PM", venue: "The Grand Lawn",
    dot: "#1f2a52", tint: "night", anchor: { x: 290, y: 1310 }, pin: { x: 200, y: 1300 }, side: -1 },
  { name: "Baraat", medal: "img/m-baraat.jpg", fx: "petals", art: "img/fn1.jpg", cls: "f6", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "10:00 AM onwards", t: "10:00 AM", venue: "Heaven Space Resort",
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 1590 }, pin: { x: 226, y: 1580 }, side: 1 },
  { name: "Varmaala & Phere", medal: "img/m-phere.jpg", fx: "petals", art: "img/fn4.jpg", cls: "f4", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "1:00 PM onwards", t: "1:00 PM", venue: "The Lotus",
    dot: "#a5122a", tint: "midday", anchor: { x: 290, y: 1870 }, pin: { x: 212, y: 1860 }, side: -1 },
];
const NUM_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/* Invite art placed on the map (checked clear of the road and pin labels). */
const MAP_ART = [
  { src: "img/c2-tl.jpg", x: 0, y: 0, w: 200, h: 108 },
  { src: "img/c3-bells.jpg", x: 330, y: 0, w: 50, h: 154 },
  { src: "img/c8-tr.jpg", x: 310, y: 530, w: 90, h: 196 },
  { src: "img/c4-tl.jpg", x: 0, y: 810, w: 80, h: 158 },
  { src: "img/c2-br.jpg", x: 260, y: 1090, w: 140, h: 150 },
  { src: "img/c7-bl.jpg", x: 0, y: 1370, w: 120, h: 162 },
  { src: "img/c4-br.jpg", x: 300, y: 1650, w: 100, h: 119 },
  { src: "img/c9-tl.jpg", x: 0, y: 1930, w: 150, h: 81 },
  { src: "img/c8-bot.jpg", x: 0, y: 2250, w: 400, h: 256 },
];

const TINTS = ["morning", "afternoon", "night", "midday"];
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

// Stop marker: pin, the function's medallion beside it (away from the road), title card underneath.
const MEDAL_DX = 60, MEDAL_DY = -37, MEDAL_R = 34;
function labelBox(f) {
  // Sized for 14px bold labels; widths are checked against the real text in testing.
  const sub = `${f.short} · ${f.t}`;
  const w = Math.round(Math.max(f.name.length * 9.4, sub.length * 6.1)) + 24;
  const x = f.side > 0 ? f.pin.x - 22 : f.pin.x + 22 - w;
  return { x, y: f.pin.y + 10, w, h: 46 };
}

/* Flowers for the Maayra shower: marigold heads and mogra (jasmine), drawn once as SVG. */
const svgUrl = (body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>${body}</svg>`)}")`;
const ring = (n, cy, rx, ry, fill, turn) => Array.from({ length: n }, (_, k) =>
  `<ellipse cx='20' cy='${cy}' rx='${rx}' ry='${ry}' fill='${fill}' transform='rotate(${(k * 360) / n + turn} 20 20)'/>`).join("");
const FLOWERS = {
  marigold: svgUrl(ring(14, 8, 4.4, 7.2, "#d9700f", 0) + ring(12, 11, 3.8, 5.8, "#ee8f18", 13) + ring(10, 14, 3, 4.4, "#f6ac25", 6) + "<circle cx='20' cy='20' r='3.4' fill='#f8c445'/>"),
  mogra: svgUrl(ring(5, 10.5, 4.8, 8, "#fffdf6", 0).replace(/\/>/g, " stroke='#e6dcc2' stroke-width='.7'/>") + "<circle cx='20' cy='20' r='2.6' fill='#f1df9a'/>"),
};

/* Rose and lotus petals, as on the invite's scroll; kind "maayra" drops marigolds and mogra instead. */
function petals(count, kind) {
  if (reduceMotion) return;
  let sky = document.querySelector(".petal-sky");
  if (!sky) {
    sky = document.createElement("div");
    sky.className = "petal-sky";
    sky.setAttribute("aria-hidden", "true");
    document.body.appendChild(sky);
  }
  const Wd = window.innerWidth || 390;
  for (let p = 0; p < count; p++) {
    const type = kind === "maayra" ? (p % 5 < 3 ? "marigold" : "mogra") : p % 3 === 0 ? "lotus" : "rose";
    const el = document.createElement("i");
    el.className = "petal " + type;
    const s = 0.75 + Math.random() * 0.6;
    const [pw, ph] = { lotus: [11, 22], rose: [14, 13], marigold: [24, 24], mogra: [17, 17] }[type];
    el.style.width = pw * s + "px";
    el.style.height = ph * s + "px";
    el.style.left = Math.random() * 100 + "%";
    el.style.setProperty("--t", (5.6 + Math.random() * 1.4).toFixed(2) + "s");
    el.style.setProperty("--d", (Math.random() * 0.8).toFixed(2) + "s");
    el.style.setProperty("--dx", Math.round((Math.random() - 0.5) * Wd * 0.35) + "px");
    el.style.setProperty("--r0", Math.round(Math.random() * 360) + "deg");
    el.style.setProperty("--r1", Math.round(200 + Math.random() * 400) * (Math.random() < 0.5 ? -1 : 1) + "deg");
    el.style.setProperty("--sx", Math.round(8 + Math.random() * 16) + "px");
    el.style.setProperty("--sw", (1.6 + Math.random() * 1.4).toFixed(2) + "s");
    el.innerHTML = "<b></b>";
    if (FLOWERS[type]) el.firstChild.style.backgroundImage = FLOWERS[type];
    el.addEventListener("animationend", function (e) { if (e.animationName === "fall") this.remove(); });
    sky.appendChild(el);
  }
}

/* ---------- Couple (placeholder) ---------- */
function Couple({ look, armRef }) {
  const L = LOOKS[look];
  if (L.img) return <image href={L.img} x={-46} y={-108} width={76} height={76} />;
  const skin = "#c08a64";
  const shade = "rgba(43,26,26,.14)";
  const hair = "#24160f";
  const gold = "#c8a04a";
  const ink = "#3b2a20";
  const mala = [];
  for (let k = 0; k <= 10; k++) {
    const t = k / 10, x = -6.5 + 13 * t, y = -60 + Math.sin(Math.PI * t) * 12;
    mala.push(<circle key={k} cx={x} cy={y} r={1.25} fill={k % 2 ? "#d9536d" : "#fff3ea"} />);
  }
  return (
    <g>
      <g transform="translate(-23,1)">
        {/* bride: bun, blouse, dupatta over the head, tikka, earrings, necklace */}
        <ellipse cx={-6.5} cy={-64} rx={4.6} ry={4.2} fill={hair} />
        <path d="M-9.5,-37 L-9.5,-49 Q-9.5,-58 0,-58.5 Q9.5,-58 9.5,-49 L9.5,-37 Z" fill={L.bride.dress} />
        <path d="M0,-58.5 Q9.5,-58 9.5,-49 L9.5,-37 L3,-37 Z" fill={shade} />
        <rect x={-2} y={-62} width={4} height={5} fill={skin} />
        <ellipse cx={0} cy={-67} rx={6.4} ry={7.2} fill={skin} />
        <path d="M-6.6,-66 Q-7.2,-74.6 0,-75 Q7.2,-74.6 6.6,-66 Q5.4,-71.4 0,-71.8 Q-5.4,-71.4 -6.6,-66 Z" fill={hair} />
        <circle cx={-2.4} cy={-66.4} r={0.75} fill={ink} />
        <circle cx={2.4} cy={-66.4} r={0.75} fill={ink} />
        <path d="M-1.6,-62.9 Q0,-61.9 1.6,-62.9" fill="none" stroke="#9b3b3b" strokeWidth={0.8} strokeLinecap="round" />
        <circle cx={0} cy={-69.2} r={0.65} fill="#b3202e" />
        <path d="M0,-75 L0,-71.4" stroke={gold} strokeWidth={0.7} />
        <circle cx={0} cy={-71} r={1.1} fill={gold} />
        <circle cx={-6.3} cy={-63.4} r={1.15} fill={gold} />
        <circle cx={6.3} cy={-63.4} r={1.15} fill={gold} />
        <path d="M-4.2,-57.6 Q0,-52.4 4.2,-57.6" fill="none" stroke={gold} strokeWidth={1.3} strokeLinecap="round" />
        <path d="M-8.4,-66 Q-9.6,-79 0,-79.4 Q9.6,-79 8.4,-66 Q10.2,-55 11.4,-44 Q11.8,-40 10.6,-37 L7.6,-37 Q8.2,-49 6.6,-61 Q5.4,-74.4 0,-74.6 Q-5.4,-74.4 -6.6,-61 Q-8.2,-49 -7.6,-37 L-10.6,-37 Q-11.8,-40 -11.4,-44 Q-10.2,-55 -8.4,-66 Z"
          fill={L.bride.dupatta} opacity={0.94} stroke={gold} strokeWidth={0.6} />
      </g>
      <g transform="translate(4,0)">
        {/* groom: sherwani, safa with kalgi, moustache, mala, waving arm */}
        <path d="M-8,-73 Q-12,-66 -11,-58 L-8,-60 Z" fill={L.groom.safa} />
        <path d="M-10.5,-37 L-10.5,-51 Q-10.5,-61.5 0,-61.5 Q10.5,-61.5 10.5,-51 L10.5,-37 Z" fill={L.groom.coat} />
        <path d="M0,-61.5 Q10.5,-61.5 10.5,-51 L10.5,-37 L3,-37 Z" fill={shade} />
        <path d="M0,-57 L0,-37" stroke={L.groom.trim} strokeWidth={0.9} />
        {[-53, -48, -43].map((y) => <circle key={y} cx={1.6} cy={y} r={0.85} fill={gold} />)}
        <rect x={-2.2} y={-64.5} width={4.4} height={5} fill={skin} />
        <path d="M-3.6,-61.6 L-3.2,-58.2 L3.2,-58.2 L3.6,-61.6 Z" fill={L.groom.trim} />
        <ellipse cx={-7} cy={-69.5} rx={1.4} ry={2} fill={skin} />
        <ellipse cx={7} cy={-69.5} rx={1.4} ry={2} fill={skin} />
        <ellipse cx={0} cy={-70} rx={6.8} ry={7.6} fill={skin} />
        <path d="M-6.8,-72 L-6.4,-67 L-5.6,-72 Z M6.8,-72 L6.4,-67 L5.6,-72 Z" fill={hair} />
        <circle cx={-2.5} cy={-70} r={0.8} fill={ink} />
        <circle cx={2.5} cy={-70} r={0.8} fill={ink} />
        <path d="M-3,-66.2 Q-1.4,-67.4 0,-66.4 Q1.4,-67.4 3,-66.2 Q1.4,-65.4 0,-65.9 Q-1.4,-65.4 -3,-66.2 Z" fill={hair} />
        <path d="M-8.4,-71 Q-10.4,-82.4 -1.6,-85 Q7,-86.6 9.6,-79 Q10.6,-75 8.4,-71 Q0,-74.6 -8.4,-71 Z" fill={L.groom.safa} />
        <path d="M-8.6,-75.6 Q0,-80.4 9.4,-76.4 M-7.4,-79.6 Q1,-84 8.4,-80.6" fill="none" stroke="rgba(0,0,0,.2)" strokeWidth={0.9} />
        <path d="M1.4,-80 Q2,-87 5.6,-91" fill="none" stroke="#fff3ea" strokeWidth={1.5} strokeLinecap="round" />
        <circle cx={1.4} cy={-79.4} r={1.8} fill={gold} />
        <circle cx={1.4} cy={-79.4} r={0.8} fill="#b3202e" />
        {mala}
        <g ref={armRef}>
          <rect x={7.6} y={-75} width={5.2} height={18} rx={2.6} fill={L.groom.coat} />
          <rect x={7.6} y={-73.2} width={5.2} height={1.6} fill={gold} />
          <ellipse cx={10.2} cy={-76.6} rx={2.4} ry={2.8} fill={skin} />
        </g>
      </g>
    </g>
  );
}

/* ---------- Car (placeholder, faces right) ---------- */
function Car({ look, refs }) {
  // Vintage open tourer in maroon and gold, dressed for a baraat: marigold swags, rose posy, satin ribbon.
  const garland = [];
  const swags = [[-54, -28], [-28, -2], [-2, 22]];
  swags.forEach(([a, b], s) => {
    for (let k = 0; k <= 7; k++) {
      const t = k / 7, x = a + (b - a) * t, y = -33.5 + Math.sin(Math.PI * t) * 5.5;
      garland.push(<circle key={`${s}-${k}`} cx={x} cy={y} r={k % 7 === 0 ? 2.6 : 1.9} fill={k % 7 === 0 ? "#d9536d" : k % 2 ? "#f2b705" : "#e8862a"} />);
    }
  });
  const wheel = (cx, ref) => (
    <g key={cx} ref={ref} transform={`translate(${cx},-10)`}>
      <circle r={11.5} fill="#2b2418" />
      <circle r={8.6} fill="none" stroke="#f4ecd8" strokeWidth={2.4} />
      <circle r={7.2} fill="#5e1a24" />
      {[0, 45, 90, 135].map((a) => <rect key={a} x={-0.5} y={-7} width={1} height={14} fill="#e6cf95" transform={`rotate(${a})`} />)}
      <circle r={2.8} fill="#e6cf95" stroke="#8a6a35" strokeWidth={0.6} />
    </g>
  );
  return (
    <g ref={refs.squash}>
      <defs>
        <linearGradient id="carBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a33a46" />
          <stop offset="0.55" stopColor="#7d2230" />
          <stop offset="1" stopColor="#561520" />
        </linearGradient>
        <linearGradient id="carChrome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf3dc" />
          <stop offset="1" stopColor="#b59a64" />
        </linearGradient>
      </defs>
      <g ref={refs.bob}>
        <ellipse cx={0} cy={1.5} rx={60} ry={4.2} fill="#3b3920" opacity={0.16} />
        <path d="M-50,-36 Q-50,-47 -40,-47 L-4,-47 Q4,-47 4,-38 L4,-36 Z" fill="#c9a46a" />
        <path d="M-46,-44 L-2,-44" stroke="#a9834c" strokeWidth={0.8} />
        <g clipPath="url(#seatClip)">
          <g ref={refs.couple}>
            <Couple look={look} armRef={refs.arm} />
          </g>
        </g>
        <path d="M15,-37 L21,-37 L16.5,-59 L12,-59 Z" fill="rgba(210,228,232,.4)" stroke="url(#carChrome)" strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M-62,-16 C-63,-27 -60,-35 -49,-37 L16,-37.5 C32,-37.5 46,-35.5 54,-31 C60,-28 63,-22.5 63,-17 L63,-14 L46.5,-14 A13.5,13.5 0 0 0 19.5,-14 L-19.5,-14 A13.5,13.5 0 0 0 -46.5,-14 L-62,-14 Z" fill="url(#carBody)" />
        <path d="M-58,-35.2 L16,-35.8 C30,-35.8 44,-34 52,-30" fill="none" stroke="rgba(255,240,220,.45)" strokeWidth={1} strokeLinecap="round" />
        <path d="M-61,-25 L61.5,-23.5" stroke="#d6b46a" strokeWidth={1.1} />
        <path d="M-12,-35 L-12,-15" stroke="rgba(0,0,0,.28)" strokeWidth={0.8} />
        <rect x={-9.5} y={-31} width={5} height={1.4} rx={0.7} fill="url(#carChrome)" />
        <rect x={-19.5} y={-15.5} width={39} height={2.6} rx={1.2} fill="#3b2a20" />
        <path d="M30,-37 L60,-23" stroke="#f3b6c3" strokeWidth={1.4} opacity={0.95} />
        <circle cx={38} cy={-39} r={3.4} fill="#d9536d" />
        <circle cx={34.6} cy={-38} r={2.4} fill="#f2b705" />
        <circle cx={41.4} cy={-38} r={2.4} fill="#e8862a" />
        <circle cx={38} cy={-39} r={1.2} fill="#a8304b" />
        <circle cx={53} cy={-33} r={4.2} fill="url(#carChrome)" />
        <circle cx={53.6} cy={-33} r={2.7} fill="#fff6d5" />
        <rect x={61} y={-19} width={4.2} height={5.6} rx={1.6} fill="url(#carChrome)" />
        <rect x={-65} y={-19} width={4.2} height={5.6} rx={1.6} fill="url(#carChrome)" />
        <rect x={-63} y={-31} width={2.6} height={5} rx={1} fill="#e04a3a" />
        {garland}
        {wheel(-33, refs.w1)}
        {wheel(33, refs.w2)}
      </g>
    </g>
  );
}

/* ---------- Card-opening effects: Raas Leela colour smoke, Reception fireworks ---------- */
const GULAL = ["rgba(232,69,123,.68)", "rgba(243,156,18,.66)", "rgba(31,181,165,.58)", "rgba(247,208,56,.66)", "rgba(92,184,92,.52)", "rgba(59,130,246,.5)", "rgba(214,72,160,.56)"];
const PUFFS = [[8, 12], [88, 10], [50, 2], [4, 58], [96, 52], [22, 96], [80, 94]];
function Smoke() {
  return (
    <>
      <div className="fx fx-back" aria-hidden="true">
        {PUFFS.map(([x, y], k) => (
          <i key={k} className="puff" style={{ left: x + "%", top: y + "%", "--c": GULAL[k], "--d": (k * 0.18).toFixed(2) + "s", "--t": 7 + (k % 3) * 2 + "s", "--s": 66 + (k % 3) * 12 + "vmin" }} />
        ))}
      </div>
      <div className="fx fx-front" aria-hidden="true">
        {[3, 11, 89, 97, 6, 94].map((x, k) => (
          <i key={k} className="wisp" style={{ left: x + "%", "--c": GULAL[(k * 3) % GULAL.length], "--d": (k * 1.1).toFixed(1) + "s", "--t": 6 + (k % 2) * 1.5 + "s", "--dx": (x < 50 ? 1 : -1) * 18 + "%" }} />
        ))}
      </div>
    </>
  );
}

const SPARK = ["#ffd36b", "#ff7aa8", "#7fe3d6", "#fff4d6", "#ff9f43", "#c9a7ff"];
function Fireworks() {
  const ref = useRef(null);
  useEffect(() => {
    if (reduceMotion) return;
    const cv = ref.current, ctx = cv.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0, last = 0, next = 0;
    const fit = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit();
    window.addEventListener("resize", fit);
    const rockets = [], sparks = [];
    const burst = (x, y) => {
      const c1 = SPARK[(Math.random() * SPARK.length) | 0], c2 = SPARK[(Math.random() * SPARK.length) | 0];
      const n = 60 + ((Math.random() * 24) | 0), sp = 2.6 + Math.random() * 1.6;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + Math.random() * 0.2, v = sp * (0.55 + Math.random() * 0.45);
        sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: k % 3 ? c1 : c2, decay: 0.011 + Math.random() * 0.01 });
      }
    };
    // Phones show little sky around the full-screen card, so most bursts go to the band above it.
    const skyY = () => h * (w < 600 && Math.random() < 0.85 ? 0.02 + Math.random() * 0.06 : 0.08 + Math.random() * 0.3);
    burst(w * 0.25, skyY());
    burst(w * 0.72, skyY());
    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(2.5, (t - last) / 16.7) : 1;
      last = t;
      if (t > next) {
        const ty = skyY();
        rockets.push({ x: w * (0.08 + Math.random() * 0.84), y: h + 8, ty, vy: -(h + 8 - ty) / 52 });
        next = t + 600 + Math.random() * 700;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let k = rockets.length - 1; k >= 0; k--) {
        const r = rockets[k];
        r.y += r.vy * dt;
        ctx.globalAlpha = 0.9; ctx.strokeStyle = "#ffe7a8"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y - r.vy * 2.4); ctx.stroke();
        if (r.y <= r.ty) { burst(r.x, r.y); rockets.splice(k, 1); }
      }
      for (let k = sparks.length - 1; k >= 0; k--) {
        const p = sparks[k];
        p.px = p.x; p.py = p.y;
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.035 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) { sparks.splice(k, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 1.3); ctx.strokeStyle = p.c; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(p.px - p.vx * 2, p.py - p.vy * 2); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", fit); };
  }, []);
  return <canvas ref={ref} className="fx fx-back" aria-hidden="true" />;
}

/* ---------- Function card (same layout as the invite) ---------- */
function FnCard({ f }) {
  return (
    <div className={`fn ${f.cls}`}>
      {f.layers ? (
        f.layers.map(([src, c], k) => <img key={k} className={`layer ${c}`} src={src} alt="" />)
      ) : f.feathers ? (
        <>
          <img className="feather tl" src="img/feather-tl.webp" alt="" width="245" height="340" />
          <img className="feather br" src="img/feather-br.webp" alt="" width="211" height="316" />
        </>
      ) : (
        <img src={f.art} alt="" width="780" height="1388" />
      )}
        <span className="col">
          <span className="fdate" data-in>{f.d}<sup>{f.sfx}</sup></span>
          <span className="fday" data-in>{f.day}</span>
          <span className="fname" data-in>{f.name}</span>
          <span className="ftime" data-in>{f.time}</span>
          <span className="fvenue" data-in>{f.venue ? `at ${f.venue}` : "Venue to be shared soon"}</span>
        </span>
    </div>
  );
}


/* ---------- Cover: Shri Ganesh ---------- */
function Cover({ onOpen, coverRef }) {
  const words = ["वक्रतुण्ड", "महाकाय", "सूर्यकोटि", "समप्रभ।", null, "निर्विघ्नं", "कुरु", "मे", "देव", "सर्वकार्येषु", "सर्वदा॥"];
  let n = 0;
  return (
    <div className="cover" ref={coverRef}>
      <button className="card c1" type="button" onClick={onOpen} aria-label="Shri Ganesh. Tap to open the invitation">
        <img className="full" src="img/c1-ganesh.jpg" alt="" width="780" height="1387" />
        <span className="center om" lang="hi">ॐ श्री गणेशाय नमः</span>
        <span className="center shloka" lang="hi">
          {words.map((w, k) => w === null ? <br key={k} /> : <span key={k} className="w" style={{ animationDelay: (0.7 + n++ * 0.28).toFixed(2) + "s" }}>{w} </span>)}
        </span>
        <span className="center tapcue"><i />Tap to begin the journey</span>
      </button>
    </div>
  );
}

/* ---------- Invitation sheet ---------- */
function IntroSheet({ onStart }) {
  return (
    <div className="sheet">
      <div className="sheetScroll">
        <img className="logo" src="img/logo.webp" alt="Shreya and Vinamra wedding logo" data-reveal />
        <p className="eyebrow" data-reveal>Wedding Invitation</p>
        <p className="italic" data-reveal>Shri Nilesh Rathi &amp; Smt. Krishna Rathi<br />request your presence at the wedding of</p>
        <h1 className="name couple" data-reveal>Vinamra Rathi</h1>
        <p className="and" data-reveal>and</p>
        <h1 className="name couple" data-reveal>Shreya Ladha</h1>
        <p className="italic" data-reveal>Shri Madhav Ladha &amp; Smt. Meena Ladha</p>
        <p className="datepill" data-reveal>1st &amp; 2nd Feb 2027, Mon &amp; Tue</p>
        <p className="venue" data-reveal>{VENUE},<br />{ADDRESS}</p>
        <div className="blessings" data-reveal>
          <p className="italic">With the blessings of</p>
          <p className="name sm">Lt. Shri Govind Narayan Rathi</p>
          <p className="and">and</p>
          <p className="name sm">Smt. Shashi Bala Rathi</p>
          <span className="pair-gap" aria-hidden="true" />
          <p className="name sm">Shri Gopal Ji Ladha</p>
          <p className="and">and</p>
          <p className="name sm">Smt. Sarla Devi Ladha</p>
        </div>
      </div>
      <div className="sheetActions">
        <button id="start" className="primary" onClick={onStart}>Ride to the celebrations</button>
        <p className="hint">Tap any pin on the map to jump to it</p>
      </div>
    </div>
  );
}

/* ---------- Finale: venue, wishes, RSVP ---------- */
function useCountdown(iso) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = Math.max(0, Date.parse(iso) - now);
  return { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60, done: diff === 0 };
}

function Wishes() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const ready = name.trim() && msg.trim();
  const href = (num) => "https://wa.me/" + num + "?text=" + encodeURIComponent(msg.trim() + "\n\n- " + name.trim());
  return (
    <section className="panel">
      <img className="corner tl" src="img/c9-tl.jpg" alt="" />
      <p className="eyebrow">For <b>Vinamra</b> &amp; <b>Shreya</b></p>
      <h2 className="name title">Send Your Wishes</h2>
      <form className="wish-form" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="wishName" className="sr">Your name</label>
        <input id="wishName" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={80} autoComplete="name" />
        <label htmlFor="wishMsg" className="sr">Your message</label>
        <textarea id="wishMsg" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a message for the couple" maxLength={1000} />
        <div className="wa-btns">
          <a className="wa-btn" href={ready ? href("917354513427") : undefined} aria-disabled={!ready} target="_blank" rel="noopener">Send to the groom · <b>Vinamra</b></a>
          <a className="wa-btn" href={ready ? href("916262734181") : undefined} aria-disabled={!ready} target="_blank" rel="noopener">Send to the bride · <b>Shreya</b></a>
        </div>
        <p className="wa-note">{ready ? "Each button opens WhatsApp with your wish ready to send." : "Add your name and a message to send it."}</p>
      </form>
    </section>
  );
}

function Rsvp() {
  const [name, setName] = useState("");
  const [going, setGoing] = useState(true);
  const [count, setCount] = useState(1);
  const [cer, setCer] = useState([]);
  const [note, setNote] = useState("");
  const toggle = (n) => setCer((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n]));
  const ready = name.trim() && (!going || cer.length);
  const lines = ["RSVP for the wedding of Vinamra & Shreya", "Name: " + name.trim()];
  if (going) {
    lines.push("Attending: Yes", "Guests: " + count, "Ceremonies: " + FUNCS.filter((f) => cer.includes(f.name)).map((f) => f.name).join(", "));
  } else lines.push("Attending: Regretfully declining");
  if (note.trim()) lines.push("Note: " + note.trim());
  const href = "https://wa.me/" + RSVP_NUM + "?text=" + encodeURIComponent(lines.join("\n"));
  return (
    <section className="panel">
      <img className="corner tr" src="img/c7-tr.jpg" alt="" />
      <p className="italic">Your gracious presence will make our celebration truly special</p>
      <h2 className="name rsvp">RSVP</h2>
      <form className="rs-form" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="rs-q" htmlFor="rsName">Your name</label>
          <input id="rsName" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" maxLength={80} autoComplete="name" />
        </div>
        <div>
          <span className="rs-q">Will you be there?</span>
          <div className="rs-seg">
            <button type="button" className="rs-opt" aria-pressed={going} onClick={() => setGoing(true)}>Joyfully attending</button>
            <button type="button" className="rs-opt" aria-pressed={!going} onClick={() => setGoing(false)}>Regretfully declining</button>
          </div>
        </div>
        {going && (
          <div>
            <span className="rs-q">Guests, including you</span>
            <div className="rs-stepper">
              <button type="button" className="rs-step" aria-label="One fewer guest" disabled={count <= 1} onClick={() => setCount(count - 1)}>−</button>
              <span className="rs-count" aria-live="polite">{count === 1 ? "Just you" : count + " guests"}</span>
              <button type="button" className="rs-step" aria-label="One more guest" disabled={count >= 10} onClick={() => setCount(count + 1)}>+</button>
            </div>
          </div>
        )}
        {going && (
          <div>
            <div className="rs-head">
              <span className="rs-q">Which ceremonies?</span>
              <button type="button" className="rs-all" onClick={() => setCer(FUNCS.map((f) => f.name))}>All {NUM_WORDS[FUNCS.length]}</button>
            </div>
            <div className="rs-tiles">
              {FUNCS.map((f) => (
                <button key={f.name} type="button" className="rs-opt rs-tile" role="checkbox" aria-checked={cer.includes(f.name)} onClick={() => toggle(f.name)}>
                  <b>{f.name}</b><span>{f.short.slice(0, 3)} {f.t}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <label className="rs-q" htmlFor="rsNote">A note for us (optional)</label>
          <textarea id="rsNote" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Food preferences, travel plans, anything at all" maxLength={600} />
        </div>
        <a className="rs-send" href={ready ? href : undefined} aria-disabled={!ready} target="_blank" rel="noopener">Reply on WhatsApp</a>
        <p className="rs-hint">{ready ? "This opens WhatsApp with your reply already written. Just press send." : going ? "Add your name and pick a ceremony to reply." : "Add your name to reply."}</p>
      </form>
      <div className="contacts">
        <p className="eyebrow">Or call us</p>
        <p className="row">Nilesh Rathi</p>
        <p className="row">Nitin Rathi</p>
        <p className="row"><b>Vinamra Rathi</b> <a className="tel" href="tel:+917354513427">+91 73545 13427</a></p>
      </div>
    </section>
  );
}

function Finale({ onReplay, finaleRef }) {
  const cd = useCountdown(VARMAALA_AT);
  const pad = (v) => String(v).padStart(2, "0");
  return (
    <div className="finale" ref={finaleRef} role="dialog" aria-label="Venue, wishes and RSVP">
      <div className="finaleInner">
        <section className="panel venue-panel">
          <img className="corner tr" src="img/c8-tr.jpg" alt="" />
          <p className="eyebrow">You have arrived</p>
          <h2 className="name vname">{VENUE}</h2>
          <p className="addr">Mhow-Manpur Road,<br />Indore</p>
          <a className="mapbtn" href={MAPS_URL} target="_blank" rel="noopener">Open in Google Maps</a>
          {cd.done ? (
            <p className="name cd-done">The wedding day is here</p>
          ) : (
            <div className="cd" role="timer" aria-label="Time left until the Varmaala">
              {[["d", "D"], ["h", "H"], ["m", "M"], ["s", "S"]].map(([k, l]) => (
                <div className="unit" key={k}><span className="num">{k === "d" ? cd[k] : pad(cd[k])}</span><span className="lbl">{l}</span></div>
              ))}
            </div>
          )}
          <ol className="list">
            {FUNCS.map((f) => (
              <li key={f.name}>
                <span className="dot" />
                <span className="ln"><b>{f.name}</b><small>{f.venue || "Venue to be shared soon"}</small></span>
                <span className="when">{f.short}<small>{f.t}</small></span>
              </li>
            ))}
          </ol>
        </section>
        <Wishes />
        <Rsvp />
        <div className="endActions">
          <button id="replay" className="primary" onClick={onReplay}>Replay the journey</button>
          <p className="proto">Prototype · the couple and car are placeholders</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- App ---------- */
function App() {
  const [phase, setPhase] = useState("cover"); // cover, intro, driving, arrived, finale
  const [stop, setStop] = useState(-1);
  const [look, setLook] = useState(0);
  const [visited, setVisited] = useState([]);
  const [geo, setGeo] = useState(null);

  const sceneRef = useRef(null);
  const worldRef = useRef(null);
  const pathRef = useRef(null);
  const carRef = useRef(null);
  const flipRef = useRef(null);
  const sheetRef = useRef(null);
  const stopRef = useRef(null);
  const coverRef = useRef(null);
  const finaleRef = useRef(null);
  const burstRef = useRef(null);
  const tintRefs = useRef({});
  const pinRefs = useRef([]);
  const refs = { squash: useRef(null), bob: useRef(null), couple: useRef(null), arm: useRef(null), w1: useRef(null), w2: useRef(null) };
  const lenRef = useRef(0);
  const facingRef = useRef(1);
  const busy = useRef(false);
  const bobTween = useRef(null);
  const cam = useRef({ r: 0.3 });

  const scale = () => Math.min(sceneRef.current ? sceneRef.current.clientWidth : 400, 480) / W;

  const placeCar = useCallback((len) => {
    const p = pathRef.current;
    if (!p) return;
    const total = p.getTotalLength();
    const pt = p.getPointAtLength(len);
    const a = p.getPointAtLength(Math.max(0, len - 2));
    const b = p.getPointAtLength(Math.min(total, len + 2));
    const dx = b.x - a.x;
    if (Math.abs(dx) > 0.6) facingRef.current = dx > 0 ? 1 : -1;
    carRef.current.setAttribute("transform", `translate(${pt.x.toFixed(2)},${(pt.y + 8).toFixed(2)})`);
    flipRef.current.setAttribute("transform", facingRef.current < 0 ? "scale(-1,1)" : "");
    const rot = (len * 5) % 360;
    refs.w1.current.setAttribute("transform", `translate(-33,-10) rotate(${rot})`);
    refs.w2.current.setAttribute("transform", `translate(33,-10) rotate(${rot})`);
    const s = scale();
    const vh = sceneRef.current.clientHeight;
    const ty = Math.min(0, Math.max(vh - H * s, vh * cam.current.r - (pt.y - 40) * s)); // never scroll past the map's bottom edge
    worldRef.current.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
    lenRef.current = len;
  }, []);

  const setCam = (r, instant) => {
    gsap.killTweensOf(cam.current);
    if (instant) { cam.current.r = r; placeCar(lenRef.current); return; }
    gsap.to(cam.current, { r, duration: 0.7, ease: "power3.inOut", onUpdate: () => placeCar(lenRef.current) });
  };

  useLayoutEffect(() => {
    const p = pathRef.current;
    const total = p.getTotalLength();
    const samples = [];
    for (let i = 0; i <= 500; i++) { const l = (total * i) / 500; const pt = p.getPointAtLength(l); samples.push({ x: pt.x, y: pt.y, l }); }
    const stopLens = FUNCS.map((f) => {
      let best = 0, bd = Infinity;
      for (const s of samples) { const d = (s.x - f.anchor.x) ** 2 + (s.y - f.anchor.y) ** 2; if (d < bd) { bd = d; best = s.l; } }
      return best;
    });
    setGeo({ total, stopLens });
  }, []);

  useLayoutEffect(() => {
    if (!geo) return;
    placeCar(0);
    setTint("morning", true);
    gsap.to(refs.arm.current, { rotation: -28, transformOrigin: "50% 100%", duration: 0.45, repeat: -1, yoyo: true, ease: "sine.inOut" });
    const onResize = () => placeCar(lenRef.current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [geo]);

  /* entrance of whichever panel is showing */
  useLayoutEffect(() => {
    if (phase === "intro" && sheetRef.current) {
      const el = sheetRef.current;
      gsap.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: "expo.out" });
      gsap.fromTo(el.querySelectorAll("[data-reveal]"), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, delay: 0.15, ease: "expo.out" });
    }
    if (phase === "arrived" && stopRef.current) {
      const el = stopRef.current;
      const card = el.querySelector(".fn");
      const pin = pinRefs.current[stop];
      let dx = 0, dy = 0;
      if (pin && card) {
        const a = pin.getBoundingClientRect(), b = card.getBoundingClientRect();
        dx = a.left + a.width / 2 - (b.left + b.width / 2);
        dy = a.top + a.height / 2 - (b.top + b.height / 2);
      }
      const tl = gsap.timeline();
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
      tl.fromTo(card, { x: dx, y: dy, scale: 0.4, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" }, 0);
      tl.fromTo(card.querySelectorAll("[data-in]"), { y: 8, opacity: 0, filter: "blur(2px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.45, stagger: 0.06, ease: "expo.out", clearProps: "filter" }, 0.25);
      tl.fromTo(el.querySelectorAll("[data-after]"), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "expo.out" }, 0.3);
      const fx = FUNCS[stop].fx;
      if (fx === "petals" || fx === "maayra") petals(fx === "maayra" ? 20 : 14, fx);
    }
    if (phase === "finale" && finaleRef.current) {
      gsap.fromTo(finaleRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" });
      petals(24);
    }
  }, [phase, stop]);

  function setTint(t, instant) {
    TINTS.forEach((k) => { const el = tintRefs.current[k]; if (el) gsap.to(el, { opacity: k === t ? 1 : 0, duration: instant ? 0 : 1.4 }); });
  }

  function hidePanels(cb) {
    const els = [sheetRef.current, stopRef.current, finaleRef.current].filter(Boolean);
    if (!els.length) return cb();
    gsap.to(els, { opacity: 0, y: 16, duration: 0.2, ease: "power2.out", onComplete: cb });
  }

  function burstAt(x, y, color) {
    const g = burstRef.current;
    g.setAttribute("transform", `translate(${x},${y})`);
    const dots = g.querySelectorAll("circle");
    gsap.killTweensOf(dots);
    gsap.fromTo(dots, { x: 0, y: 0, opacity: 1, scale: 1, fill: color },
      { x: (k) => Math.cos((k / dots.length) * Math.PI * 2) * 34, y: (k) => Math.sin((k / dots.length) * Math.PI * 2) * 34, opacity: 0, scale: 0.4, duration: 0.8, ease: "power2.out" });
  }

  function changeOutfit(i, cb) {
    if (i === look) return cb();
    const tl = gsap.timeline({ onComplete: cb });
    tl.to(refs.couple.current, { y: 56, duration: 0.3, ease: "power2.in" });
    tl.call(() => {
      ReactDOM.flushSync(() => setLook(i));
      const pt = pathRef.current.getPointAtLength(lenRef.current);
      burstAt(pt.x, pt.y - 40, "#c8a04a");
    });
    tl.to(refs.couple.current, { y: 0, duration: 0.5, ease: "back.out(1.6)" });
  }

  function drive(to, cb) {
    const from = lenRef.current;
    const dur = Math.min(3.6, Math.max(1.3, Math.abs(to - from) / 170));
    bobTween.current = gsap.to(refs.bob.current, { y: -1.4, duration: 0.22, repeat: -1, yoyo: true, ease: "sine.inOut" });
    const o = { len: from };
    gsap.to(o, {
      len: to, duration: dur, ease: "power2.inOut",
      onUpdate: () => placeCar(o.len),
      onComplete: () => { bobTween.current && bobTween.current.kill(); gsap.set(refs.bob.current, { y: 0 }); cb(); },
    });
  }

  function arrive(i) {
    const f = FUNCS[i];
    gsap.fromTo(refs.squash.current, { scaleY: 0.92, scaleX: 1.03, transformOrigin: "50% 100%" }, { scaleY: 1, scaleX: 1, duration: 0.6, ease: "elastic.out(1,0.5)" });
    const pin = pinRefs.current[i];
    if (pin) gsap.fromTo(pin, { scale: 0.6, transformOrigin: "50% 100%" }, { scale: 1, duration: 0.7, ease: "elastic.out(1,0.45)" });
    burstAt(f.pin.x, f.pin.y - 28, f.dot);
    setCam(0.11);
    setTimeout(() => {
      setVisited((v) => (v.includes(i) ? v : [...v, i]));
      setStop(i);
      setPhase("arrived");
      busy.current = false;
    }, reduceMotion ? 0 : 450);
  }

  function goTo(i) {
    if (busy.current || !geo || phase === "cover") return;
    if (phase === "arrived" && i === stop) return;
    busy.current = true;
    hidePanels(() => {
      setPhase("driving");
      setCam(0.32);
      changeOutfit(i, () => { setTint(FUNCS[i].tint); drive(geo.stopLens[i], () => arrive(i)); });
    });
  }

  function openCover() {
    if (phase !== "cover") return;
    petals(30);
    gsap.to(coverRef.current, { opacity: 0, scale: 1.04, duration: 0.8, ease: "power2.inOut", onComplete: () => setPhase("intro") });
  }

  function start() {
    if (busy.current) return;
    busy.current = true;
    hidePanels(() => {
      setPhase("driving");
      const tl = gsap.timeline({ onComplete: () => drive(geo.stopLens[0], () => arrive(0)) });
      tl.to(refs.couple.current, { y: 56, duration: 0.25, ease: "power2.in" });
      tl.to(refs.couple.current, { y: 0, duration: 0.5, ease: "back.out(1.6)" });
    });
  }

  function finish() {
    if (busy.current) return;
    busy.current = true;
    hidePanels(() => {
      setPhase("driving");
      setCam(0.3);
      drive(geo.total, () => { burstAt(200, 2220, "#c8a04a"); setStop(-2); setPhase("finale"); busy.current = false; });
    });
  }

  function replay() { setVisited([]); goTo(0); }

  const onPinKey = (i) => (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(i); } };
  const f = stop >= 0 ? FUNCS[stop] : null;

  return (
    <div className="scene" ref={sceneRef}>
      <div className="world" ref={worldRef}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Map of the journey to the ${NUM_WORDS[FUNCS.length]} celebrations`}>
          <defs>
            <clipPath id="seatClip"><rect x={-70} y={-150} width={140} height={113} /></clipPath>
            <clipPath id="medalClip"><circle r={MEDAL_R - 4} /></clipPath>
          </defs>
          {MAP_ART.map((a) => <image key={a.src} href={a.src} x={a.x} y={a.y} width={a.w} height={a.h} preserveAspectRatio="xMidYMid slice" />)}

          <path d={ROAD_IN} fill="none" stroke="#e4d3ab" strokeWidth={46} strokeLinecap="round" />
          <path d={ROAD_IN} fill="none" stroke="#f6eed8" strokeWidth={39} strokeLinecap="round" />
          <path d={ROAD_IN} fill="none" stroke="#fffaf0" strokeWidth={30} strokeLinecap="round" opacity={0.55} />
          <path ref={pathRef} d={ROAD_D} fill="none" stroke="none" />
          <path d={ROAD_IN} fill="none" stroke="#c4a46c" strokeWidth={1.6} strokeDasharray="7 9" strokeLinecap="round" />

          <g transform="translate(200,2222)">
            <rect x={-96} y={-16} width={192} height={32} rx={16} fill="#fefaee" stroke="#a6824f" strokeWidth={1} />
            <text x={0} y={5.5} textAnchor="middle" className="svgVenue">{VENUE}</text>
          </g>

          {FUNCS.map((fn, i) => {
            const b = labelBox(fn);
            const done = visited.includes(i);
            const active = stop === i && phase === "arrived";
            const mx = fn.pin.x + fn.side * MEDAL_DX;
            const hitL = Math.min(b.x, mx - MEDAL_R, fn.pin.x - 16), hitR = Math.max(b.x + b.w, mx + MEDAL_R, fn.pin.x + 16);
            return (
              <g key={fn.name} className="pin" role="button" tabIndex={phase === "cover" ? -1 : 0} aria-label={`Go to ${fn.name}, ${fn.short}, ${fn.t}`} onClick={() => goTo(i)} onKeyDown={onPinKey(i)}>
                <rect x={hitL - 4} y={fn.pin.y + MEDAL_DY - MEDAL_R - 4} width={hitR - hitL + 8} height={b.y + b.h + 4 - (fn.pin.y + MEDAL_DY - MEDAL_R - 4)} fill="transparent" />
                <rect className="plabel" x={b.x} y={b.y} width={b.w} height={b.h} rx={10} fill="#fffaf0" stroke={active ? "#3b3920" : "#d9c49a"} strokeWidth={active ? 1.6 : 1.2} />
                <text x={b.x + 12} y={b.y + 19} className="svgLabel">{fn.name}</text>
                <text x={b.x + 12} y={b.y + 37} className="svgSub">{fn.short} · {fn.t}</text>
                <g ref={(el) => (pinRefs.current[i] = el)} transform={`translate(${fn.pin.x},${fn.pin.y})`}>
                  <ellipse cx={0} cy={0} rx={7} ry={2.2} fill="#3b3920" opacity={0.18} />
                  <g transform={`translate(${fn.side * MEDAL_DX},${MEDAL_DY})`}>
                    <circle r={MEDAL_R} fill="#fffaf0" stroke={done ? fn.dot : "#d9c49a"} strokeWidth={1.4} />
                    <image href={fn.medal} x={4 - MEDAL_R} y={4 - MEDAL_R} width={(MEDAL_R - 4) * 2} height={(MEDAL_R - 4) * 2} clipPath="url(#medalClip)" preserveAspectRatio="xMidYMid slice" />
                    <circle r={MEDAL_R - 4} fill="none" stroke="#a6824f" strokeWidth={1.2} />
                  </g>
                  {active && <circle cx={0} cy={-29} r={18} className="pulse" fill="none" stroke="#a6824f" strokeWidth={1.6} />}
                  <path d="M0,0 C-9,-13 -15,-19 -15,-29 A15,15 0 1 1 15,-29 C15,-19 9,-13 0,0 Z" fill={done ? fn.dot : "#a6824f"} stroke="#fefaee" strokeWidth={2} />
                  <circle cx={0} cy={-29} r={9} fill="#fefaee" />
                  <text x={0} y={-24.5} textAnchor="middle" className="pinNum">{i + 1}</text>
                </g>
              </g>
            );
          })}

          <g ref={burstRef} pointerEvents="none">
            {Array.from({ length: 12 }).map((_, k) => <circle key={k} r={3.2} fill="#c8a04a" opacity={0} />)}
          </g>

          <g ref={carRef}>
            <g ref={flipRef}>
              <Car look={look} refs={refs} />
            </g>
          </g>
        </svg>
      </div>

      {TINTS.map((t) => <div key={t} className={`tint-layer tint-${t}`} ref={(el) => (tintRefs.current[t] = el)} style={{ opacity: t === "morning" ? 1 : 0 }} />)}

      {phase !== "cover" && phase !== "finale" && (
        <header className="hud">
          <span className="mono"><b>Vinamra</b> <i>&amp;</i> <b>Shreya</b></span>
          <span className="dots" aria-label={`${visited.length} of ${FUNCS.length} celebrations visited`}>
            {FUNCS.map((fn, i) => <span key={i} className={`d ${visited.includes(i) ? "on" : ""} ${stop === i ? "cur" : ""}`} />)}
          </span>
        </header>
      )}

      {phase === "intro" && (
        <div className="sheetWrap"><div ref={sheetRef} className="sheetInner"><IntroSheet onStart={start} /></div></div>
      )}

      {phase === "arrived" && f && (
        <div className={`stopLayer fx-${f.fx}`} ref={stopRef} key={stop} role="dialog" aria-live="polite" aria-label={f.name}>
          {f.fx === "smoke" && <Smoke />}
          {f.fx === "fireworks" && <Fireworks />}
          <div className="stopInner">
            <p className="stopTag" data-after>Celebration {stop + 1} of {FUNCS.length}</p>
            <div className="fnWrap"><FnCard f={f} /></div>
            <div className="actions" data-after>
              {stop > 0 && <button id="back" className="ghost" onClick={() => goTo(stop - 1)}>Back</button>}
              {stop === FUNCS.length - 1 ? (
                <button id="finish" className="primary" onClick={finish}>Drive to the venue</button>
              ) : (
                <button id="next" className="primary" onClick={() => goTo(stop + 1)}>Next: {FUNCS[stop + 1].name}</button>
              )}
            </div>
          </div>
        </div>
      )}

      {phase === "finale" && <Finale onReplay={replay} finaleRef={finaleRef} />}

      {phase === "cover" && <Cover onOpen={openCover} coverRef={coverRef} />}
    </div>
  );
}

if (reduceMotion) gsap.globalTimeline.timeScale(6);

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
