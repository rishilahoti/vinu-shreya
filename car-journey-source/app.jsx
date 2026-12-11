/* Car journey wedding invite — prototype in the wedding-guide style.
   React 18 + GSAP (UMD globals). Art: the invite's own PDF pieces in img/.
   Placeholders: the couple and the car are drawn in code. To swap the couple
   per outfit, set `img` in LOOKS to a transparent waist-up PNG. */

const { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } = React;

const W = 400;
const H = 2510;
const ROAD_D =
  "M200,170 C200,300 110,350 110,470 S290,630 290,750 S110,910 110,1030 S290,1190 290,1310 S110,1470 110,1590 S290,1750 290,1870 S110,2030 140,2150 S200,2200 200,2250";

const ROAD_IN = "M200,-80 L200,170" + ROAD_D.slice(ROAD_D.indexOf(" C")); // drawn only: the road enters from above the screen
const VENUE = "Heaven Space Resort";
const ADDRESS = "Mhow-Manpur Road, Indore";
const MAPS_URL = "https://www.google.com/maps/place/Heaven+sppace+resort/data=!4m2!3m1!1s0x0:0x61ed38f0ca569a2c?sa=X&ved=1t:2428&ictx=111";
const RSVP_NUM = "917354513427";
const RSVP_SHEET_URL = "https://script.google.com/macros/s/AKfycbyOca49kNm4bAesxob0rS1MSyFqWotZp7i8zOKKjtvTbXG9uRp9JiR2xmwVOtQQ9zVclg/exec"; // the Apps Script web app's /exec URL, see car-journey-source/rsvp-sheet.gs
const TEAMS = [
  ["groom", [["Nilesh Ji Rathi", "98930 00518"], ["Nitin Ji Rathi", "98260 95010"]]],
  ["bride", [["Madhav Ji Ladha", "87188 04645"], ["BalKrishna Ji Ladha", "98672 40136"]]]
];
const VARMAALA_AT = "2027-02-02T13:00:00+05:30"; // Varmaala at 1 PM, confirmed
const WEDDING_AT = "2027-02-02T00:00:00+05:30"; // the countdown ends at 12 AM on 2 Feb, as the user asked (Dec 4)

/* Ganesh Pujan: 8 AM from the user; Mon 1 Feb assumed (before Maayra). Venues from the user, Dec 2: Ganesh Pujan in two halls (bride side, groom side);
   Maayra on the groom side only; the Baraat goes from The Elegant Hall to The Golden Royal Hall. Baraat time and day still assumed. */
const FUNCS = [
  { name: "Ganesh Pujan", scene: "ganesh", fx: "petals", cls: "f5", bg: "img/f5-ganesh.webp", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 AM onwards", t: "8:00 AM", venues: [{ n: "The Golden Royal Hall", side: "bride" }, { n: "The Elegant Hall", side: "groom" }],
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 470 }, pin: { x: 226, y: 460 }, side: 1 },
  { name: "Maayra", scene: "maayra", fx: "maayra", cls: "f1", bg: "img/f1-maayra.webp", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "10:00 AM onwards", t: "10:00 AM", venues: [{ n: "The Elegant Hall", side: "groom" }],
    dot: "#b3202e", tint: "morning", anchor: { x: 290, y: 750 }, pin: { x: 200, y: 740 }, side: -1 },
  { name: "Raas Leela", scene: "raas", fx: "smoke", feathers: true, cls: "f2", bg: "img/f2-raas.webp", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "2:00 PM onwards", t: "2:00 PM", venues: [{ n: "The Heritage Lawn" }],
    dot: "#c2185b", tint: "afternoon", anchor: { x: 110, y: 1030 }, pin: { x: 226, y: 1020 }, side: 1 },
  { name: "Reception", scene: "reception", fx: "fireworks", cls: "f3", bg: "img/f3-reception.webp", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 PM onwards", t: "8:00 PM", venues: [{ n: "The Party Lawn" }],
    dot: "#1f2a52", tint: "night", anchor: { x: 290, y: 1310 }, pin: { x: 200, y: 1300 }, side: -1 },
  { name: "Baraat", scene: "baraat", fx: "petals", cls: "f6", bg: "img/f6-baraat.webp", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "10:00 AM onwards", t: "10:00 AM", venues: [{ w: "from", n: "The Elegant Hall", side: "groom" }, { w: "to", n: "The Golden Royal Hall", side: "bride" }],
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 1590 }, pin: { x: 226, y: 1580 }, side: 1 },
  { name: "Varmaala & Phere", scene: "phere", fx: "petals", cls: "f4", bg: "img/f4-mandap.webp", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "1:00 PM onwards", t: "1:00 PM", venues: [{ n: "The Lotus" }],
    dot: "#a5122a", tint: "midday", anchor: { x: 290, y: 1870 }, pin: { x: 212, y: 1860 }, side: -1 },
];
const NUM_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/* Invite art placed on the map (checked clear of the road and pin labels). */
const MAP_ART = [
  { src: "img/c2-tl.jpg", x: 0, y: 0, w: 200, h: 108 },
  { src: "img/c8-tr.jpg", m: "T", x: 310, y: 530, w: 90, h: 196 },
  { src: "img/c4-tl.jpg", m: "T", x: 0, y: 810, w: 80, h: 158 },
  { src: "img/c2-br.jpg", m: "B", x: 260, y: 1090, w: 140, h: 150 },
  { src: "img/c7-bl.jpg", m: "B", x: 0, y: 1370, w: 120, h: 162 },
  { src: "img/c4-br.jpg", m: "B", x: 300, y: 1650, w: 100, h: 119 },
  { src: "img/c9-tl.jpg", m: "T", x: 0, y: 1930, w: 150, h: 81 },
  { src: "img/c8-bot.jpg", x: 0, y: 2250, w: 400, h: 256 },
];

const TINTS = ["morning", "afternoon", "night", "midday"];
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

// Stop marker: pin, the function's little scene beside it (away from the road), title card underneath.
const VIG_DX = 62,
  VIG_DY = -4,
  VIG_HW = 44,
  VIG_H = 82;
/* Stop scenes: small hand-drawn vignettes on a grass patch, one per celebration, drawn in code (no images).
   Local box: origin at the middle of the grass, x -44..44, y -80..4. */
const VO = "stroke='#5b3b1e' stroke-width='1.2' stroke-linejoin='round'";
const VO_THIN = "stroke='#5b3b1e' stroke-width='.9' stroke-linejoin='round'";
const GRASS = `<ellipse cx='0' cy='2' rx='42' ry='7.4' fill='#5f8a33'/>
<ellipse cx='0' cy='-.6' rx='42' ry='7.4' fill='#8fbd58' stroke='#4e7529' stroke-width='1.1'/>
<ellipse cx='-6' cy='-2.4' rx='26' ry='3.6' fill='#a6cf6c' opacity='.7'/>
<path d='M-39,-1 l1.4,-5 l1,4 l1.5,-6 l1,6.4 M34,-1 l1.4,-6 l1,5 l1.4,-4.5 l1,5' fill='none' stroke='#4e7529' stroke-width='1.1' stroke-linecap='round'/>
<circle cx='-31' cy='2' r='1.7' fill='#f6c341'/><circle cx='-26' cy='4' r='1.4' fill='#e86a8a'/><circle cx='29' cy='3' r='1.7' fill='#fff7e6'/><circle cx='33' cy='1' r='1.4' fill='#f6c341'/>`;
const flame = (x, y, s = 1) => `<g transform='translate(${x},${y}) scale(${s})'><circle cx='0' cy='-4.5' r='5.4' fill='#ffd36b' opacity='.38'/>
<path class='flame' d='M0,0 Q-2.8,-3.6 0,-8.6 Q2.8,-3.6 0,0 Z' fill='#f6a723' stroke='#d9700f' stroke-width='.7'/>
<path class='flame' d='M0,-1 Q-1.1,-3.4 0,-5.4 Q1.1,-3.4 0,-1 Z' fill='#fff1b0'/></g>`;
const bananaPlant = x => `<g transform='translate(${x},0)'>
<path d='M0,-2 L0,-30' stroke='#5f8f35' stroke-width='3.2' stroke-linecap='round'/>
<path d='M0,-27 Q-13,-38 -10,-56 Q-2,-44 0,-27 Z' fill='#79b04a' ${VO_THIN}/>
<path d='M0,-30 Q9,-46 3,-64 Q-5,-50 0,-30 Z' fill='#8cc256' ${VO_THIN}/>
<path d='M0,-22 Q-12,-23 -14,-34 Q-6,-32 0,-22 Z' fill='#6aa13f' ${VO_THIN}/>
<path d='M0,-25 Q11,-28 12,-40 Q4,-36 0,-25 Z' fill='#6aa13f' ${VO_THIN}/>
<path d='M0,-27 Q-6,-40 -10,-56 M0,-30 Q3,-48 3,-64' fill='none' stroke='#4e7529' stroke-width='.6'/></g>`;
const box = (x, y, w, h, c, lid, rib) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' fill='${c}' ${VO}/>
<rect x='${x + w / 2 - 1.6}' y='${y}' width='3.2' height='${h}' fill='${rib}'/>
<rect x='${x - 1.6}' y='${y - 3.6}' width='${w + 3.2}' height='4' rx='1' fill='${lid}' ${VO}/>`;
const VIGNETTES = {
  /* Ganesh Pujan: kalash with mango leaves and coconut on a draped chowki, two diyas, banana plants either side */
  ganesh: GRASS + bananaPlant(-32) + bananaPlant(32) + `
<rect x='-23' y='-15' width='4' height='12' fill='#9a6332' ${VO}/><rect x='19' y='-15' width='4' height='12' fill='#9a6332' ${VO}/>
<path d='M-24,-23 L24,-23 L27,-14 L-27,-14 Z' fill='#d23b2e' ${VO}/>
<path d='M-26.2,-16.4 L26.2,-16.4' stroke='#f2c14e' stroke-width='1.8'/>
${[-60, -30, 0, 30, 60].map(a => `<ellipse cx='0' cy='-47.5' rx='2.4' ry='6.4' fill='#4f8f32' stroke='#2f5d1c' stroke-width='.7' transform='rotate(${a} 0 -42)'/>`).join("")}
<circle cx='0' cy='-31.5' r='8.8' fill='#d4893a' ${VO}/>
<path d='M-7.6,-27.4 Q0,-25 7.6,-27.4' stroke='#f6e7c0' stroke-width='1.3' fill='none'/>
<path d='M-2.6,-33 h5.2 M0,-35.6 v5.2' stroke='#b3202e' stroke-width='1.3' stroke-linecap='round'/>
<rect x='-4.6' y='-42.5' width='9.2' height='4' fill='#c07a30' ${VO}/>
<path d='M-4.6,-40.2 h9.2' stroke='#c0392b' stroke-width='1.3'/>
<rect x='-6.4' y='-44' width='12.8' height='2.4' rx='1.1' fill='#e7a74b' ${VO}/>
<ellipse cx='0' cy='-50' rx='5.4' ry='6.2' fill='#8a5a2b' ${VO}/>
<path d='M-1.6,-55.6 Q0,-60 1.6,-55.6 Z' fill='#6b4420'/>
<path d='M-21.5,-26 Q-16,-21 -10.5,-26 Z' fill='#e0a73c' ${VO}/><path d='M10.5,-26 Q16,-21 21.5,-26 Z' fill='#e0a73c' ${VO}/>
${flame(-16, -26)}${flame(16, -26)}
<circle cx='-7' cy='-6' r='2.3' fill='#f08a24'/><circle cx='0' cy='-5' r='2.3' fill='#f6c341'/><circle cx='7' cy='-6' r='2.3' fill='#f08a24'/>`,

  /* Maayra: a thaal of ribboned gift boxes and a thaal of folded sarees with a coconut */
  maayra: GRASS + `
<ellipse cx='-15' cy='-4.6' rx='18' ry='4.4' fill='#e0a73c' ${VO}/><ellipse cx='-15' cy='-5.6' rx='13.5' ry='2.6' fill='#f2c14e'/>
${box(-28, -24, 26, 18, "#c2185b", "#a3124a", "#f2c14e")}
${box(-24, -39, 18, 12, "#1a9aa0", "#137a80", "#f2c14e")}
${box(-20.5, -50, 11, 8, "#f2b705", "#e3a531", "#c2185b")}
<path d='M-15,-53.6 q-6,-6 -7,-1 q2,2.4 7,1 q6,-6 7,-1 q-2,2.4 -7,1 Z' fill='#c2185b' ${VO_THIN}/>
<ellipse cx='19' cy='-4.6' rx='18' ry='4.4' fill='#e0a73c' ${VO}/><ellipse cx='19' cy='-5.6' rx='13.5' ry='2.6' fill='#f2c14e'/>
<rect x='6' y='-14' width='26' height='7' rx='2.4' fill='#e86a1c' ${VO}/><path d='M7,-9 h24' stroke='#f2c14e' stroke-width='1.4'/>
<rect x='7.6' y='-20.5' width='22.8' height='6.6' rx='2.4' fill='#8e1b3a' ${VO}/><path d='M8.6,-15.6 h20.8' stroke='#f2c14e' stroke-width='1.4'/>
<rect x='9.4' y='-26.5' width='19.2' height='6' rx='2.2' fill='#1f6b4f' ${VO}/><path d='M10.4,-22 h17.2' stroke='#f2c14e' stroke-width='1.3'/>
<ellipse cx='19' cy='-32' rx='5.2' ry='5.8' fill='#8a5a2b' ${VO}/>
<path d='M14,-30 Q19,-28 24,-30' stroke='#c0392b' stroke-width='1.5' fill='none'/>
<path d='M17.6,-37.4 Q19,-41.4 20.4,-37.4 Z' fill='#6b4420'/>
${Array.from({ length: 9 }, (_, k) => { const x = -27 + k * 3, y = -21.4 + Math.sin(Math.PI * k / 8) * 4.6; return `<circle cx='${x}' cy='${y.toFixed(1)}' r='1.9' fill='${k % 2 ? "#f6c341" : "#f08a24"}' ${VO_THIN}/>`; }).join("")}`,

  /* Raas Leela: a painted matki with butter, peacock feather, crossed dandiyas and a bansuri */
  raas: GRASS + `
<g transform='rotate(14 -2 -12)'>
<path d='M-2,-12 Q-3,-40 -1,-64' stroke='#3e6b2a' stroke-width='1.2' fill='none'/>
<ellipse cx='-1' cy='-55' rx='7.4' ry='14' fill='#2f8f5b' ${VO_THIN}/>
<path d='M-1,-42 L-7,-50 M-1,-46 L-7.6,-55 M-1,-46 L5.6,-55 M-1,-42 L5,-50' stroke='#5fbf7a' stroke-width='.7'/>
<ellipse cx='-1' cy='-59' rx='5.2' ry='6.4' fill='#d4b13a'/>
<ellipse cx='-1' cy='-59' rx='4' ry='5.1' fill='#1f6fb2'/>
<ellipse cx='-1' cy='-58.6' rx='2.5' ry='3.2' fill='#0f2f6b'/>
<ellipse cx='-1' cy='-59.4' rx='1.2' ry='1.6' fill='#29b6c8'/></g>
<path d='M-34,-4 L-17,-46' stroke='#5b3b1e' stroke-width='4.6' stroke-linecap='round'/>
<path d='M-34,-4 L-17,-46' stroke='#e0a73c' stroke-width='3' stroke-linecap='round'/>
<path d='M-34,-4 L-17,-46' stroke='#c2185b' stroke-width='3' stroke-dasharray='3 3.4'/>
<path d='M-13,-4 L-30,-46' stroke='#5b3b1e' stroke-width='4.6' stroke-linecap='round'/>
<path d='M-13,-4 L-30,-46' stroke='#f2c14e' stroke-width='3' stroke-linecap='round'/>
<path d='M-13,-4 L-30,-46' stroke='#1a9aa0' stroke-width='3' stroke-dasharray='3 3.4'/>
<path d='M-17,-46 l-2.4,-5 M-17,-46 l0,-6 M-17,-46 l2.4,-5 M-30,-46 l-2.4,-5 M-30,-46 l0,-6 M-30,-46 l2.4,-5' stroke='#e86a1c' stroke-width='1.2' stroke-linecap='round'/>
<ellipse cx='8' cy='-6' rx='9' ry='2.6' fill='#8a5a2b' ${VO}/>
<ellipse cx='8' cy='-17' rx='13' ry='11' fill='#c4622d' ${VO}/>
<path d='M-3.6,-21 Q8,-16.6 19.6,-21' stroke='#fff3dc' stroke-width='1.4' fill='none'/>
${[-1, 3.6, 8, 12.4, 17].map(x => `<circle cx='${x}' cy='-13.4' r='1.1' fill='#fff3dc'/>`).join("")}
<path d='M-2.4,-9.6 Q8,-6.6 18.4,-9.6' stroke='#f2c14e' stroke-width='1.1' fill='none'/>
<rect x='2' y='-31' width='12' height='4' fill='#b0542a' ${VO}/>
<rect x='.4' y='-33' width='15.2' height='2.6' rx='1.2' fill='#d97a3e' ${VO}/>
<path d='M2,-33 Q8,-41 14,-33 Z' fill='#fffaf0' ${VO}/>
<path d='M14,-3 L41,-10' stroke='#5b3b1e' stroke-width='4.2' stroke-linecap='round'/>
<path d='M14,-3 L41,-10' stroke='#b8814a' stroke-width='2.8' stroke-linecap='round'/>
${[22, 26, 30, 34].map(x => `<circle cx='${x}' cy='${-3 - (x - 14) * 0.26}' r='.7' fill='#3b2a20'/>`).join("")}
<path d='M15.5,-3.4 L17.5,-4' stroke='#c0392b' stroke-width='2.8'/>
<path d='M16.4,-3.6 q-3,5 -6,6 M16.4,-3.6 q-1,5 -2,7' stroke='#c0392b' stroke-width='1' fill='none' stroke-linecap='round'/>`,

  /* Reception: a maroon and gold stage sofa before a backdrop of flower strands, with two flower stands */
  reception: GRASS + `
<path d='M-33,-5 L-33,-50 Q-33,-70 0,-72 Q33,-70 33,-50 L33,-5 Z' fill='#fbe9d0' stroke='#c8a04a' stroke-width='2.2'/>
${[-26, -19.5, -13, -6.5, 0, 6.5, 13, 19.5, 26].map(x => { const top = -64 + Math.abs(x) * 0.36; return `<path d='M${x},${top} V-28' stroke='#e2d2ae' stroke-width='.6'/>` + Array.from({ length: 7 }, (_, k) => `<circle cx='${x}' cy='${top + 2 + k * 5.4}' r='1.35' fill='#fffdf6' stroke='#d9c49a' stroke-width='.5'/>`).join(""); }).join("")}
${Array.from({ length: 11 }, (_, k) => { const a = Math.PI * (k / 10); const x = -31 * Math.cos(a), y = -50 - 20 * Math.sin(a); return `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='2.6' fill='${k % 2 ? "#e86a8a" : "#f6c341"}' ${VO_THIN}/>`; }).join("")}
<path d='M-23,-22 Q-23,-40 -11,-40 Q0,-46 11,-40 Q23,-40 23,-22 Z' fill='#8e1b3a' stroke='#c8a04a' stroke-width='1.8'/>
${[-11, 0, 11].map(x => `<circle cx='${x}' cy='-31' r='1' fill='#f2c14e'/>`).join("")}
<rect x='-25' y='-23' width='50' height='9' rx='3' fill='#a3243f' ${VO}/>
<path d='M-30,-13 L-30,-26 Q-30,-31 -25.4,-31 Q-21,-31 -21,-26 L-21,-13 Z' fill='#8e1b3a' stroke='#c8a04a' stroke-width='1.4'/>
<path d='M30,-13 L30,-26 Q30,-31 25.4,-31 Q21,-31 21,-26 L21,-13 Z' fill='#8e1b3a' stroke='#c8a04a' stroke-width='1.4'/>
<rect x='-29' y='-14' width='58' height='4' rx='1' fill='#c8a04a' ${VO}/>
<path d='M-25,-10 L-26,-3 M25,-10 L26,-3' stroke='#c8a04a' stroke-width='2.4' stroke-linecap='round'/>
${[-38, 38].map(x => `<path d='M${x},-2 L${x},-30' stroke='#c8a04a' stroke-width='2'/><path d='M${x - 4},-2 h8' stroke='#c8a04a' stroke-width='2' stroke-linecap='round'/>
<path d='M${x - 4.6},-31 Q${x},-27 ${x + 4.6},-31 Z' fill='#e0a73c' ${VO_THIN}/>
<circle cx='${x - 3}' cy='-34' r='2.6' fill='#e86a8a' ${VO_THIN}/><circle cx='${x + 3}' cy='-34' r='2.6' fill='#fffaf0' ${VO_THIN}/><circle cx='${x}' cy='-37.4' r='2.6' fill='#d9536d' ${VO_THIN}/>
<path d='M${x - 5},-32 l-2.6,-1.6 M${x + 5},-32 l2.6,-1.6' stroke='#4f8f32' stroke-width='1.4' stroke-linecap='round'/>`).join("")}`,

  /* Baraat: the groom's white ghodi in red and gold, with a chhatri over the saddle */
  baraat: GRASS + `
<path d='M-25,-36 Q-37,-34 -35,-16 Q-31,-26 -24.6,-30 Z' fill='#e8dcc6' ${VO}/>
<path d='M-22.4,-24 L-23.4,-3 M-15.4,-24 L-15,-3' stroke='#5b3b1e' stroke-width='6.4' stroke-linecap='round'/>
<path d='M-22.4,-24 L-23.4,-3 M-15.4,-24 L-15,-3' stroke='#fbf6ec' stroke-width='4.4' stroke-linecap='round'/>
<path d='M4,-24 L3,-3 M10.4,-24 L13,-13 L10,-6' stroke='#5b3b1e' stroke-width='6.4' stroke-linecap='round' stroke-linejoin='round' fill='none'/>
<path d='M4,-24 L3,-3 M10.4,-24 L13,-13 L10,-6' stroke='#fbf6ec' stroke-width='4.4' stroke-linecap='round' stroke-linejoin='round' fill='none'/>
<path d='M-23.6,-5 L-23.4,-2.6 M-15.2,-5 L-15,-2.6 M3.2,-5 L3,-2.6 M10.8,-7.6 L9.4,-5.4' stroke='#6b4a2a' stroke-width='4.4' stroke-linecap='round'/>
<path d='M-26,-31 Q-28,-41 -16,-42 L6,-42 Q17,-42 17,-32 Q17,-22 6,-22 L-18,-22 Q-26.6,-22 -26,-31 Z' fill='#fbf6ec' ${VO}/>
<path d='M5,-40 Q7,-53 13.4,-59 L21.6,-53.4 Q15.6,-47 15.6,-33 Z' fill='#fbf6ec' ${VO}/>
<path d='M12,-58.4 Q14,-64.6 20,-63.6 L30.4,-55.6 Q33.6,-52.4 30.4,-49.8 Q26.6,-48.4 22.4,-50.2 L15.6,-52 Z' fill='#fbf6ec' ${VO}/>
<path d='M14.2,-61.6 L14.4,-68 L18.4,-62.6 Z' fill='#fbf6ec' ${VO}/>
<path d='M6.4,-41 Q8.6,-53 13.6,-59.4 Q10.6,-50 11,-42 Z' fill='#e8dcc6' ${VO_THIN}/>
<circle cx='20.6' cy='-58.4' r='1' fill='#3b2a20'/><circle cx='29.6' cy='-52.6' r='.7' fill='#3b2a20'/>
<path d='M17.6,-62.6 Q22.6,-57 21.4,-51 M24.6,-60 L23,-50.6' stroke='#c0392b' stroke-width='1.3' fill='none'/>
<path d='M15.6,-63 Q12.6,-72 17.4,-76.4 Q19.8,-70 15.6,-63 Z' fill='#f2b705' ${VO_THIN}/><circle cx='15.8' cy='-63' r='1.5' fill='#c0392b'/>
${[[7.6, -41], [10.4, -43.4], [13.4, -45], [16.4, -45.6], [19, -45]].map(([x, y], k) => `<circle cx='${x}' cy='${y}' r='1.7' fill='${k % 2 ? "#f6c341" : "#f08a24"}' ${VO_THIN}/>`).join("")}
<path d='M-15,-42 L6.6,-42 L8.4,-24.6 L-17,-24.6 Z' fill='#c0392b' stroke='#f2c14e' stroke-width='1.5'/>
${[-12, -6.6, -1.2, 4.2].map(x => `<circle cx='${x}' cy='-26.6' r='1' fill='#f2c14e'/>`).join("")}
<path d='M-10,-42 Q-3.4,-47.4 3,-42 Z' fill='#8e1b3a' ${VO}/>
<path d='M-3.6,-45 L-3.6,-64' stroke='#9a6332' stroke-width='1.8'/>
<path d='M-20.6,-62.4 Q-3.6,-79 13.4,-62.4 Z' fill='#c0392b' stroke='#f2c14e' stroke-width='1.4'/>
${[-17, -11, -5, 1, 7, 12].map(x => `<path d='M${x - 3},-62.4 a3,3 0 0 0 6,0 Z' fill='#f2c14e'/>`).join("")}
<circle cx='-3.6' cy='-73.6' r='1.8' fill='#f2c14e' ${VO_THIN}/>`,

  /* Varmaala and Phere: a red and gold mandap over the havan, with marigold swags */
  phere: GRASS + `
<rect x='-35' y='-11' width='70' height='7' rx='1.5' fill='#e9d3a6' ${VO}/>
<path d='M-34,-6.4 h68' stroke='#c0392b' stroke-width='1.4'/>
<rect x='-20.4' y='-50' width='3.2' height='39' fill='#d8b25a' ${VO}/><rect x='17.2' y='-50' width='3.2' height='39' fill='#d8b25a' ${VO}/>
<path d='M-8.4,-11 L8.4,-11 L6.4,-17.6 L-6.4,-17.6 Z' fill='#b0542a' ${VO}/>
<path d='M-6.4,-17.6 L6.4,-17.6' stroke='#f2c14e' stroke-width='1.2'/>
<g class='flame'><path d='M-5,-18 Q-6.6,-24 -2.6,-28.6 Q-1.6,-23.4 0,-31 Q2.4,-24 3.4,-27.4 Q6.6,-22.6 5,-18 Z' fill='#f08a24' stroke='#d9700f' stroke-width='.8'/>
<path d='M-2.6,-18.4 Q-3,-22 -.6,-24.6 Q0,-21.6 1,-24 Q3,-21.4 2.6,-18.4 Z' fill='#ffd36b'/></g>
<rect x='-30' y='-52' width='3.8' height='41' fill='#e7c46a' ${VO}/><rect x='26.2' y='-52' width='3.8' height='41' fill='#e7c46a' ${VO}/>
<path d='M-28,-48 Q-14,-36 0,-48 Q14,-36 28,-48' stroke='#5b3b1e' stroke-width='3.6' fill='none'/>
<path d='M-28,-48 Q-14,-36 0,-48 Q14,-36 28,-48' stroke='#f6a723' stroke-width='2.4' fill='none' stroke-dasharray='2 1.4'/>
<path d='M-34,-52.4 L34,-52.4 L30,-58 Q16,-74 0,-76 Q-16,-74 -30,-58 Z' fill='#c0392b' ${VO}/>
<path d='M-22,-59 Q0,-70 22,-59' stroke='#e05a48' stroke-width='1.2' fill='none'/>
<rect x='-35.6' y='-55.4' width='71.2' height='4.2' rx='1' fill='#f2c14e' ${VO}/>
<circle cx='0' cy='-78' r='2.6' fill='#f2c14e' ${VO_THIN}/>
${[-28, 28].map(x => `<path d='M${x},-51 V-36' stroke='#f08a24' stroke-width='2.2' stroke-dasharray='2 1'/>`).join("")}`
};
/* Card designs: finer line-and-colour art filling each 9:16 card (viewBox 0 0 90 160), a different set from the map scenes.
   .ca-t is the top motif and .ca-b the bottom one, animated in before the text. */
const GOLD = "#c8a04a";
const FRAME = `<rect x='3.5' y='3.5' width='83' height='153' rx='2.4' fill='none' stroke='${GOLD}' stroke-width='.45'/>
<rect x='5' y='5' width='80' height='150' rx='1.6' fill='none' stroke='#d9c49a' stroke-width='.25'/>`;
const qpt = (a, c, b, t) => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]); // point on a quadratic curve
const swag = (a, c, b) => `M${a} Q${c} ${b}`;
const petalRing = (cx, cy, n, dist, rx, ry, fill, turn = 0) => Array.from({ length: n }, (_, k) =>
  `<ellipse cx='${cx}' cy='${cy - dist}' rx='${rx}' ry='${ry}' fill='${fill}' transform='rotate(${(k * 360) / n + turn} ${cx} ${cy})'/>`).join("");
const bloom = (x, y, r, a = "#e8771c", b = "#f6a723") => `<circle cx='${x}' cy='${y}' r='${r}' fill='${a}'/><circle cx='${x}' cy='${y}' r='${(r * 0.62).toFixed(2)}' fill='${b}'/><circle cx='${x}' cy='${y}' r='${(r * 0.26).toFixed(2)}' fill='#f8d05a'/>`;
const rose = (x, y, r) => `<circle cx='${x}' cy='${y}' r='${r}' fill='#d9536d'/><path d='M${x - r * 0.2},${y} a${r * 0.2},${r * 0.2} 0 1 1 ${r * 0.4},0 a${r * 0.45},${r * 0.45} 0 1 1 ${-r * 0.9},0 a${r * 0.7},${r * 0.7} 0 1 1 ${r * 1.4},0' fill='none' stroke='#a8304b' stroke-width='.45'/>`;
const leaf = (x, y, a, l = 7, c = "#4f8f32") => `<g transform='translate(${x},${y}) rotate(${a})'><path d='M0,0 Q${l * 0.34},${l * 0.5} 0,${l} Q${-l * 0.34},${l * 0.5} 0,0 Z' fill='${c}'/><path d='M0,.6 V${l - 0.8}' stroke='#2f5d1c' stroke-width='.25'/></g>`;
const diya = (x, y, s = 1) => `<g transform='translate(${x},${y}) scale(${s})'><path d='M-5.4,-1 Q0,4.6 5.4,-1 Z' fill='#c4622d' stroke='#8a3d1a' stroke-width='.4'/><path d='M-5.4,-1 Q0,.6 5.4,-1' fill='none' stroke='#f2c14e' stroke-width='.5'/></g>${flame(x, y - s, s * 0.62)}`;
const sparkle = (x, y, s, c = GOLD) => `<path d='M${x},${y - 2.6 * s} Q${x},${y} ${x + 2.6 * s},${y} Q${x},${y} ${x},${y + 2.6 * s} Q${x},${y} ${x - 2.6 * s},${y} Q${x},${y} ${x},${y - 2.6 * s} Z' fill='${c}'/>`;
/* v11 figure helpers: simple drawn people, kept flat and stylised on purpose. Feet sit at (x,y); f=1 faces right, -1 faces left. */
const SKIN = "#cf9468";
const gopi = (x, y, s, c, f = 1, skin = c, arms = "up") => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})'>
<path d='M-1.5,-11 Q-7.5,-4 -8.5,0 Q-4,1.6 0,.6 Q4,1.6 8.5,0 Q7.5,-4 1.5,-11 Z' fill='${c}'/><path d='M-8.5,0 Q-4,1.6 0,.6 Q4,1.6 8.5,0' fill='none' stroke='${GOLD}' stroke-width='.5'/>
<path d='M-1.6,-11 L-1.3,-16 Q0,-17 1.3,-16 L1.6,-11 Z' fill='${c}'/><circle cx='0' cy='-18.5' r='2' fill='${skin}'/>
<path d='M.8,-20.3 Q-1.6,-21.2 -2.4,-19 Q-4.4,-15 -4.6,-11 Q-3,-12.6 -1.6,-15.6 Z' fill='${c}' opacity='.85'/>
${arms === "up" ? `<path d='M1.1,-15.6 Q3.4,-18 4.4,-21.4 M-1.1,-15.6 Q-3.6,-14.6 -5,-12.6' fill='none' stroke='${skin}' stroke-width='.85' stroke-linecap='round'/><path d='M3.4,-22.6 l2,2.2 M-6.2,-13.6 l2.2,2' stroke='${GOLD}' stroke-width='.55' stroke-linecap='round'/>` : `<path d='M1.1,-15.6 Q3.4,-13 4.6,-13.4 M-1.1,-15.6 Q-3,-17.6 -3.6,-20.4' fill='none' stroke='${skin}' stroke-width='.85' stroke-linecap='round'/>`}</g>`;
const krishna = (x, y, s, f = 1) => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})'>
<path d='M-2,-11 L-3.8,0 L-.7,0 L0,-6 L.7,0 L3.8,0 L2,-11 Z' fill='#e0a92a'/><path d='M-2,-11 L-1.8,-16.2 Q0,-17.2 1.8,-16.2 L2,-11 Z' fill='#2c5aa0'/>
<path d='M-1.8,-15.8 Q0,-11.6 1.8,-15.8' fill='none' stroke='#e86a8a' stroke-width='.55' stroke-dasharray='.5 .4'/>
<circle cx='0' cy='-18.7' r='2' fill='#2c5aa0'/><path d='M-1.7,-20.2 L-1.2,-22.6 L0,-21.4 L1.2,-22.6 L1.7,-20.2 Z' fill='#e3b94b'/>
<g transform='rotate(24 1.4 -23)'><ellipse cx='1.4' cy='-24.6' rx='.95' ry='2.4' fill='#2e8b57'/><circle cx='1.4' cy='-25.4' r='.55' fill='#1a5e8a'/></g>
<path d='M1.4,-18.2 L9,-16.6' stroke='#8a5a2b' stroke-width='.6' stroke-linecap='round'/>
<path d='M1.6,-15.8 Q3,-17.6 4.2,-17.5 M-1.5,-15.8 Q1.8,-15 6.6,-17' fill='none' stroke='#2c5aa0' stroke-width='.85' stroke-linecap='round'/></g>`;
const dancer = (x, y, s, kurta, safa, f = 1) => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})'>
<path d='M-1.3,-8 L-2.6,-.2 M1.3,-8 L2.6,-.2' stroke='#f3e3c0' stroke-width='1.3' stroke-linecap='round'/>
<path d='M-2.1,-16 L2.1,-16 L3,-7 L-3,-7 Z' fill='${kurta}'/><circle cx='0' cy='-18.3' r='1.9' fill='${SKIN}'/>
<ellipse cx='0' cy='-20' rx='2.3' ry='1.4' fill='${safa}'/><path d='M-2,-20 q-2,1.2 -2,3.4' fill='none' stroke='${safa}' stroke-width='.7'/>
<path d='M1.8,-15.4 L3.8,-19.4 L4.4,-22.8 M-1.8,-15.4 L-3.9,-19.6 L-3.8,-23' fill='none' stroke='${kurta}' stroke-width='.9' stroke-linecap='round' stroke-linejoin='round'/>
<circle cx='4.4' cy='-23.1' r='.5' fill='${SKIN}'/><circle cx='-3.8' cy='-23.3' r='.5' fill='${SKIN}'/></g>`;
const dholi = (x, y, s, f = 1) => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})'>
<path d='M-1.3,-8 L-2.6,-.2 M1.3,-8 L2.6,-.2' stroke='#f3e3c0' stroke-width='1.3' stroke-linecap='round'/>
<path d='M-2.1,-16 L2.1,-16 L3,-7 L-3,-7 Z' fill='#fffaf0' stroke='#d9c49a' stroke-width='.2'/><circle cx='0' cy='-18.3' r='1.9' fill='${SKIN}'/>
<ellipse cx='0' cy='-20' rx='2.4' ry='1.5' fill='#e8771c'/><path d='M-2,-20 q-2.2,1.2 -2.2,3.6' fill='none' stroke='#e8771c' stroke-width='.7'/>
<path d='M-1.8,-15.6 L3.6,-10.8' stroke='#8e1b3a' stroke-width='.5'/>
<path d='M-4.2,-12 Q0,-12.8 4.2,-12 V-7.6 Q0,-6.8 -4.2,-7.6 Z' fill='#c0392b' stroke='#7a1f16' stroke-width='.3'/>
<path d='M-3.4,-8.2 L-2.2,-11.4 L-1,-8.2 L.2,-11.4 L1.4,-8.2 L2.6,-11.4 L3.4,-8.6' fill='none' stroke='#f2c14e' stroke-width='.4'/>
<ellipse cx='-4.2' cy='-9.8' rx='.9' ry='2.3' fill='#f3e3c0' stroke='${GOLD}' stroke-width='.35'/><ellipse cx='4.2' cy='-9.8' rx='.9' ry='2.3' fill='#f3e3c0' stroke='${GOLD}' stroke-width='.35'/>
<path d='M1.8,-15.2 L4,-13.6 L6.6,-12.4 M-1.8,-15.2 L-3.6,-14.2 L-5.6,-13.2' fill='none' stroke='#fffaf0' stroke-width='.9' stroke-linecap='round' stroke-linejoin='round'/>
<path d='M6.4,-12.6 L4.8,-10.4 M-5.4,-13.4 L-6,-10.6' stroke='#5b3b1e' stroke-width='.4' stroke-linecap='round'/></g>`;
const groom = (x, y, s, f = 1) => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})'>
<ellipse cx='-1.1' cy='-.35' rx='1.1' ry='.45' fill='#8a5a2b'/><ellipse cx='1.3' cy='-.35' rx='1.1' ry='.45' fill='#8a5a2b'/>
<path d='M-1.9,-7 L-1.7,-.6 L-.4,-.6 L-.2,-7 Z M.2,-7 L.5,-.6 L1.9,-.6 L1.9,-7 Z' fill='#fffaf0' stroke='#d9c49a' stroke-width='.2'/>
<path d='M-2.4,-15.6 Q0,-16.6 2.4,-15.6 L3.2,-6.4 Q0,-5.6 -3.2,-6.4 Z' fill='#f3e3c0' stroke='${GOLD}' stroke-width='.25'/>
${[-14.6, -13.2, -11.8, -10.4].map(v => `<circle cx='.4' cy='${v}' r='.22' fill='${GOLD}'/>`).join("")}
<path d='M2.2,-15.5 L-2.9,-8.1 L-2.1,-7.5 L2.8,-14.7 Z' fill='#b3202e'/><path d='M-3.2,-6.4 Q0,-5.6 3.2,-6.4' fill='none' stroke='${GOLD}' stroke-width='.4'/>
<circle cx='0' cy='-17.8' r='1.75' fill='${SKIN}'/>
<path d='M-1.95,-18.3 Q-2.1,-21.5 0,-21.4 Q2.2,-21.3 1.95,-18.3 Q0,-19.1 -1.95,-18.3 Z' fill='#b3202e'/><path d='M-1.9,-18.9 Q0,-19.7 1.9,-18.9' fill='none' stroke='#f2c14e' stroke-width='.3'/>
<path d='M.7,-21.2 Q1.6,-23 .5,-24.1' fill='none' stroke='#fff3dc' stroke-width='.55' stroke-linecap='round'/><circle cx='.8' cy='-20.6' r='.38' fill='#f2c14e'/>
<path d='M-1.8,-19.2 q-1.5,1.2 -1.3,3.6' fill='none' stroke='#b3202e' stroke-width='.6'/>
<path d='M-1.6,-16.1 Q0,-12.6 1.6,-16.1' fill='none' stroke='#e8771c' stroke-width='.6' stroke-dasharray='.5 .35'/>
<path d='M1.9,-15 Q3.6,-12.6 4.6,-12.8' fill='none' stroke='#f3e3c0' stroke-width='1.05' stroke-linecap='round'/><circle cx='4.8' cy='-12.9' r='.45' fill='${SKIN}'/></g>`;
const bride = (x, y, s, f = 1) => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})'>
<path d='M-1.7,-10.2 Q-5.8,-4 -6.8,-.3 Q0,.8 6.8,-.3 Q5.8,-4 1.7,-10.2 Z' fill='#b3202e'/><path d='M-6.8,-.3 Q0,.8 6.8,-.3' fill='none' stroke='#f2c14e' stroke-width='.6'/>
${[[-3.4, -2.6], [0, -3.4], [3.4, -2.6], [-1.6, -6], [1.6, -6]].map(([a, b]) => `<circle cx='${a}' cy='${b}' r='.3' fill='#f2c14e'/>`).join("")}
<path d='M-1.5,-10.2 L-1.4,-15.4 Q0,-16.2 1.4,-15.4 L1.5,-10.2 Z' fill='#b3202e'/><path d='M-1.6,-10.3 H1.6' stroke='#f2c14e' stroke-width='.4'/>
<circle cx='-1.35' cy='-17.3' r='.9' fill='#2b1a10'/><circle cx='0' cy='-17.6' r='1.65' fill='${SKIN}'/><circle cx='.75' cy='-18.9' r='.3' fill='#f2c14e'/>
<path d='M.5,-19.15 Q-1,-20.2 -2.1,-18.4 Q-3.8,-14 -5,-7.6 Q-3,-8.6 -1.5,-12 Q-1,-15.2 -.7,-17 Q-.4,-18.4 .5,-19.15 Z' fill='#d9536d' opacity='.92'/>
<path d='M.5,-19.15 Q-1,-20.2 -2.1,-18.4 Q-3.8,-14 -5,-7.6' fill='none' stroke='#f2c14e' stroke-width='.35'/>
<path d='M1.3,-15 Q3,-12.6 4.2,-12.8' fill='none' stroke='#b3202e' stroke-width='1' stroke-linecap='round'/><circle cx='4.4' cy='-12.9' r='.42' fill='${SKIN}'/></g>`;
const peacock = (x, y, s, f = 1, c = GOLD) => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})' fill='${c}'>
<path d='M-1,0.6 Q-7,1.6 -10.5,6.4 Q-6,5.8 -.6,2.6 Z'/><ellipse cx='0' cy='0' rx='2.4' ry='1.6'/>
<path d='M1.4,-.7 Q2.6,-3 2,-4.6' fill='none' stroke='${c}' stroke-width='.95'/><circle cx='2.1' cy='-5' r='.8'/><path d='M2.8,-5.1 l1.1,.35 l-1.1,.25 Z'/>
<path d='M1.8,-5.7 l-.4,-1.4 M2.2,-5.7 l0,-1.5 M2.6,-5.7 l.4,-1.4' stroke='${c}' stroke-width='.25'/>
<circle cx='-6' cy='3.3' r='.5' fill='#fff3dc'/><circle cx='-8.6' cy='5.1' r='.5' fill='#fff3dc'/><circle cx='-3.6' cy='2.1' r='.42' fill='#fff3dc'/></g>`;
const camel = (x, y, s, f = 1, c = "#b07a2c") => `<g transform='translate(${x},${y}) scale(${(s * f).toFixed(2)},${s})'>
<path d='M-4.2,-5 V0 M-2.8,-5 V0 M2.2,-5 V0 M3.6,-5 V0' stroke='${c}' stroke-width='.8' stroke-linecap='round'/>
<path d='M-6.2,-4.6 Q-6,-9 -3,-9.6 Q-1.6,-12.4 .6,-12 Q2.4,-11.2 3,-9.4 Q5,-8.6 5,-4.6 Z' fill='${c}'/>
<path d='M4.2,-7.2 Q6.8,-7.6 7.6,-11.6 L8.6,-13.2' fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round'/><ellipse cx='9.4' cy='-13.2' rx='1.4' ry='.75' fill='${c}'/>
<path d='M-6,-7 q-1.2,1 -.7,3.2' fill='none' stroke='${c}' stroke-width='.5'/>
<path d='M-3.6,-9.4 Q-1,-10.8 2.6,-9.6 L2.4,-6.2 Q-.6,-5.4 -3.4,-6.4 Z' fill='#b3202e'/><path d='M-3.4,-6.4 Q-.6,-5.4 2.4,-6.2' fill='none' stroke='#f2c14e' stroke-width='.45' stroke-dasharray='.4 .5'/>
${[-2.6, -.6, 1.4].map(v => `<path d='M${v},-5.8 v1.4' stroke='#f2b705' stroke-width='.4'/>`).join("")}</g>`;
const burst = (x, y, r, c1, c2, n, d) => `<g class='fw' style='animation-delay:${d}s'>${Array.from({
  length: n
}, (_, k) => {
  const a = k / n * Math.PI * 2 + .2,
    cx = Math.cos(a),
    sy = Math.sin(a);
  return `<path d='M${(x + cx * r * .32).toFixed(1)},${(y + sy * r * .32).toFixed(1)} L${(x + cx * r).toFixed(1)},${(y + sy * r).toFixed(1)}' stroke='${c1}' stroke-width='.5' stroke-linecap='round'/><circle cx='${(x + cx * r * 1.1).toFixed(1)}' cy='${(y + sy * r * 1.1).toFixed(1)}' r='.55' fill='${c2}'/><circle cx='${(x + cx * r * .62).toFixed(1)}' cy='${(y + sy * r * .62).toFixed(1)}' r='.32' fill='${c2}'/>`;
}).join("")}<circle cx='${x}' cy='${y}' r='.95' fill='#fff3c4'/></g>`;
const flute = (x, y, a) => `<g transform='translate(${x},${y}) rotate(${a})'><path d='M-1.7,-12 H1.7 L1.15,-5 Q0,-3.9 -1.15,-5 Z' fill='#f6d98a' fill-opacity='.85' stroke='${GOLD}' stroke-width='.3'/><path d='M-1.45,-9.4 H1.45' stroke='#fff3c4' stroke-width='.3'/><path d='M0,-4.3 V0' stroke='${GOLD}' stroke-width='.45'/><ellipse cx='0' cy='0' rx='1.7' ry='.42' fill='${GOLD}'/><circle cx='-.4' cy='-7' r='.25' fill='#fff'/><circle cx='.5' cy='-8.4' r='.2' fill='#fff'/></g>`;
const confetti = (pts, cs) => pts.map(([x, y, r], k) => `<rect x='${x}' y='${y}' width='1.5' height='.8' rx='.2' fill='${cs[k % cs.length]}' transform='rotate(${r} ${x} ${y})'/>`).join("");

/* v13: the couple standing with hands folded in namaste, for the Reception stage. Reception looks: navy bandhgala, deep maroon lehenga. */
const groomNamaste = (x, y, s) => `<g transform='translate(${x},${y}) scale(${s})'>
<ellipse cx='-1.1' cy='-.35' rx='1.1' ry='.45' fill='#5b3b1e'/><ellipse cx='1.3' cy='-.35' rx='1.1' ry='.45' fill='#5b3b1e'/>
<path d='M-1.9,-7 L-1.7,-.6 L-.4,-.6 L-.2,-7 Z M.2,-7 L.5,-.6 L1.9,-.6 L1.9,-7 Z' fill='#f3e3c0' stroke='#d9c49a' stroke-width='.2'/>
<path d='M-2.5,-15.6 Q0,-16.6 2.5,-15.6 L3.1,-6.4 Q0,-5.6 -3.1,-6.4 Z' fill='#24306a' stroke='#e3c46b' stroke-width='.3'/>
<path d='M0,-15.9 V-6' stroke='#e3c46b' stroke-width='.3'/>${[-14.2, -12.6, -11, -9.4, -7.8].map(v => `<circle cx='.45' cy='${v}' r='.24' fill='#f2c14e'/>`).join("")}
<path d='M-1,-16.2 L0,-15.2 L1,-16.2' fill='none' stroke='#e3c46b' stroke-width='.35'/>
<circle cx='0' cy='-17.8' r='1.75' fill='${SKIN}'/>
<path d='M-1.95,-18.3 Q-2.1,-21.5 0,-21.4 Q2.2,-21.3 1.95,-18.3 Q0,-19.1 -1.95,-18.3 Z' fill='#8e1b3a'/><path d='M-1.9,-18.9 Q0,-19.7 1.9,-18.9' fill='none' stroke='#f2c14e' stroke-width='.3'/>
<path d='M.7,-21.2 Q1.6,-23 .5,-24.1' fill='none' stroke='#fff3dc' stroke-width='.55' stroke-linecap='round'/><circle cx='.8' cy='-20.6' r='.38' fill='#f2c14e'/>
<path d='M-1.6,-16.1 Q0,-12.8 1.6,-16.1' fill='none' stroke='#fff3dc' stroke-width='.5' stroke-dasharray='.45 .35'/>
<path d='M2.3,-15.2 L3.1,-12.2 L.75,-12.9 M-2.3,-15.2 L-3.1,-12.2 L-.75,-12.9' fill='none' stroke='#2f3d80' stroke-width='1.05' stroke-linecap='round' stroke-linejoin='round'/>
<path d='M0,-15.6 Q.85,-14.3 .62,-12.9 L-.62,-12.9 Q-.85,-14.3 0,-15.6 Z' fill='${SKIN}' stroke='#a8704a' stroke-width='.12'/></g>`;
const brideNamaste = (x, y, s) => `<g transform='translate(${x},${y}) scale(${s})'>
<path d='M-1.7,-10.2 Q-5.8,-4 -6.8,-.3 Q0,.8 6.8,-.3 Q5.8,-4 1.7,-10.2 Z' fill='#7a1e2c'/><path d='M-6.8,-.3 Q0,.8 6.8,-.3' fill='none' stroke='#f2c14e' stroke-width='.7'/>
<path d='M-5.6,-2.6 Q0,-1.6 5.6,-2.6' fill='none' stroke='#e3c46b' stroke-width='.3'/>
${[[-3.4, -3.6], [0, -4.4], [3.4, -3.6], [-1.6, -7], [1.6, -7]].map(([a, b]) => `<circle cx='${a}' cy='${b}' r='.3' fill='#f2c14e'/>`).join("")}
<path d='M-1.5,-10.2 L-1.4,-15.4 Q0,-16.2 1.4,-15.4 L1.5,-10.2 Z' fill='#7a1e2c'/><path d='M-1.6,-10.3 H1.6' stroke='#f2c14e' stroke-width='.4'/>
<circle cx='-1.35' cy='-17.3' r='.9' fill='#2b1a10'/><circle cx='0' cy='-17.6' r='1.65' fill='${SKIN}'/><circle cx='.75' cy='-18.9' r='.3' fill='#f2c14e'/>
<path d='M-.9,-16.2 Q0,-14.8 .9,-16.2' fill='none' stroke='#f2c14e' stroke-width='.35'/>
<path d='M.5,-19.15 Q-1,-20.2 -2.1,-18.4 Q-3.8,-14 -5,-7.6 Q-3,-8.6 -1.5,-12 Q-1,-15.2 -.7,-17 Q-.4,-18.4 .5,-19.15 Z' fill='#c9a24a' opacity='.95'/>
<path d='M.5,-19.15 Q-1,-20.2 -2.1,-18.4 Q-3.8,-14 -5,-7.6' fill='none' stroke='#8e1b3a' stroke-width='.35'/>
<path d='M1.4,-15 L2.3,-12.4 L.7,-12.9 M-1.4,-15 L-2.2,-12.4 L-.7,-12.9' fill='none' stroke='#7a1e2c' stroke-width='.95' stroke-linecap='round' stroke-linejoin='round'/>
<path d='M0,-15.5 Q.8,-14.2 .58,-12.9 L-.58,-12.9 Q-.8,-14.2 0,-15.5 Z' fill='${SKIN}' stroke='#a8704a' stroke-width='.12'/></g>`;
const coupleNamaste = (x, y, s) => brideNamaste(x - 6, y, s) + groomNamaste(x + 6, y, s);
const CARD_ART = {
  /* Ganesh Pujan: a mango-leaf and marigold toran, Shubh and Labh, a rangoli with diyas */
  ganesh: FRAME + `<g class='ca-t'><path d='M5,7.2 H85' stroke='${GOLD}' stroke-width='.8'/>
${Array.from({
    length: 13
  }, (_, k) => {
    const x = 9 + k * 6;
    if (k % 2 === 0) return leaf(x, 7.6, 0, 9.5);
    const n = k === 5 || k === 7 ? 5 : k === 3 || k === 9 ? 4 : 3;
    return `<path d='M${x},7.6 V${8 + n * 3.1}' stroke='#8a5a2b' stroke-width='.3'/>` + Array.from({
      length: n
    }, (_, j) => bloom(x, 10 + j * 3.1, 1.55, j % 2 ? "#f2b705" : "#e8771c", j % 2 ? "#f8d05a" : "#f6a723")).join("");
  }).join("")}
<text x='17' y='33' text-anchor='middle' font-size='6' fill='#b3202e'>शुभ</text><text x='73' y='33' text-anchor='middle' font-size='6' fill='#b3202e'>लाभ</text></g>
<g class='ca-b'>${petalRing(45, 136, 16, 13.5, 2.6, 4.6, "#e86a8a")}${petalRing(45, 136, 12, 9, 2.2, 3.8, "#f08a24", 15)}${petalRing(45, 136, 8, 5, 1.6, 2.8, "#f6c341")}
<circle cx='45' cy='136' r='2.6' fill='#b3202e'/>${Array.from({
    length: 16
  }, (_, k) => {
    const a = k / 16 * Math.PI * 2;
    return `<circle cx='${(45 + Math.cos(a) * 19.5).toFixed(1)}' cy='${(136 + Math.sin(a) * 19.5).toFixed(1)}' r='.7' fill='${GOLD}'/>`;
  }).join("")}
${diya(15, 146)}${diya(75, 146)}${bloom(24, 151, 2.2)}${bloom(66, 151, 2.2)}${leaf(20.5, 151, -110, 4)}${leaf(69.5, 151, 110, 4)}</g>`,
  /* Maayra: a Marwari jharokha, leheriya pillars, a pair of peacocks, and the mama's thaal with a safa and chunari, camels at the sill */
  maayra: `<g class='ca-t'><path d='M5,5 H85 V46 H80 A7,7 0 0 0 74,34 A9,9 0 0 0 64,24.5 A9,9 0 0 0 53,17.6 Q48,16 45,11 Q42,16 37,17.6 A9,9 0 0 0 26,24.5 A9,9 0 0 0 16,34 A7,7 0 0 0 10,46 H5 Z' fill='#a5122a'/>
${[5, 80].map(x0 => `<rect x='${x0}' y='46' width='5' height='109' fill='#f2b705'/>` + Array.from({
    length: 20
  }, (_, k) => {
    const y = 50 + k * 5.15;
    return `<path d='M${x0},${y.toFixed(2)} L${x0 + 5},${(y - 3).toFixed(2)} V${(y - 0.6).toFixed(2)} L${x0},${(y + 2.4).toFixed(2)} Z' fill='${["#c2185b", "#2e8b57", "#e8771c", "#1a9aa0"][k % 4]}'/>`;
  }).join("")).join("")}
<path d='M10,155 V46 A7,7 0 0 1 16,34 A9,9 0 0 1 26,24.5 A9,9 0 0 1 37,17.6 Q42,16 45,11 Q48,16 53,17.6 A9,9 0 0 1 64,24.5 A9,9 0 0 1 74,34 A7,7 0 0 1 80,46 V155' fill='none' stroke='${GOLD}' stroke-width='.9'/>
<path d='M5,46 H10 M80,46 H85' stroke='${GOLD}' stroke-width='.7'/>
${[[9, 10], [81, 10], [9, 19], [81, 19], [8, 29], [82, 29], [7.5, 40], [82.5, 40], [36, 10], [54, 10]].map(([x, y]) => `<g fill='#fff3dc'><circle cx='${x}' cy='${y}' r='.55'/><circle cx='${x - 1.3}' cy='${y}' r='.4'/><circle cx='${x + 1.3}' cy='${y}' r='.4'/><circle cx='${x}' cy='${y - 1.3}' r='.4'/><circle cx='${x}' cy='${y + 1.3}' r='.4'/></g>`).join("")}
${peacock(25, 13, 0.82, 1)}${peacock(65, 13, 0.82, -1)}
<path d='M45,11 V16' stroke='${GOLD}' stroke-width='.5'/>${bloom(45, 17.4, 1.6, "#f2b705", "#f8d05a")}<path d='M44.2,19 l-.6,5 M45,19 v5.6 M45.8,19 l.6,5' stroke='#c2185b' stroke-width='.5'/></g>
<g class='ca-b'><ellipse cx='45' cy='135.4' rx='15.5' ry='3.2' fill='#e3b94b' stroke='#8a6420' stroke-width='.4'/><ellipse cx='45' cy='134.8' rx='12.6' ry='2.2' fill='none' stroke='#fff3c4' stroke-width='.35'/>
<rect x='33' y='127.4' width='24' height='6.4' rx='.8' fill='#b3202e'/>${Array.from({
    length: 18
  }, (_, k) => `<circle cx='${(34.6 + (k % 9) * 2.6 + (k > 8 ? 1.3 : 0)).toFixed(1)}' cy='${k > 8 ? 131.8 : 129.4}' r='.38' fill='#fff3dc'/>`).join("")}
<path d='M33,133.8 H57' stroke='#f2c14e' stroke-width='.6'/>
<rect x='35.5' y='123.4' width='19' height='4.4' rx='.7' fill='#f2b705'/>${Array.from({
    length: 7
  }, (_, k) => `<circle cx='${(37.4 + k * 2.55).toFixed(1)}' cy='125.6' r='.4' fill='#b3202e'/>`).join("")}
<path d='M37,123.6 Q45,126.6 53,123.6 L52.4,119.4 Q45,121.8 37.6,119.4 Z' fill='#c2185b' stroke='#f2c14e' stroke-width='.35'/>
<path d='M37.6,119.4 Q36.6,110.4 45,109.4 Q53.4,110.4 52.4,119.4 Q45,121.8 37.6,119.4 Z' fill='#e8771c'/>
<path d='M38,117.2 Q45,113.2 52,117.2' fill='none' stroke='#c2185b' stroke-width='1.1'/><path d='M38.6,114.4 Q45,110.6 51.6,114.4' fill='none' stroke='#2e8b57' stroke-width='1'/><path d='M40.4,111.8 Q45,109.6 49.8,111.8' fill='none' stroke='#f2b705' stroke-width='.9'/>
<path d='M52.2,115.6 Q57.6,113.4 59,108.4 Q55.6,111.2 51.6,112.6 Z' fill='#c2185b'/><path d='M52.4,114.6 Q56,112.8 57.6,110' fill='none' stroke='#f2b705' stroke-width='.4'/>
<path d='M45.2,113 Q43.6,107.6 46.6,104.6 Q46.2,109 46.4,113 Z' fill='#fff3dc' stroke='${GOLD}' stroke-width='.25'/><circle cx='45.4' cy='113.6' r='1' fill='#f2c14e' stroke='#8a6420' stroke-width='.25'/><circle cx='45.4' cy='113.6' r='.42' fill='#1a9aa0'/>
<path d='M11,150.2 H79' stroke='${GOLD}' stroke-width='.55'/>${camel(19, 150, 1, 1)}${camel(71, 150, 1, -1)}
${Array.from({
    length: 11
  }, (_, k) => `<path d='M${(13 + k * 6.4).toFixed(1)},151.6 l1.2,2 l1.2,-2 Z' fill='${["#c2185b", "#f2b705", "#1a9aa0"][k % 3]}'/>`).join("")}</g>`,
  /* Raas Leela: the moon and the feathers stay; a faded ring of Krishna, Radha and the gopis dancing under it */
  raas: `<g class='ca-t'><circle cx='73' cy='21' r='13' fill='#f6e7b0' opacity='.35'/><circle cx='73' cy='21' r='8.4' fill='#f8e6a6' stroke='#e3c46b' stroke-width='.4'/>
<circle cx='70' cy='19' r='1.6' fill='#efd68a'/><circle cx='76' cy='24' r='1.1' fill='#efd68a'/>
${[[56, 11, 1.4], [84, 38, 1.1], [60, 33, 0.9], [85, 9, 0.9]].map(([x, y, s]) => sparkle(x, y, s)).join("")}</g>
<g class='ca-b'><g opacity='.34'><ellipse cx='38' cy='142' rx='29' ry='7.5' fill='none' stroke='${GOLD}' stroke-width='.5' stroke-dasharray='1 1.2'/>
${gopi(13, 137, 0.9, "#7b2d8e", 1)}${gopi(24, 131.5, 0.8, "#1a9aa0", 1)}${gopi(53, 131.5, 0.8, "#e8771c", -1)}${gopi(63, 137, 0.9, "#c2185b", -1)}
${krishna(34, 141, 1.3)}${gopi(45, 141, 1.25, "#b3202e", -1, "#b3202e", "down")}
${gopi(17, 151.5, 1.05, "#d9536d", 1)}${gopi(58.5, 151.5, 1.05, "#2e8b57", -1)}</g>
${[[8, 112, 0.8], [30, 104, 0.6], [50, 108, 0.7]].map(([x, y, s]) => `<g class='tw'>${sparkle(x, y, s, "#e3c46b")}</g>`).join("")}</g>`,
  /* Reception: fairy lights and a chandelier above; below, the couple on a flower-arched stage with hands folded (v13, replaces the fireworks) */
  reception: FRAME + `<g class='ca-t'>${[[[5, 7], [25, 24], [45, 9]], [[45, 9], [65, 24], [85, 7]], [[5, 15], [45, 38], [85, 15]]].map(([a, c, b], s) => `<path d='${swag(a, c, b)}' fill='none' stroke='${GOLD}' stroke-width='.3'/>` + Array.from({
    length: s === 2 ? 13 : 7
  }, (_, k, arr) => {
    const [x, y] = qpt(a, c, b, (k + 0.5) / (s === 2 ? 13 : 7));
    return `<g class='tw' style='animation-delay:${((k * 0.37 + s * 0.5) % 2.4).toFixed(2)}s'><circle cx='${x.toFixed(1)}' cy='${(y + 1.2).toFixed(1)}' r='2' fill='#ffd36b' opacity='.28'/><circle cx='${x.toFixed(1)}' cy='${(y + 1.2).toFixed(1)}' r='.9' fill='#ffe9a8'/></g>`;
  }).join("")).join("")}
<path d='M45,5 V14' stroke='${GOLD}' stroke-width='.5'/><path d='M40,14 H50 L48,16.4 H42 Z' fill='${GOLD}'/>
<path d='M36,19 Q45,25 54,19' fill='none' stroke='${GOLD}' stroke-width='.8'/><path d='M45,16.4 V24' stroke='${GOLD}' stroke-width='.8'/>
${[36, 40.5, 45, 49.5, 54].map((x, k) => `<path d='M${x},${19 + (k === 2 ? 5 : k % 2 ? 3 : 0)} l-.9,2 l.9,2.6 l.9,-2.6 Z' fill='#e9f2f5' stroke='#a9c3cc' stroke-width='.25'/>`).join("")}
${flame(36, 18.6, 0.36)}${flame(54, 18.6, 0.36)}${flame(45, 15.6, 0.36)}</g>
<g class='ca-b'><defs><radialGradient id='rcpGlow' cx='50%' cy='60%' r='50%'><stop offset='0' stop-color='#fff1c2' stop-opacity='.55'/><stop offset='.6' stop-color='#f3c96b' stop-opacity='.16'/><stop offset='1' stop-color='#f3c96b' stop-opacity='0'/></radialGradient></defs>
<ellipse cx='45' cy='130' rx='28' ry='25' fill='url(#rcpGlow)'/>
<path d='M24,147 V125 A21,21 0 0 1 66,125 V147' fill='none' stroke='#8e1b3a' stroke-width='3.2'/>
<path d='M24,147 V125 A21,21 0 0 1 66,125 V147' fill='none' stroke='${GOLD}' stroke-width='.5'/>
${Array.from({ length: 21 }, (_, k) => { const a = Math.PI * (1 - k / 20), x = 45 + Math.cos(a) * 21, y = 125 - Math.sin(a) * 21; return bloom(+x.toFixed(1), +y.toFixed(1), k % 2 ? 1.2 : 1.5, k % 3 === 1 ? "#d9536d" : "#e8771c", k % 3 === 1 ? "#f3a3b5" : "#f6a723"); }).join("")}
${[126, 131, 136, 141].map(y => bloom(24, y, 1.4, "#e8771c", "#f6a723") + bloom(66, y, 1.4, "#e8771c", "#f6a723")).join("")}
${[33, 39, 45, 51, 57].map((x, k) => `<path d='M${x},${(104.6 + Math.abs(k - 2) * 1.4).toFixed(1)} V${(110 + Math.abs(k - 2) * 2).toFixed(1)}' stroke='${GOLD}' stroke-width='.25' opacity='.8'/><g class='tw' style='animation-delay:${(k * .45).toFixed(2)}s'><circle cx='${x}' cy='${(110.8 + Math.abs(k - 2) * 2).toFixed(1)}' r='1.6' fill='#ffd36b' opacity='.3'/><circle cx='${x}' cy='${(110.8 + Math.abs(k - 2) * 2).toFixed(1)}' r='.75' fill='#ffe9a8'/></g>`).join("")}
${coupleNamaste(45, 146.4, 1.58)}
<path d='M13,146.2 H77 L81,149.6 H9 Z' fill='#8e1b3a'/><path d='M13,146.2 H77' stroke='#f2c14e' stroke-width='.5'/>
<rect x='9' y='149.6' width='72' height='5.6' fill='#6e1424'/><path d='M9,149.6 H81' stroke='${GOLD}' stroke-width='.6'/>
${Array.from({ length: 12 }, (_, k) => `<path d='M${(9 + k * 6).toFixed(1)},149.9 q3,3.2 6,0' fill='none' stroke='#f2c14e' stroke-width='.45'/><circle cx='${(12 + k * 6).toFixed(1)}' cy='152.9' r='.45' fill='#f2c14e'/>`).join("")}
${[[17, 147.6], [24, 148.2], [31.5, 147.4], [58, 147.6], [65.5, 148.3], [73, 147.5]].map(([x, y], k) => `<ellipse cx='${x}' cy='${y}' rx='.9' ry='.45' fill='${k % 2 ? "#f3a3b5" : "#e8771c"}'/>`).join("")}
${[[14.5, 146], [75.5, 146]].map(([x, y]) => `<path d='M${x - 2.4},${y} L${x - 1.6},${y - 6} H${x + 1.6} L${x + 2.4},${y} Z' fill='${GOLD}'/><path d='M${x - 2},${y - 6} Q${x},${y - 7.4} ${x + 2},${y - 6}' fill='#a8812f'/>` + bloom(x - 1.6, y - 8.2, 1.5, "#d9536d", "#f3a3b5") + bloom(x + 1.6, y - 8.4, 1.5, "#e8771c", "#f6a723") + bloom(x, y - 10.4, 1.7, "#fff3dc", "#f8e6c0") + `<path d='M${x - 3},${y - 9} q-1.4,-1 -1.2,-2.8 M${x + 3},${y - 9} q1.4,-1 1.2,-2.8' fill='none' stroke='#5f8a33' stroke-width='.6'/>`).join("")}
${[[10, 104, .9], [80, 106, .8], [24, 104, .7], [66, 104, .7], [8, 128, .6], [82, 126, .6]].map(([x, y, s], k) => `<g class='tw' style='animation-delay:${(k * 0.4).toFixed(1)}s'>${sparkle(x, y, s, "#f1df9a")}</g>`).join("")}</g>`,
  /* Baraat: no bunting now; confetti overhead, and the dholi, the dancing guests and the decorated #VinamraKiBaraat car below */
  baraat: FRAME + `<g class='ca-t'>${confetti([[14, 12, 20], [24, 20, -30], [33, 9, 60], [41, 17, 10], [52, 11, -40], [61, 19, 35], [70, 10, -15], [78, 18, 50], [19, 28, -55], [47, 26, 25], [66, 29, -20], [10, 21, 70], [83, 27, 15], [29, 33, 40], [57, 34, -60]], ["#c2185b", "#f2b705", "#1a9aa0", "#e86a1c", "#7b2d8e"])}
<g fill='${GOLD}'><ellipse cx='16' cy='40' rx='1.3' ry='.95' transform='rotate(-20 16 40)'/><path d='M17.1,39.7 V34.6 q1.6,1 2.2,2.8' fill='none' stroke='${GOLD}' stroke-width='.45'/><ellipse cx='72' cy='38' rx='1.3' ry='.95' transform='rotate(-20 72 38)'/><ellipse cx='75.3' cy='37' rx='1.3' ry='.95' transform='rotate(-20 75.3 37)'/><path d='M73.1,37.7 V32.6 H76.4 V36.7' fill='none' stroke='${GOLD}' stroke-width='.45'/></g></g>
<g class='ca-b'><path d='M7,150.4 H83' stroke='${GOLD}' stroke-width='.5'/>
${dholi(12.5, 150, 1.05)}${dancer(23, 150, 0.95, "#f2b705", "#c2185b", 1)}${gopi(32.5, 150, 0.9, "#c2185b", 1, SKIN)}
<rect x='36.6' y='116.4' width='34.4' height='6.8' rx='1' fill='#b3202e' stroke='#f2c14e' stroke-width='.45'/><text x='53.8' y='121.3' text-anchor='middle' font-size='3.6' fill='#fff3dc' style='font-family:var(--f-text);font-weight:700;letter-spacing:.01em'>#VinamraKiBaraat</text>
<path d='M45,123.2 V124.4 M62.6,123.2 V124.4' stroke='${GOLD}' stroke-width='.6'/>
<rect x='41' y='124.2' width='25.6' height='1.7' rx='.5' fill='#8e1b3a' stroke='${GOLD}' stroke-width='.3'/><path d='M42.2,125.9 V134 M65.2,125.9 V134' stroke='${GOLD}' stroke-width='.55'/>
${Array.from({
    length: 10
  }, (_, k) => {
    const [x, y] = qpt([42.2, 126], [53.7, 131.6], [65.2, 126], (k + 0.5) / 10);
    return bloom(x.toFixed(1), y.toFixed(1), 0.95, k % 2 ? "#f2b705" : "#e8771c", "#f8d05a");
  }).join("")}
<path d='M40.5,144 Q38.8,139 41.4,134.8 Q42.4,134 44,134 H66 L67.2,131 H68.2 L68.2,134 H79 Q83.2,134.6 83.6,138.2 V144 Z' fill='#8e1b3a'/>
<path d='M66.6,134 L67.8,127.2 H68.8 L68,134 Z' fill='#cfe3e8' stroke='${GOLD}' stroke-width='.25'/>
<path d='M41,137.4 H82.6' stroke='#f2c14e' stroke-width='.5'/><path d='M41,141.4 H82.6' stroke='#f2c14e' stroke-width='.35' stroke-dasharray='.8 .6'/>
<rect x='82.8' y='136' width='1.4' height='6' rx='.4' fill='${GOLD}'/><circle cx='83' cy='135.4' r='1.15' fill='#ffe9a8' stroke='${GOLD}' stroke-width='.35'/>
${bloom(73, 133.2, 1.5, "#e8771c", "#f6a723")}${bloom(77.4, 133.6, 1.2, "#c2185b", "#e86a8a")}${leaf(70.8, 133.4, -100, 3)}${bloom(44.6, 136, 1.1, "#f2b705", "#f8d05a")}
${[49, 75].map(x => `<path d='M${x - 6.4},144.4 A6.4,6.4 0 0 1 ${x + 6.4},144.4' fill='#6e1430' stroke='#f2c14e' stroke-width='.45'/><circle cx='${x}' cy='145.8' r='4.2' fill='#2b1a10'/><circle cx='${x}' cy='145.8' r='2.6' fill='#f3e3c0'/>${[0, 45, 90, 135].map(a => `<path d='M${x},143.3 V148.3' stroke='${GOLD}' stroke-width='.35' transform='rotate(${a} ${x} 145.8)'/>`).join("")}<circle cx='${x}' cy='145.8' r='.8' fill='${GOLD}'/>`).join("")}
<path d='M44.8,144 H69.8' stroke='#5a0f22' stroke-width='.6'/></g>`,
  /* Varmaala & Phere: no drawn art; the card shows the painted mandap image (img/f4-mandap.webp, their upload Dec 9) */
  phere: ""
};
function labelBox(f) {
  // Measured in the label fonts (Cinzel name, Lora italic date); the estimates are only a fallback.
  const sub = `${f.short} · ${f.t}`;
  const hs = `${tx(f.short)} · ${tx(f.t)}`;
  const w = LANG === "hi" ? Math.round(Math.max(textW(tx(f.name), 9 * f.name.length), textW(hs, 7 * hs.length))) + 28 : Math.round(Math.max(textW(f.name, f.name.length * 10.5, "700 13px Cinzel, serif"), textW(sub, sub.length * 7.4, "italic 700 13px Lora, serif"))) + 24;
  const x = f.side > 0 ? f.pin.x - 22 : f.pin.x + 22 - w;
  return { x, y: f.pin.y + 10, w, h: 46 };
}

/* Flowers for the Maayra shower: marigold heads and mogra (jasmine), drawn once as SVG. */
const svgUrl = (body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>${body}</svg>`)}")`;
const ring = (n, cy, rx, ry, fill, turn) => Array.from({ length: n }, (_, k) =>
  `<ellipse cx='20' cy='${cy}' rx='${rx}' ry='${ry}' fill='${fill}' transform='rotate(${(k * 360) / n + turn} 20 20)'/>`).join("");
const FLOWERS = {
  marigold: svgUrl(ring(14, 8, 4.4, 7.2, "#d9700f", 0) + ring(12, 11, 3.8, 5.8, "#ee8f18", 13) + ring(10, 14, 3, 4.4, "#f6ac25", 6) + "<circle cx='20' cy='20' r='3.4' fill='#f8c445'/>"),
  hibiscus: svgUrl(ring(5, 9.5, 7.4, 9.6, "#d8253f", 0) + ring(5, 13, 3.4, 5, "#a90f2a", 36) + "<path d='M20,20 L28,9' stroke='#f6c341' stroke-width='1.3'/><circle cx='28' cy='9' r='1.8' fill='#f8c445'/>"),
  mogra: svgUrl(ring(5, 10.5, 4.8, 8, "#fffdf6", 0).replace(/\/>/g, " stroke='#e6dcc2' stroke-width='.7'/>") + "<circle cx='20' cy='20' r='2.6' fill='#f1df9a'/>"),
};

/* What each stop showers: hibiscus and marigold for Ganesh, marigold and mogra for Maayra, gold confetti for the Baraat,
   roses and haldi akshat for the Phere; otherwise the invite's rose and lotus petals. */
const SHOWER = { ganesh: ["hibiscus", "marigold", "hibiscus"], maayra: ["marigold", "marigold", "marigold", "mogra", "mogra"], baraat: ["confetti", "confetti", "rose"], phere: ["rose", "rice", "rose", "rice"] };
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
    const mix = SHOWER[kind] || ["lotus", "rose", "rose"], type = mix[p % mix.length];
    const el = document.createElement("i");
    el.className = "petal " + type;
    const s = 0.75 + Math.random() * 0.6;
    const [pw, ph] = { lotus: [11, 22], rose: [14, 13], marigold: [24, 24], mogra: [17, 17], hibiscus: [26, 26], confetti: [6, 12], rice: [4, 8] }[type];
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

/* What the couple wear at each stop (placeholder art until the real couple art arrives).
   Ganesh Pujan: haldi yellow kurta, yellow saree with the dupatta on the shoulder and gajra in the bun.
   Maayra: Rajasthani poshak in bandhani with the odhni over the head; groom in an achkan with a leheriya safa.
   Raas Leela: kediyu with a mirror-work yoke and a dandiya; chaniya choli with mirror work.
   Reception: navy bandhgala with a safa; wine lehenga, open hair, statement necklace.
   Baraat: ivory sherwani, safa with kalgi and a sehra of pearls; the groom rides alone (groomOnly).
   Varmaala & Phere: ivory sherwani with a red safa and red stole; red bridal lehenga with a gold-edged veil, nath and varmala. */
const LOOKS = [{
  img: null,
  groom: { top: "#f6c636", kind: "kurta", trim: "#d9531e", head: "hair", tilak: true },
  bride: { dress: "#f6c636", border: "#e0561f", drape: "shoulder", dupatta: "#ee7a2b", edge: "#c8a04a", hair: "bun", gajra: true, jewel: "light" }
}, {
  img: null,
  groomOnly: true, // Maayra is on the groom's side only, so the bride steps out from Ganesh Pujan to Maayra (Dec 4)
  groom: { top: "#1f4e8c", kind: "kurta", trim: "#c9a24a", head: "hair" }, // Dec 11: matches the Maayra card image, a royal blue kurta and no turban
  bride: { dress: "#b3202e", border: "#e3a531", pattern: "bandhani", drape: "veil", dupatta: "#e3a531", edge: "#b3202e", veilDots: "#b3202e", hair: "bun", jewel: "borla" }
}, {
  img: null,
  // Dec 11: matches the Raas Leela card image, a powder blue bandhgala and a blush lehenga with mint
  groom: { top: "#a9c7d4", kind: "bandhgala", trim: "#e9eef0", head: "hair", pocket: "#f6f2ea" },
  bride: { dress: "#f0c6bf", border: "#c98b78", pattern: "zari", drape: "shoulder", dupatta: "#d6e9e2", sheer: true, edge: "#c98b78", hair: "bun", jewel: "light" }
}, {
  img: null,
  // Dec 11: matches the Reception card image, a black tuxedo and a deep magenta lehenga
  groom: { top: "#18181c", kind: "tux", trim: "#f4f1ea", head: "hair" },
  bride: { dress: "#8e1748", border: "#c9a24a", pattern: "zari", drape: "shoulder", dupatta: "#a51f57", sheer: true, edge: "#c9a24a", hair: "open", jewel: "statement" }
}, {
  img: null,
  groomOnly: true,
  groom: { top: "#efdfb8", kind: "sherwani", trim: "#c9a24a", head: "sehra", safa: "#d4502a", stripes: "#f2b705", kalgi: true, pearls: true },
  bride: { dress: "#d64f86", border: "#c9a24a", pattern: "zari", drape: "veil", dupatta: "#f39cbc", sheer: true, edge: "#c9a24a", hair: "bun", jewel: "light" } // built but not drawn
}, {
  img: null,
  mala: true,
  groom: { top: "#f4ecd8", kind: "sherwani", trim: "#c8a04a", head: "safa", safa: "#a5122a", stripes: "#c8a04a", kalgi: true, stole: "#a5122a", pearls: true },
  bride: { dress: "#a5122a", border: "#c8a04a", pattern: "zari", drape: "veil", dupatta: "#b3172f", edge: "#d9b04f", heavy: true, hair: "bun", jewel: "bridal" }
}];

/* ---------- Couple (placeholder) ---------- */
const h = React.createElement;
const P = (d, fill, extra) => h("path", Object.assign({ d, fill }, extra));
const C = (cx, cy, r, fill, extra) => h("circle", Object.assign({ cx, cy, r, fill }, extra));
function garland(x0, x1, y0, sag, n, colors, r) {
  const out = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    out.push(C(x0 + (x1 - x0) * t, y0 + Math.sin(Math.PI * t) * sag, r, colors[k % colors.length], { key: "g" + k }));
  }
  return out;
}
/* dots kept inside the torso: rows of the small spots of bandhani, mirror work or zari buti */
function spots(kind, fill) {
  const pts = kind === "mirror" ? [[-5, -50], [0, -47], [5, -50], [-3, -42], [3, -42]] : kind === "zari" ? [[-5.5, -51], [0, -48.5], [5.5, -51], [-3, -43], [3, -43]] : [[-6, -53], [-2, -51], [2, -51], [6, -53], [-5, -46], [-1, -44], [3, -45], [6.5, -47], [-6.5, -41], [-2, -40], [2, -40.5], [5.5, -41]];
  return pts.map(([x, y], k) => kind === "mirror" ? C(x, y, 1.05, "#eef2f2", { key: k, stroke: fill, strokeWidth: 0.5 }) : C(x, y, kind === "zari" ? 0.75 : 0.55, fill, { key: k }));
}
function Couple({ look, armRef }) {
  const L = LOOKS[look];
  if (L.img) return h("image", { href: L.img, x: -46, y: -108, width: 76, height: 76 });
  const g = L.groom, b = L.bride;
  const skin = "#c08a64", shade = "rgba(43,26,26,.14)", hair = "#24160f", gold = "#c8a04a", ink = "#3b2a20";
  /* ---- bride ---- */
  const bride = [];
  if (b.hair === "open") bride.push(P("M-7.2,-67 Q-9.6,-53 -8.6,-41 L-5.2,-41 Q-6.4,-53 -5.8,-62 Z M7.2,-67 Q9.6,-53 8.6,-41 L5.2,-41 Q6.4,-53 5.8,-62 Z", hair, { key: "bh" }));
  else if (b.drape !== "veil") {
    bride.push(h("ellipse", { key: "bun", cx: -6.5, cy: -64, rx: 4.6, ry: 4.2, fill: hair }));
    if (b.gajra) [[-10.4, -64], [-9.6, -61], [-7.4, -59.6], [-9.8, -67], [-7.8, -68.6]].forEach(([x, y], k) => bride.push(C(x, y, 1.05, "#fffaf0", { key: "gj" + k, stroke: "#e8dcc0", strokeWidth: 0.3 })));
  }
  bride.push(P("M-9.5,-37 L-9.5,-49 Q-9.5,-58 0,-58.5 Q9.5,-58 9.5,-49 L9.5,-37 Z", b.dress, { key: "dr" }));
  if (b.pattern) bride.push(h("g", { key: "pt" }, spots(b.pattern, b.pattern === "bandhani" ? "#fff3d6" : b.pattern === "mirror" ? b.border : b.border)));
  bride.push(P("M-5.4,-58.2 Q0,-51.6 5.4,-58.2", "none", { key: "nk", stroke: b.border, strokeWidth: 1.3 }));
  bride.push(P("M-9.5,-39.6 L9.5,-39.6", "none", { key: "wb", stroke: b.border, strokeWidth: 1.6 }));
  bride.push(P("M0,-58.5 Q9.5,-58 9.5,-49 L9.5,-37 L3,-37 Z", shade, { key: "sh" }));
  bride.push(h("rect", { key: "neck", x: -2, y: -62, width: 4, height: 5, fill: skin }));
  bride.push(h("ellipse", { key: "face", cx: 0, cy: -67, rx: 6.4, ry: 7.2, fill: skin }));
  bride.push(P("M-6.6,-66 Q-7.2,-74.6 0,-75 Q7.2,-74.6 6.6,-66 Q5.4,-71.4 0,-71.8 Q-5.4,-71.4 -6.6,-66 Z", hair, { key: "hr" }));
  bride.push(C(-2.4, -66.4, 0.75, ink, { key: "e1" }), C(2.4, -66.4, 0.75, ink, { key: "e2" }));
  bride.push(P("M-1.6,-62.9 Q0,-61.9 1.6,-62.9", "none", { key: "m", stroke: "#9b3b3b", strokeWidth: 0.8, strokeLinecap: "round" }));
  bride.push(C(0, -69.2, 0.65, "#b3202e", { key: "bindi" }));
  /* jewellery */
  const big = b.jewel === "bridal" || b.jewel === "statement";
  if (b.jewel === "borla") bride.push(C(0, -72.6, 1.6, gold, { key: "borla", stroke: "#8a6a2a", strokeWidth: 0.35 }));
  else bride.push(P("M0,-75 L0,-71.4", "none", { key: "tk", stroke: gold, strokeWidth: 0.7 }), C(0, -71, b.jewel === "bridal" ? 1.5 : 1.1, gold, { key: "tkc" }));
  bride.push(C(-6.3, -63.4, big ? 1.5 : 1.15, gold, { key: "ea1" }), C(6.3, -63.4, big ? 1.5 : 1.15, gold, { key: "ea2" }));
  if (b.jewel === "light" || b.jewel === "borla") bride.push(P("M-4.2,-57.6 Q0,-52.4 4.2,-57.6", "none", { key: "nl", stroke: gold, strokeWidth: 1.1, strokeLinecap: "round" }));
  else {
    bride.push(P("M-4.6,-57.8 Q0,-53.6 4.6,-57.8", "none", { key: "ch", stroke: gold, strokeWidth: 2, strokeLinecap: "round" }));
    bride.push(P("M-5.6,-57.4 Q0,-47.6 5.6,-57.4", "none", { key: "hr2", stroke: gold, strokeWidth: 1, strokeLinecap: "round" }));
    [-2.6, 0, 2.6].forEach((x, k) => bride.push(C(x, -55.2 + (x ? 0.5 : 0), 0.7, b.jewel === "bridal" ? "#b3202e" : "#2e7d5b", { key: "dr" + k })));
  }
  if (b.jewel === "bridal") bride.push(C(2.7, -64.2, 1.45, "none", { key: "nath", stroke: gold, strokeWidth: 0.55 }), P("M4,-64.6 Q5.6,-65.4 6.2,-66.6", "none", { key: "nch", stroke: gold, strokeWidth: 0.35 }));
  /* dupatta / odhni */
  const op = b.sheer ? 0.72 : 0.94;
  if (b.drape === "veil") {
    bride.push(P("M-8.4,-66 Q-9.6,-79 0,-79.4 Q9.6,-79 8.4,-66 Q10.2,-55 11.4,-44 Q11.8,-40 10.6,-37 L7.6,-37 Q8.2,-49 6.6,-61 Q5.4,-74.4 0,-74.6 Q-5.4,-74.4 -6.6,-61 Q-8.2,-49 -7.6,-37 L-10.6,-37 Q-11.8,-40 -11.4,-44 Q-10.2,-55 -8.4,-66 Z", b.dupatta, { key: "veil", opacity: op, stroke: b.edge, strokeWidth: b.heavy ? 1.4 : 0.6 }));
    if (b.heavy) bride.push(P("M-7.4,-66 Q-8.4,-77.6 0,-78 Q8.4,-77.6 7.4,-66", "none", { key: "ve", stroke: "#f3d98a", strokeWidth: 0.5, strokeDasharray: "0.6 1.1" }));
    if (b.veilDots) [[-9.6, -56], [-10.2, -48], [-9.8, -41], [9.6, -56], [10.2, -48], [9.8, -41], [-4, -77.6], [0, -78.4], [4, -77.6]].forEach(([x, y], k) => bride.push(C(x, y, 0.55, b.veilDots, { key: "vd" + k })));
  } else if (b.drape === "shoulder") {
    bride.push(P("M2.6,-58.4 Q8.4,-58.2 9.8,-54 L-3.6,-37 L-9.6,-37 Z", b.dupatta, { key: "dup", opacity: op, stroke: b.edge, strokeWidth: 0.6 }));
    bride.push(P("M8.2,-57 Q11.6,-50 11,-37 L8.4,-37 Q9.4,-48 7,-55 Z", b.dupatta, { key: "fall", opacity: op }));
    if (b.pattern === "mirror") [[3, -50], [-1.6, -44.6]].forEach(([x, y], k) => bride.push(C(x, y, 0.9, "#eef2f2", { key: "dm" + k, stroke: b.edge, strokeWidth: 0.4 })));
  }
  if (L.mala) bride.push(h("g", { key: "mala" }, garland(-6.2, 6.2, -57.6, 11, 10, ["#d9536d", "#fff3ea", "#e8a33b"], 1.15)));

  /* ---- groom ---- */
  const groom = [];
  const turban = g.head === "safa" || g.head === "sehra";
  if (turban) groom.push(P("M-8,-73 Q-12,-66 -11,-58 L-8,-60 Z", g.safa, { key: "tail" }));
  groom.push(P("M-10.5,-37 L-10.5,-51 Q-10.5,-61.5 0,-61.5 Q10.5,-61.5 10.5,-51 L10.5,-37 Z", g.top, { key: "top" }));
  if (g.kind === "kediyu") {
    groom.push(P("M-10.5,-53.5 Q0,-49.5 10.5,-53.5 L10.5,-48.4 Q0,-44.4 -10.5,-48.4 Z", g.yoke, { key: "yoke" }));
    groom.push(P("M-10,-51 L-7.5,-49 L-5,-50.6 L-2.5,-48.4 L0,-49.6 L2.5,-48.4 L5,-50.6 L7.5,-49 L10,-51", "none", { key: "zz", stroke: g.trim, strokeWidth: 0.8 }));
    [-6.5, -2.2, 2.2, 6.5].forEach((x, k) => groom.push(C(x, -46.2 + Math.abs(x) * 0.2, 0.85, "#eef2f2", { key: "mi" + k, stroke: g.trim, strokeWidth: 0.4 })));
  } else if (g.kind === "tux") {
    groom.push(P("M-4.2,-61.2 L0,-48 L4.2,-61.2 Z", g.trim, { key: "shirt" }), P("M-4.2,-61.2 L0,-48 L-6.6,-60.6 Z M4.2,-61.2 L0,-48 L6.6,-60.6 Z", "#2a2a30", { key: "lapel" }), C(0, -53.4, 0.5, "#2a2a30", { key: "stud" }), C(0, -50.8, 0.5, "#2a2a30", { key: "stud2" }));
  } else {
    const full = g.kind !== "kurta";
    groom.push(P(full ? "M0,-57 L0,-37" : "M0,-57.4 L0,-49", "none", { key: "pl", stroke: g.trim, strokeWidth: 0.9 }));
    (g.kind === "kurta" ? [-55, -51.4] : g.kind === "bandhgala" ? [-55, -51, -47, -43, -39] : [-54, -49, -44, -39.5]).forEach(y => groom.push(C(1.6, y, 0.85, gold, { key: "b" + y })));
    if (g.kind === "sherwani") groom.push(P("M-1.2,-57 L-1.2,-37", "none", { key: "emb", stroke: g.trim, strokeWidth: 0.8, strokeDasharray: "1 0.8" }), P("M-10.5,-39 L10.5,-39", "none", { key: "hem", stroke: g.trim, strokeWidth: 1.1 }));
  }
  if (g.pocket) groom.push(P("M-8.2,-51 L-4.4,-51 L-5.4,-53.6 L-6.4,-51.8 L-7.4,-53.8 Z", g.pocket, { key: "pk" }));
  groom.push(P("M0,-61.5 Q10.5,-61.5 10.5,-51 L10.5,-37 L3,-37 Z", shade, { key: "sh" }));
  if (g.stole) groom.push(P("M-10.4,-55 Q-8.8,-60.6 -5.2,-61 L10.5,-42.6 L10.5,-37 L6.8,-37 Z", g.stole, { key: "stole", stroke: gold, strokeWidth: 0.55 }));
  if (g.pearls) groom.push(h("g", { key: "pearls" }, garland(-4.8, 4.8, -60.2, 8.4, 9, ["#fff6e0"], 0.62)));
  groom.push(h("rect", { key: "neck", x: -2.2, y: -64.5, width: 4.4, height: 5, fill: skin }));
  if (g.kind === "tux") groom.push(P("M-3.4,-60.9 L-3.4,-58 L0,-59.45 Z M3.4,-60.9 L3.4,-58 L0,-59.45 Z", "#111114", { key: "bow" }));
  else groom.push(P("M-3.6,-61.6 L-3.2,-58.2 L3.2,-58.2 L3.6,-61.6 Z", g.kind === "bandhgala" ? g.top : g.trim, { key: "col", stroke: g.kind === "bandhgala" ? g.trim : "none", strokeWidth: 0.5 }));
  groom.push(h("ellipse", { key: "ea1", cx: -7, cy: -69.5, rx: 1.4, ry: 2, fill: skin }), h("ellipse", { key: "ea2", cx: 7, cy: -69.5, rx: 1.4, ry: 2, fill: skin }));
  groom.push(h("ellipse", { key: "face", cx: 0, cy: -70, rx: 6.8, ry: 7.6, fill: skin }));
  groom.push(P("M-6.8,-72 L-6.4,-67 L-5.6,-72 Z M6.8,-72 L6.4,-67 L5.6,-72 Z", hair, { key: "sb" }));
  groom.push(C(-2.5, -70, 0.8, ink, { key: "e1" }), C(2.5, -70, 0.8, ink, { key: "e2" }));
  groom.push(P("M-3,-66.2 Q-1.4,-67.4 0,-66.4 Q1.4,-67.4 3,-66.2 Q1.4,-65.4 0,-65.9 Q-1.4,-65.4 -3,-66.2 Z", hair, { key: "mo" }));
  if (turban) {
    groom.push(P("M-8.4,-71 Q-10.4,-82.4 -1.6,-85 Q7,-86.6 9.6,-79 Q10.6,-75 8.4,-71 Q0,-74.6 -8.4,-71 Z", g.safa, { key: "safa" }));
    if (g.stripes) groom.push(P("M-8.8,-74.2 Q0,-78.6 9.6,-74.8 M-8.4,-78.4 Q0.4,-82.8 9,-79.2 M-5.4,-82.6 Q1.6,-86 7.2,-83.4", "none", { key: "lh", stroke: g.stripes, strokeWidth: 1.05, strokeDasharray: g.head === "safa" && g.kind === "sherwani" && !g.kalgi ? "1.4 1" : "none" }));
    groom.push(P("M-8.6,-75.6 Q0,-80.4 9.4,-76.4 M-7.4,-79.6 Q1,-84 8.4,-80.6", "none", { key: "fold", stroke: "rgba(0,0,0,.2)", strokeWidth: 0.9 }));
    if (g.kalgi) groom.push(P("M1.4,-80 Q2,-87 5.6,-91", "none", { key: "kalgi", stroke: "#fff3ea", strokeWidth: 1.5, strokeLinecap: "round" }));
    groom.push(C(1.4, -79.4, 1.8, gold, { key: "br" }), C(1.4, -79.4, 0.8, "#b3202e", { key: "brc" }));
    if (g.head === "sehra") {
      groom.push(P("M-7.8,-72.4 Q0,-75.6 8,-72.6", "none", { key: "sb2", stroke: gold, strokeWidth: 1.2 }));
      [-6, -4, -2, 0, 2, 4, 6].forEach((x, k) => {
        const y0 = -73.6 + Math.abs(x) * 0.12, y1 = -61.6 + Math.abs(x) * 0.5;
        groom.push(P(`M${x},${y0} L${x},${y1}`, "none", { key: "s" + k, stroke: "#fff6e0", strokeWidth: 0.45, opacity: 0.9 }));
        for (let y = y0 + 1.6; y < y1; y += 2.4) groom.push(C(x, y, 0.55, (k + Math.round(y)) % 3 ? "#fff6e0" : "#f2b705", { key: "s" + k + "_" + y.toFixed(1) }));
        groom.push(C(x, y1, 0.8, "#e8892b", { key: "sf" + k }));
      });
    }
  } else {
    groom.push(P("M-6.9,-70.6 Q-7.6,-78.8 0,-79 Q7.6,-78.8 6.9,-70.6 Q6,-74.6 0,-75 Q-6,-74.6 -6.9,-70.6 Z", hair, { key: "hairtop" }));
    if (g.band) groom.push(P("M-6.9,-74.4 Q0,-78.2 6.9,-74.4", "none", { key: "band", stroke: g.band, strokeWidth: 1.5 }));
    if (g.tilak) groom.push(P("M0,-74 L0,-71.2", "none", { key: "tilak", stroke: "#c0392b", strokeWidth: 1, strokeLinecap: "round" }), C(0, -70.6, 0.45, "#f2b705", { key: "tdot" }));
  }
  if (L.mala) groom.push(h("g", { key: "mala" }, garland(-6.5, 6.5, -60, 12, 10, ["#d9536d", "#fff3ea", "#e8a33b"], 1.25)));
  groom.push(h("g", { key: "arm", ref: armRef }, g.dandiya && P("M10.6,-77 L13.6,-92", "none", { stroke: "#e2a23a", strokeWidth: 1.3, strokeLinecap: "round" }), g.dandiya && P("M11.4,-81 L12,-84 M12.4,-86 L13,-89", "none", { stroke: "#c2185b", strokeWidth: 1.4 }), h("rect", { x: 7.6, y: -75, width: 5.2, height: 18, rx: 2.6, fill: g.top }), h("rect", { x: 7.6, y: -73.2, width: 5.2, height: 1.6, fill: g.kind === "kediyu" ? g.yoke : gold }), h("ellipse", { cx: 10.2, cy: -76.6, rx: 2.4, ry: 2.8, fill: skin })));
  return h("g", null, !L.groomOnly && h("g", { transform: "translate(-23,1)" }, bride), h("g", { transform: "translate(4,0)" }, groom));
}


/* ---------- Venue lines with the bride and groom sides marked ---------- */
function SideTag({ side, children }) {
  const bride = side === "bride";
  return h("span", { className: `side ${side}` }, h("svg", { viewBox: "0 0 20 20", "aria-hidden": "true" }, bride ? [
    P("M3.2,18 Q2.6,4.4 10,3.4 Q17.4,4.4 16.8,18 L14.4,18 Q14.8,8.8 10,8.2 Q5.2,8.8 5.6,18 Z", "#c2185b", { key: 1 }),
    C(10, 12, 4.4, "#c08a64", { key: 2 }), C(10, 8.6, 1.1, "#c8a04a", { key: 3 }), C(10, 11.2, 0.6, "#b3202e", { key: 4 })
  ] : [
    C(10, 12.6, 4.6, "#c08a64", { key: 1 }),
    P("M4.6,11.6 Q3.4,4.4 10,3.4 Q16.6,4.4 15.4,11.6 Q10,9 4.6,11.6 Z", "#d4502a", { key: 2 }),
    P("M10.6,4.2 Q11.4,1.6 13.8,0.6", "none", { key: 3, stroke: "#c8a04a", strokeWidth: 1.4, strokeLinecap: "round" }),
    C(10.4, 5.4, 1.3, "#c8a04a", { key: 4 })
  ]), children || (bride ? "(Bride)" : "(Groom)"));
}
/* one line per place: "at X" for a single venue, one line per side, or "from X" / "to Y" for the Baraat */
function venueLines(f, compact) {
  if (!f.venues || !f.venues.length) return [h("span", { className: "vl", key: 0 }, "Venue to be shared soon")];
  return f.venues.map(v => {
    const i = v.n.lastIndexOf(" "); // the tag stays on the line with the hall's last word
    return h("span", { className: "vl", key: v.n + (v.side || "") }, compact && !v.w ? "" : (v.w || "at") + " ",
      v.side ? [v.n.slice(0, i + 1), h("span", { className: "nb", key: "nb" }, v.n.slice(i + 1), " ", h(SideTag, { side: v.side }))] : v.n);
  });
}

/* ---------- Song: loops, tries to play on load, otherwise starts on the guest's first tap ---------- */
const SONG_SRC = "audio/aaj-sajeya.mp3"; // the song file goes at this path next to the page
const song = {
  el: null,
  state: "off",
  subs: new Set(),
  set(s) {
    this.state = s;
    this.subs.forEach(fn => fn(s));
  }
};
(function initSong() {
  if (!SONG_SRC) {
    song.state = "missing";
    return;
  }
  const a = new Audio();
  a.loop = true;
  a.preload = "auto";
  a.volume = 0.7;
  song.el = a;
  a.addEventListener("play", () => song.set("on"));
  a.addEventListener("pause", () => song.state !== "missing" && song.set("off"));
  a.addEventListener("error", () => {
    song.set("missing");
    detach();
  });
  a.src = SONG_SRC;
  let done = false;
  const evs = ["pointerup", "touchend", "click", "keydown"];
  const detach = () => evs.forEach(t => document.removeEventListener(t, kick, true));
  const tryPlay = () => a.play().then(() => {
    done = true;
    detach();
  }).catch(() => {});
  function kick(e) {
    if (done || song.state === "missing") return detach();
    if (e && e.target && e.target.closest && e.target.closest(".music")) {
      done = true;
      return detach();
    }
    tryPlay();
  }
  evs.forEach(t => document.addEventListener(t, kick, true));
  tryPlay();
})();
function MusicBtn({ className }) {
  const [s, setS] = useState(song.state);
  useEffect(() => {
    song.subs.add(setS);
    return () => song.subs.delete(setS);
  }, []);
  const missing = s === "missing", on = s === "on";
  const label = missing ? "Song to be added" : on ? "Mute the song" : "Play the song";
  return h("button", {
    type: "button",
    className: `music ${className || ""}${on ? " playing" : ""}${missing ? " missing" : ""}`,
    "aria-pressed": on,
    "aria-label": label,
    title: label,
    disabled: missing,
    onClick: () => {
      if (!song.el) return;
      if (song.el.paused) song.el.play().catch(() => {});
      else song.el.pause();
    }
  }, h("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#a6824f", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
    P("M4 9v6h4l5 4V5L8 9H4z", "#a6824f"),
    on ? P("M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12", "none") : P("M17 9l5 6M22 9l-5 6", "none")));
}

/* ---------- Pre-wedding shoot (from the wedding guide): frames wait for the photos ---------- */
const PHOTOS = [null, null, null, null, null]; // put each photo's path here, e.g. "img/pre-1.jpg"
function PreWedding() {
  const rowRef = useRef(null);
  const [cur, setCur] = useState(0);
  const [open, setOpen] = useState(-1);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const onScroll = () => {
    const row = rowRef.current;
    if (!row) return;
    const mid = row.scrollLeft + row.clientWidth / 2;
    let best = 0, bd = 1e9;
    [...row.children].forEach((c, k) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    setCur(best);
  };
  useEffect(() => {
    if (open < 0) return;
    closeRef.current && closeRef.current.focus();
    const onKey = e => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const show = k => {
    lastFocus.current = document.activeElement;
    setOpen(k);
  };
  const close = () => {
    setOpen(-1);
    lastFocus.current && lastFocus.current.focus && lastFocus.current.focus();
  };
  const frame = (k, big) => PHOTOS[k] ? h("img", { src: PHOTOS[k], alt: `Pre-wedding photo ${k + 1}` }) : h(React.Fragment, null, h("b", null, "Photo ", k + 1), h("span", null, big ? "Pre-wedding photo to be added" : "to be added"));
  return h("section", { className: "panel photos-panel" },
    h("img", { className: "corner tr wide", src: "img/c6-tr.jpg", alt: "" }),
    h("p", { className: "eyebrow" }, h("b", null, "Vinamra"), " & ", h("b", null, "Shreya")),
    h("h2", { className: "name title" }, "Pre-wedding Shoot"),
    h("p", { className: "italic" }, "A few moments from before the big day"),
    h("div", { className: "prow", ref: rowRef, onScroll, "aria-label": "Pre-wedding photos, swipe sideways" },
      PHOTOS.map((_, k) => h("button", { key: k, type: "button", className: `photo${PHOTOS[k] ? "" : " ph-box"}`, onClick: () => show(k), "aria-label": PHOTOS[k] ? `Open photo ${k + 1}` : `Photo ${k + 1}, to be added` }, frame(k)))),
    h("div", { className: "ppager", "aria-hidden": "true" }, PHOTOS.map((_, k) => h("i", { key: k, className: k === cur ? "on" : "" }))),
    h("p", { className: "phint" }, "Swipe sideways \xB7 tap a photo to open it"),
    h("img", { className: "plotus", src: "img/c6-lotus.jpg", alt: "" }),
    open >= 0 && ReactDOM.createPortal(h("div", { className: "pviewer", role: "dialog", "aria-modal": "true", "aria-label": `Photo ${open + 1}`, onClick: e => e.target === e.currentTarget && close() },
      h("button", { className: "close", ref: closeRef, onClick: close, "aria-label": "Close" }, "\xD7"),
      h("div", { className: `big${PHOTOS[open] ? "" : " ph-box"}` }, frame(open, true))), document.body));
}
/* ---------- How to reach: the hand-drawn map of the last 2 km (from the map-design page "Finding Heaven Space", Dec 2 version: starts from Indore, 5 steps) ----------
   Built once into its own svg; ids are prefixed rm so they don't clash with the journey map. */
const RM_SVG = "<defs><linearGradient id=\"rmCarBody\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a33a46\"/><stop offset=\".55\" stop-color=\"#7d2230\"/><stop offset=\"1\" stop-color=\"#561520\"/></linearGradient><linearGradient id=\"rmCarBody2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3a9aa2\"/><stop offset=\".55\" stop-color=\"#1d6b73\"/><stop offset=\"1\" stop-color=\"#124a50\"/></linearGradient><linearGradient id=\"rmCarChrome\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fbf3dc\"/><stop offset=\"1\" stop-color=\"#b59a64\"/></linearGradient></defs><g data-k=\"fields\"></g><g data-k=\"sideRoads\"></g><g data-k=\"road\"></g><g data-k=\"trees\"></g><g data-k=\"scenery\"></g><g data-k=\"trail\"></g><g data-k=\"badges\"></g><g data-k=\"labels\"></g><g data-k=\"carLayer\"></g><g data-k=\"bridge\"></g><g data-k=\"bubbleLayer\"></g>";
const RM_LABEL = "Drawn map with two routes to Heaven Space Resort. In maroon, from Indore: along NH 52 past UP Bihar restaurant and the Parshuram Janmasthali board, left exit to Hari Om Kirana Bhandar, right under the highway on Hasalpur Road, then left down the side road past Chaudhary Iron Work and the Indian Oil pump to the resort. In teal, from the Manpur side: up NH 52 towards Indore, left exit onto the side road about 600 m before the resort, opposite a petrol pump, then the resort on the left, just before the Indian Oil pump.";
const RM_ROUTES = [{
  k: "ri", name: "From Indore",
  en: ["On NH&nbsp;52, pass <b>UP Bihar</b> and the green <b>Parshuram</b> board.", "<b>Exit left</b> and change lanes.", "<b>Right</b> at Hari Om Kirana, under the highway.", "<b>Left</b> onto the side road, past Iron Work and Indian Oil.", "Resort on your <b>right</b>."],
  hi: ["राष्ट्रीय राजमार्ग&nbsp;52 पर <b>यूपी बिहार</b> और <b>परशुराम</b> का हरा बोर्ड पार करें।", "<b>बाईं ओर निकलें</b> और लेन बदलें।", "हरि ओम किराना पर <b>दाएँ</b> मुड़ें और हाईवे के नीचे से निकलें।", "<b>बाएँ</b> मुड़कर साइड रोड पर चलें, आयरन वर्क और इंडियन ऑयल को पार करते हुए।", "रिसॉर्ट आपके <b>दाईं</b> ओर है।"]
}, {
  k: "rm", name: "From Manpur side",
  en: ["On NH&nbsp;52, head towards <b>Indore</b>.", "<b>Exit left</b> 600&nbsp;m before the resort, opposite a petrol pump.", "Resort on your <b>left</b>, just before Indian Oil."],
  hi: ["राष्ट्रीय राजमार्ग&nbsp;52 पर <b>इंदौर</b> की ओर चलें।", "रिसॉर्ट से 600&nbsp;मीटर पहले, पेट्रोल पंप के सामने <b>बाईं ओर निकलें</b>।", "इंडियन ऑयल से ठीक पहले, रिसॉर्ट आपके <b>बाईं</b> ओर है।"]
}];

/* ---------- Hindi / English (v13). English is the default. Hindi swaps each piece of copy in place from this list,
   so the React tree stays in English and switching back restores every line. Names are in Devanagari transliteration. ---------- */
let LANG = "en";
const HI = {"Heaven Space Resort": "हेवन स्पेस रिसॉर्ट", "Ganesh Pujan": "गणेश पूजन", "Maayra": "मायरा", "Raas Leela": "रास लीला", "Reception": "रिसेप्शन", "Baraat": "बारात", "Varmaala & Phere": "वरमाला एवं फेरे", "Mon 1 Feb": "सोम, 1 फ़रवरी", "Tue 2 Feb": "मंगल, 2 फ़रवरी", "8:00 AM": "सुबह 8 बजे", "10:00 AM": "सुबह 10 बजे", "2:00 PM": "दोपहर 2 बजे", "8:00 PM": "रात 8 बजे", "1:00 PM": "दोपहर 1 बजे", "8:00 AM onwards": "सुबह 8 बजे से", "10:00 AM onwards": "सुबह 10 बजे से", "2:00 PM onwards": "दोपहर 2 बजे से", "8:00 PM onwards": "रात 8 बजे से", "1:00 PM onwards": "दोपहर 1 बजे से", "st": "", "nd": "", "Feb 2027, Monday": "फ़रवरी 2027, सोमवार", "Feb 2027, Tuesday": "फ़रवरी 2027, मंगलवार", "at": "स्थल:", "from": "प्रस्थान:", "to": "आगमन:", "The Golden Royal": "द गोल्डन रॉयल", "The Elegant": "द एलिगेंट", "Hall": "हॉल", "The Golden Royal Hall": "द गोल्डन रॉयल हॉल", "The Elegant Hall": "द एलिगेंट हॉल", "The Heritage Lawn": "द हेरिटेज लॉन", "The Party Lawn": "द पार्टी लॉन", "The Lotus": "द लोटस", "(Bride)": "(वधू)", "(Groom)": "(वर)", "Venue to be shared soon": "स्थल जल्द बताया जाएगा", "Tap to begin the journey": "यात्रा शुरू करने के लिए टैप करें", "Vinamra": "विनम्र", "Shreya": "श्रेया", "Skip": "छोड़ें", "Wedding Invitation": "विवाह निमंत्रण", "Shri Nilesh Rathi & Smt. Krishna Rathi": "श्री नीलेश राठी एवं श्रीमती कृष्णा राठी", "request your presence at the wedding of": "सादर आमंत्रित करते हैं शुभ विवाह में", "Vinamra Rathi": "विनम्र राठी", "and": "एवं", "Shreya Ladha": "श्रेया लड्ढा", "Shri Madhav Ladha & Smt. Meena Ladha": "श्री माधव लड्ढा एवं श्रीमती मीना लड्ढा", "1st & 2nd Feb 2027, Mon & Tue": "1 एवं 2 फ़रवरी 2027, सोम एवं मंगल", "Mhow-Manpur Road, Indore": "महू-मानपुर रोड, इंदौर", "Mhow-Manpur Road,": "महू-मानपुर रोड,", "Indore": "इंदौर", "With the blessings of": "शुभ आशीर्वाद", "Lt. Shri Govind Narayan Rathi": "स्व. श्री गोविंद नारायण राठी", "Smt. Shashi Bala Rathi": "श्रीमती शशि बाला राठी", "Shri Gopal Ji Ladha": "श्री गोपाल जी लड्ढा", "Smt. Sarla Devi Ladha": "श्रीमती सरला देवी लड्ढा", "Scroll up to read more": "और पढ़ने के लिए ऊपर स्क्रॉल करें", "Ride to the celebrations": "उत्सवों की ओर चलें", "Tap to add to your calendar": "कैलेंडर में जोड़ने के लिए टैप करें", "Adds all six celebrations with their times.": "सभी छह उत्सव समय के साथ जुड़ जाएँगे।", "Next:": "आगे:", "Back": "पीछे", "Drive to the venue": "विवाह स्थल की ओर चलें", "You have arrived": "आप पहुँच गए हैं", "tap here to open": "खोलने के लिए यहाँ टैप करें", "How to reach": "कैसे पहुँचें", "Finding Heaven Space": "हेवन स्पेस तक का रास्ता", "Find the side you're coming from, then follow its little car.": "आप जिस ओर से आ रहे हैं, वह रास्ता चुनें और उसकी छोटी कार के पीछे चलें।", "Hasalpur Rd": "हसलपुर रोड", "underpass": "अंडरपास", "exit left,": "बाएँ निकलें,", "change lanes": "लेन बदलें", "Janapav Kuti": "जानापाव कुटी", "From Indore": "इंदौर से", "From Manpur side": "मानपुर की ओर से", "NH 52": "राष्ट्रीय राजमार्ग 52", "exit left": "बाएँ निकलें", "to the side road": "साइड रोड पर", "Petrol pump": "पेट्रोल पंप", "across from the exit": "निकास के सामने", "Parshuram Janmasthali": "परशुराम जन्मस्थली", "4 km": "4 कि.मी.", "not to scale": "पैमाने पर नहीं", "UP Bihar": "यूपी बिहार", "restaurant": "रेस्टोरेंट", "Hari Om Kirana": "हरि ओम किराना", "turn right here": "यहाँ दाएँ मुड़ें", "Chaudhary Iron Work": "चौधरी आयरन वर्क", "on your right": "आपके दाईं ओर", "Indian Oil pump": "इंडियन ऑयल पंप", "you've arrived": "आप पहुँच गए", "Hi we need to change": "हमें यहाँ से", "lane from here": "लेन बदलनी है", "Turn by turn": "रास्ते के निर्देश", "Scroll for more": "और देखने के लिए स्क्रॉल करें", "Counting down": "उलटी गिनती", "D": "दिन", "H": "घंटे", "M": "मिनट", "S": "सेकंड", "The wedding day is here": "शादी का दिन आ गया", "Pre-wedding Shoot": "प्री-वेडिंग शूट", "A few moments from before the big day": "बड़े दिन से पहले के कुछ पल", "Photo": "फ़ोटो", "to be added": "जल्द जोड़ी जाएगी", "Pre-wedding photo to be added": "प्री-वेडिंग फ़ोटो जल्द जोड़ी जाएगी", "Swipe sideways · tap a photo to open it": "बगल में स्वाइप करें · खोलने के लिए फ़ोटो पर टैप करें", "For": "प्रिय", "Send Your Wishes": "अपनी शुभकामनाएँ भेजें", "Your name": "आपका नाम", "Your message": "आपका संदेश", "Write a message for the couple": "नव-दंपति के लिए संदेश लिखें", "Send to": "भेजें:", "Add your name and a message to send it.": "भेजने के लिए अपना नाम और संदेश लिखें।", "Your gracious presence will make our celebration truly special": "आपकी गरिमामयी उपस्थिति हमारे उत्सव को और भी ख़ास बना देगी", "RSVP": "कृपया सूचित करें", "Full name": "पूरा नाम", "Will you be there?": "क्या आप आएँगे?", "Joyfully attending": "ज़रूर आएँगे", "Regretfully declining": "खेद है, नहीं आ पाएँगे", "Guests, including you": "मेहमान, आपको मिलाकर", "Just you": "केवल आप", "Which ceremonies?": "किन रस्मों में आएँगे?", "All": "सभी", "six": "छह", "Mon": "सोम", "Tue": "मंगल", "A note for us (optional)": "हमारे लिए संदेश (वैकल्पिक)", "Food preferences, travel plans, anything at all": "खान-पान की पसंद, यात्रा योजना, कुछ भी", "Submit": "भेजें", "Sending…": "भेजा जा रहा है…", "That didn't go through.": "यह नहीं जा सका।", "Your reply goes straight to the family.": "आपका जवाब सीधे परिवार तक पहुँचेगा।", "Add your name and pick a ceremony to reply.": "जवाब देने के लिए अपना नाम लिखें और कोई रस्म चुनें।", "Add your name to reply.": "जवाब देने के लिए अपना नाम लिखें।", "Or call us": "या हमें फ़ोन करें", "Team": "", "Groom": "वर पक्ष", "Bride": "वधू पक्ष", "Nilesh Ji Rathi": "नीलेश जी राठी", "Nitin Ji Rathi": "नितिन जी राठी", "Madhav Ji Ladha": "माधव जी लड्ढा", "BalKrishna Ji Ladha": "बालकृष्ण जी लड्ढा", "Replay the journey": "यात्रा दोबारा देखें", "We can't wait to celebrate love, laughter and memories to keep with our dear family and friends.": "अपने प्रिय परिवार और मित्रों के साथ प्रेम, हँसी और यादगार पलों का उत्सव मनाने की हमें प्रतीक्षा है।", "With warm regards from the Rathi & Ladha families": "राठी एवं लड्ढा परिवार की ओर से सप्रेम अभिवादन", "Copy Invitation Link": "निमंत्रण लिंक कॉपी करें", "Link copied": "लिंक कॉपी हो गया", "Back to Top": "ऊपर जाएँ", "Heaven Space Resort, Mhow‑Manpur Road, Indore": "हेवन स्पेस रिसॉर्ट, महू‑मानपुर रोड, इंदौर", "1–2 February 2027": "1–2 फ़रवरी 2027", "Crafted with love for Vinamra & Shreya": "विनम्र एवं श्रेया के लिए प्रेम से रचा गया", "Open in Google Maps": "गूगल मैप्स में खोलें", "The drawing isn't to scale. Use Google Maps for live directions.": "यह नक्शा पैमाने पर नहीं है। लाइव रास्ते के लिए गूगल मैप्स देखें।", "Share on WhatsApp": "व्हाट्सऐप पर शेयर करें"};
const tnorm = s => s.replace(/\s+/g, " ").trim();
const tx = s => LANG === "hi" && HI[tnorm(s)] != null ? HI[tnorm(s)] : s;
const i18n = { map: new WeakMap(), live: new Set(), ph: new Set(), keep: new WeakMap() };
const DEVA = /[\u0900-\u097F]/, LATIN = /[A-Za-z]/;
function trText(n) {
  const v = n.nodeValue, rec = i18n.map.get(n);
  if (rec && v === rec.hi) return;
  if (i18n.keep.has(n) && v === i18n.keep.get(n)) return;
  if (n.parentNode && n.parentNode.closest && n.parentNode.closest("[data-noi18n]")) return;
  const k = tnorm(v);
  const hi = k ? HI[k] : null;
  if (hi == null) { if (rec) i18n.map.delete(n); return; }
  const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
  const out = hi === "" ? (lead || trail ? " " : "") : lead + hi + trail;
  i18n.map.set(n, { en: v, hi: out });
  i18n.live.add(n);
  if (v !== out) n.nodeValue = out;
}
function trPh(el) {
  const cur = el.getAttribute("placeholder");
  if (el.__phHi && cur === el.__phHi) return;
  const hi = HI[tnorm(cur || "")];
  if (hi == null) return;
  el.__phEn = cur; el.__phHi = hi; i18n.ph.add(el);
  el.setAttribute("placeholder", hi);
}
function trTree(node) {
  if (node.nodeType === 3) return trText(node);
  if (node.nodeType !== 1) return;
  if (node.hasAttribute && node.hasAttribute("placeholder")) trPh(node);
  const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let t;
  while (t = w.nextNode()) trText(t);
  node.querySelectorAll("[placeholder]").forEach(trPh);
}
/* the line a text node sits on: its nearest block (or SVG text) ancestor */
function lineOf(n) {
  let e = n.parentNode;
  while (e && e.nodeType === 1) {
    if (e.namespaceURI === "http://www.w3.org/2000/svg") { if (e.tagName === "text") return e; }
    else if (getComputedStyle(e).display !== "inline") return e;
    e = e.parentNode;
  }
  return null;
}
function unmix(scope) {
  if (LANG !== "hi" || !scope) return;
  const lines = new Set();
  const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  let t;
  while (t = w.nextNode()) if (i18n.map.has(t)) { const l = lineOf(t); if (l && !l.closest("[data-noi18n]")) lines.add(l); }
  lines.forEach(l => {
    const s = l.textContent;
    if (!DEVA.test(s) || !LATIN.test(s)) return;
    const w2 = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
    let u;
    while (u = w2.nextNode()) {
      const r = i18n.map.get(u);
      if (!r) continue;
      i18n.map.delete(u); i18n.live.delete(u);
      i18n.keep.set(u, r.en);
      if (u.nodeValue !== r.en) u.nodeValue = r.en;
    }
  });
}
let unmixQ = false;
function unmixSoon() {
  if (unmixQ) return;
  unmixQ = true;
  Promise.resolve().then(() => { unmixQ = false; unmix(document.getElementById("root")); });
}
function applyLang(lang) {
  LANG = lang;
  document.documentElement.lang = lang === "hi" ? "hi" : "en";
  const root = document.getElementById("root");
  i18n.keep = new WeakMap();
  if (lang === "hi") { trTree(root); unmix(root); return; }
  i18n.live.forEach(n => { const r = i18n.map.get(n); if (r && n.isConnected && n.nodeValue === r.hi) n.nodeValue = r.en; i18n.map.delete(n); });
  i18n.live.clear();
  i18n.ph.forEach(el => { if (el.getAttribute("placeholder") === el.__phHi) el.setAttribute("placeholder", el.__phEn); el.__phHi = null; });
  i18n.ph.clear();
}
// copy that React (or a drawing) adds while Hindi is on gets swapped before it paints
new MutationObserver(recs => {
  if (LANG !== "hi") return;
  for (const r of recs) {
    if (r.type === "characterData") trText(r.target);
    else if (r.type === "attributes") trPh(r.target);
    else r.addedNodes.forEach(trTree);
  }
  unmixSoon();
}).observe(document.getElementById("root"), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder"] });
let measureCtx = null;
function textW(s, fallback, font = "700 14px 'Laila', 'Cinzel', serif") {
  try {
    measureCtx = measureCtx || document.createElement("canvas").getContext("2d");
    measureCtx.font = font;
    return measureCtx.measureText(s).width;
  } catch (e) {
    return fallback;
  }
}
function LangSwitch({ lang, setLang, float }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.minWidth = "";
    if (lang !== "hi") return;
    // keep the pill as wide as it was with "English", so हिंदी grows into the room "EN" frees
    const measure = () => {
      el.style.minWidth = "";
      const cs = getComputedStyle(el.querySelector("button")), font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const freed = textW("English", 0, font) - textW("EN", 0, font) + 5 * (parseFloat(cs.letterSpacing) || 0);
      el.style.minWidth = el.getBoundingClientRect().width + freed + "px";
    };
    measure();
    // Hindi picked before Lora and Laila arrive would keep the fallback font's width, so measure again once they load
    let live = true;
    document.fonts && document.fonts.ready.then(() => live && measure());
    return () => { live = false; };
  }, [lang]);
  return h("div", { ref, className: "lang" + (float ? " float" : ""), role: "group", "aria-label": "Language / भाषा", "data-noi18n": true },
    h("svg", { className: "globe", viewBox: "0 0 24 24", "aria-hidden": "true" },
      h("circle", { cx: 12, cy: 12, r: 9, fill: "none", stroke: "currentColor", strokeWidth: 1.6 }),
      h("path", { d: "M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round" })),
    h("button", { type: "button", "aria-pressed": lang === "en", lang: "en", onClick: () => setLang("en") }, lang === "hi" ? "EN" : "English"),
    h("button", { type: "button", className: "hi", "aria-pressed": lang === "hi", lang: "hi", onClick: () => setLang("hi") }, "हिंदी"));
}

/* ---------- Add to calendar from the date pill (v13) ---------- */
const CAL_PAD = n => String(n).padStart(2, "0");
const calStamp = ms => { const d = new Date(ms); return "" + d.getUTCFullYear() + CAL_PAD(d.getUTCMonth() + 1) + CAL_PAD(d.getUTCDate()) + "T" + CAL_PAD(d.getUTCHours()) + CAL_PAD(d.getUTCMinutes()) + "00Z"; };
const CAL_HOURS = [2, 2, 3, 3, 3, 4]; // the invite gives start times only, so each entry gets a set length
function fnStart(f) {
  const m = f.t.match(/(\d+):(\d+)\s*(AM|PM)/);
  const hh = +m[1] % 12 + (m[3] === "PM" ? 12 : 0);
  return Date.parse(`2027-02-${CAL_PAD(+f.d)}T${CAL_PAD(hh)}:${m[2]}:00+05:30`);
}
function icsText() {
  const esc = s => s.replace(/[\\;,]/g, c => "\\" + c);
  const ev = FUNCS.map((f, k) => {
    const s = fnStart(f);
    const where = (f.venues || []).map(v => v.n).join(" / ");
    return ["BEGIN:VEVENT", "UID:vinamra-shreya-" + k + "@wedding-invite", "DTSTAMP:" + calStamp(Date.UTC(2026, 11, 1)), "DTSTART:" + calStamp(s),
      "DTEND:" + calStamp(s + (CAL_HOURS[k] || 2) * 36e5), "SUMMARY:" + esc(f.name + " · Vinamra & Shreya"),
      "LOCATION:" + esc((where ? where + ", " : "") + VENUE + ", " + ADDRESS), "END:VEVENT"].join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Vinamra and Shreya//Wedding invite//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...ev, "END:VCALENDAR"].join("\r\n");
}
function gcalUrl() {
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Vinamra & Shreya's Wedding") +
    "&dates=20270201/20270203&ctz=Asia/Kolkata&location=" + encodeURIComponent(VENUE + ", " + ADDRESS) +
    "&details=" + encodeURIComponent(FUNCS.map(f => f.short + ", " + f.t + ": " + f.name).join("\n"));
}
function CalAdd() {
  const [open, setOpen] = useState(false);
  const icsUrl = useMemo(() => {
    try { return URL.createObjectURL(new Blob([icsText()], { type: "text/calendar;charset=utf-8" })); }
    catch (e) { return "data:text/calendar;charset=utf-8," + encodeURIComponent(icsText()); }
  }, []);
  const ico = h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
    h("rect", { x: 3.5, y: 5, width: 17, height: 15.5, rx: 2.5, fill: "none", stroke: "currentColor", strokeWidth: 1.8 }),
    h("path", { d: "M3.5 10h17M8 3v4M16 3v4", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" }),
    h("circle", { cx: 12, cy: 15, r: 1.6, fill: "currentColor" }));
  return h("div", { className: "calwrap", "data-reveal": true },
    h("button", { type: "button", className: "datepill", "aria-expanded": open, "aria-controls": "calmenu", onClick: () => setOpen(o => !o) }, ico, "1st & 2nd Feb 2027, Mon & Tue"),
    !open && h("span", { className: "calhint" }, "Tap to add to your calendar"),
    open && h("div", { className: "calmenu", id: "calmenu" },
      h("a", { href: gcalUrl(), target: "_blank", rel: "noopener" }, "Google Calendar"),
      h("a", { href: icsUrl, download: "vinamra-shreya-wedding.ics" }, "Apple or Outlook calendar"),
      h("small", null, "Adds all six celebrations with their times.")));
}

/* ---------- Scroll-for-more cue on How to reach (v13): shows while more of the card is below the screen ---------- */
function ScrollMore({ panel }) {
  const [more, setMore] = useState(true);
  useEffect(() => {
    const el = panel.current, sc = el && el.closest(".finale");
    if (!el || !sc) return;
    const chk = () => setMore(el.getBoundingClientRect().bottom - sc.getBoundingClientRect().bottom > 40);
    chk();
    sc.addEventListener("scroll", chk, { passive: true });
    window.addEventListener("resize", chk);
    return () => { sc.removeEventListener("scroll", chk); window.removeEventListener("resize", chk); };
  }, []);
  const go = () => { const sc = panel.current && panel.current.closest(".finale"); if (sc) sc.scrollBy({ top: sc.clientHeight * 0.7, behavior: reduceMotion ? "auto" : "smooth" }); };
  return h("button", { type: "button", className: "scrollcue" + (more ? "" : " gone"), "aria-hidden": !more, tabIndex: more ? 0 : -1, onClick: go },
    h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { d: "M6 10l6 6 6-6", fill: "none", stroke: "currentColor", strokeWidth: "2.6", strokeLinecap: "round", strokeLinejoin: "round" })),
    "Scroll for more");
}
function buildRouteMap(svg) {
  /* v16: two routes on one map, from the map-design page. Maroon from Indore, teal from the Manpur side.
     Copy goes through tx(), and the whole map is rebuilt when the language changes. */
  const NS = "http://www.w3.org/2000/svg";
  const $ = id => svg.querySelector('[data-k="' + id + '"]');
  const reduce = reduceMotion;

  /* The highway. Down the page is south-west along NH 52, towards Manpur. Indore traffic comes in at the top, Manpur-side traffic at the bottom. */
  const ROAD = "M262,-30 C262,60 270,110 262,170 S234,300 238,400 S260,620 252,740 S236,900 240,1040 S250,1180 250,1260";
  const ROAD_W = 46;
  function el(tag, attrs, parent, html) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const T = s => esc(tx(s));

  /* road layers, in the invite's cream-on-cream style */
  const roadG = $("road");
  el("path", { d: ROAD, fill: "none", stroke: "#e4d3ab", "stroke-width": ROAD_W, "stroke-linecap": "round" }, roadG);
  el("path", { d: ROAD, fill: "none", stroke: "#f6eed8", "stroke-width": ROAD_W - 7, "stroke-linecap": "round" }, roadG);
  el("path", { d: ROAD, fill: "none", stroke: "#fffaf0", "stroke-width": ROAD_W - 16, "stroke-linecap": "round", opacity: .55 }, roadG);
  const roadPath = el("path", { d: ROAD, fill: "none", stroke: "#c4a46c", "stroke-width": 1.4, "stroke-dasharray": "7 9", "stroke-linecap": "round" }, roadG);

  /* sample the road so we can ask where it is at any height */
  const RL = roadPath.getTotalLength();
  const samples = [];
  for (let s = 0; s <= RL; s += 2) { const p = roadPath.getPointAtLength(s); samples.push({ s, x: p.x, y: p.y }); }
  function atY(y) { let best = samples[0]; for (const p of samples) if (Math.abs(p.y - y) < Math.abs(best.y - y)) best = p; return best; }
  const roadX = y => atY(y).x;
  const roadLeft = y => roadX(y) - ROAD_W / 2;
  const roadRight = y => roadX(y) + ROAD_W / 2;
  /* a point on one half of the highway: side -1 = screen left (west), +1 = screen right (east) */
  function half(y, side) {
    const a = atY(y), p = roadPath.getPointAtLength(a.s), q = roadPath.getPointAtLength(Math.min(a.s + 1, RL));
    const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
    return { x: p.x + side * 10 * dy / len, y: p.y - side * 10 * dx / len };
  }
  function pathPts(d, step) {
    const t = el("path", { d, fill: "none" }, svg), out = [];
    const L2 = t.getTotalLength();
    for (let s = 0; s <= L2; s += step) { const q = t.getPointAtLength(s); out.push([q.x, q.y]); }
    const e = t.getPointAtLength(L2); out.push([e.x, e.y]); t.remove(); return out;
  }

  /* side roads: the left exit, Hasalpur Rd (under the highway) and the ramp back up on the far side */
  const sideG = $("sideRoads");
  const P0 = half(330, 1);                 // where the exit leaves the left-hand lane
  const J = { x: 306, y: 452 };            // the exit meets Hasalpur Rd, at Hari Om Kirana Bhandar
  const SLIP = `M${P0.x.toFixed(1)},${P0.y.toFixed(1)} C${(P0.x + 6).toFixed(1)},${P0.y + 26} ${J.x},${J.y - 60} ${J.x},${J.y}`;
  const HASALPUR = `M420,438 C376,446 336,452 ${J.x},${J.y} S140,452 -20,440`;
  const hasPts = pathPts(HASALPUR, 2);
  const underX = roadX(J.y);
  const under = hasPts.reduce((m, p) => Math.abs(p[0] - underX) < Math.abs(m[0] - underX) ? p : m);
  const H = hasPts.reduce((m, p) => Math.abs(p[0] - (roadLeft(under[1]) - 6)) < Math.abs(m[0] - (roadLeft(under[1]) - 6)) ? p : m);
  /* the side road west of the highway: both routes use it, one each way */
  const SVC_OFF = 46, SVC_TOP = 540, SVC_BOT = 1016, EXIT_Y = 1066;
  const svcX = y => roadX(y) - SVC_OFF;
  const L0 = { x: svcX(SVC_TOP) + 4, y: SVC_TOP };  // the ramp lands on the side road's southbound lane
  const RAMP = `M${H[0].toFixed(1)},${H[1].toFixed(1)} C${(H[0] - 18).toFixed(1)},${(H[1] + 2).toFixed(1)} ${(L0.x - 6).toFixed(1)},${(L0.y - 44).toFixed(1)} ${L0.x.toFixed(1)},${L0.y.toFixed(1)}`;
  const svcPts = []; for (let y = SVC_TOP - 6; y <= SVC_BOT; y += 6) svcPts.push([svcX(y), y]);
  const SVC = "M" + svcPts.map(q => q[0].toFixed(1) + "," + q[1]).join(" L");
  const MX = half(EXIT_Y, -1);             // where Manpur-side traffic leaves the highway
  const MSLIP = `M${MX.x.toFixed(1)},${MX.y.toFixed(1)} C${(MX.x - 2).toFixed(1)},${(MX.y - 30).toFixed(1)} ${svcX(SVC_BOT).toFixed(1)},${SVC_BOT + 26} ${svcX(SVC_BOT).toFixed(1)},${SVC_BOT}`;
  for (const [d, w] of [[SVC, 20], [MSLIP, 16]]) {
    el("path", { d, fill: "none", stroke: "#e9dcbc", "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }, sideG);
    el("path", { d, fill: "none", stroke: "#f7f0dc", "stroke-width": w - 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, sideG);
  }
  el("text", { x: (svcX(1040) - 16).toFixed(1), y: 1048, "text-anchor": "end", class: "svgNote", style: "font-size:14px" }, sideG, T("exit left"));
  el("text", { x: (svcX(1040) - 16).toFixed(1), y: 1063, "text-anchor": "end", class: "svgNote", style: "font-size:14px" }, sideG, T("to the side road"));
  for (const [d, w] of [[HASALPUR, 18], [SLIP, 16], [RAMP, 14]]) {
    el("path", { d, fill: "none", stroke: "#e9dcbc", "stroke-width": w, "stroke-linecap": "round" }, sideG);
    el("path", { d, fill: "none", stroke: "#f7f0dc", "stroke-width": w - 5, "stroke-linecap": "round" }, sideG);
  }
  // shade where Hasalpur Rd runs under the highway
  el("rect", { x: roadLeft(under[1]) - 7, y: under[1] - 9, width: ROAD_W + 14, height: 18, fill: "#5b3b1e", opacity: .18 }, sideG);
  el("path", { id: "rmHasalpurText", d: "M12,428 C70,432 120,436 176,438", fill: "none" }, sideG);
  el("text", { class: "svgNote" }, sideG, "<textPath href='#rmHasalpurText' startOffset='2'>" + T("Hasalpur Rd") + "</textPath>");
  el("text", { x: (roadLeft(under[1]) - 8).toFixed(1), y: (under[1] - 13).toFixed(1), "text-anchor": "end", class: "svgNote", style: "font-size:14px" }, sideG, T("underpass"));
  el("text", { x: 396, y: 384, "text-anchor": "end", class: "svgNote", style: "font-size:14px" }, sideG, T("exit left,"));
  el("text", { x: 396, y: 399, "text-anchor": "end", class: "svgNote", style: "font-size:14px" }, sideG, T("change lanes"));
  // Janapav Kuti village, east of the junction
  const vg = el("g", {}, sideG);
  [[300, 624], [318, 632], [336, 620], [350, 638], [312, 662], [330, 656], [352, 668]].forEach(([x, y], k) => {
    el("rect", { x: x - 5, y: y - 6, width: 10, height: 7, fill: k % 2 ? "#f2dfb8" : "#efd2b0", stroke: "#5b3b1e", "stroke-width": .7 }, vg);
    el("path", { d: `M${x - 6.5},${y - 5.6} L${x},${y - 11} L${x + 6.5},${y - 5.6} Z`, fill: "#c4622d", stroke: "#5b3b1e", "stroke-width": .7 }, vg);
  });
  el("text", { x: 330, y: 604, "text-anchor": "middle", class: "svgPlace" }, sideG, T("Janapav Kuti"));

  /* top and bottom of the highway */
  const topG = $("scenery");
  // coming in from Indore at the top of the highway
  el("g", { transform: "translate(176,30)" }, topG,
    `<rect x='-50' y='-14' width='100' height='26' rx='13' fill='#fffaf0' stroke='#8e1b3a' stroke-width='1.4'/>
   <text y='4.2' text-anchor='middle' style='font:700 11.5px var(--f-display);fill:#3b3920'>${T("From Indore")}</text>
   <path d='M30,14 C36,30 44,40 52,48' fill='none' stroke='#8e1b3a' stroke-width='2' stroke-linecap='round'/>
   <path d='M45.5,47.5 L52.5,48.5 L51.5,41.5' fill='none' stroke='#8e1b3a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>`);
  const MP = half(1130, -1);
  el("g", {}, topG,
    `<rect x='40' y='1158' width='168' height='26' rx='13' fill='#fffaf0' stroke='#1d6b73' stroke-width='1.4'/>
   <text x='124' y='1175.2' text-anchor='middle' style='font:700 11.5px var(--f-display);fill:#3b3920'>${T("From Manpur side")}</text>
   <path d='M196,1158 C206,1148 ${(MP.x - 20).toFixed(1)},${(MP.y + 14).toFixed(1)} ${(MP.x - 5).toFixed(1)},${(MP.y + 4).toFixed(1)}' fill='none' stroke='#1d6b73' stroke-width='2' stroke-linecap='round'/>
   <path d='M${(MP.x - 12).toFixed(1)},${(MP.y + 1).toFixed(1)} L${(MP.x - 5).toFixed(1)},${(MP.y + 4).toFixed(1)} L${(MP.x - 9).toFixed(1)},${(MP.y + 10).toFixed(1)}' fill='none' stroke='#1d6b73' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>`);
  // legend: one colour per route
  el("g", { transform: "translate(12,58)" }, topG,
    `<rect width='170' height='56' rx='10' fill='#fffaf0' stroke='#d9c49a' stroke-width='1.2'/>
   <path d='M14,19 H46' stroke='#8e1b3a' stroke-width='3.2' stroke-dasharray='1 6.5' stroke-linecap='round'/>
   <text x='56' y='23.6' style='font:italic 700 14.5px var(--f-text);fill:#3b3920'>${T("From Indore")}</text>
   <path d='M14,39 H46' stroke='#1d6b73' stroke-width='3.2' stroke-dasharray='1 6.5' stroke-linecap='round'/>
   <text x='56' y='43.6' style='font:italic 700 14.5px var(--f-text);fill:#3b3920'>${T("From Manpur side")}</text>`);
  // NH 52 shield
  el("g", { transform: `translate(${roadX(282)},282)` }, topG,
    "<path d='M-13,-9 h26 v9 q0,8 -13,12 q-13,-4 -13,-12 Z' fill='#f2c14e' stroke='#7f6032' stroke-width='1.1'/><text y='3.4' text-anchor='middle' style='font:700 10px var(--f-display);fill:#3b3920'>52</text>");
  el("text", { x: (roadLeft(282) - 8).toFixed(1), y: 287, "text-anchor": "end", class: "svgNote" }, topG, T("NH 52"));
  // the green direction board just before the exit
  const BOARD = { x: roadRight(326) + 58, y: 352 };
  el("g", { transform: `translate(${BOARD.x.toFixed(1)},${BOARD.y}) scale(.88)` }, topG,
    `<ellipse cx='0' cy='1' rx='42' ry='3.4' fill='#5f8a33' opacity='.35'/>
   <path d='M-32,0 V-22 M32,0 V-22' stroke='#5b3b1e' stroke-width='3' stroke-linecap='round'/><path d='M-32,0 V-22 M32,0 V-22' stroke='#9aa3a8' stroke-width='1.4' stroke-linecap='round'/>
   <rect x='-50' y='-47' width='100' height='27' rx='3' fill='#2f7a43' stroke='#1f4f2c' stroke-width='1.2'/>
   <rect x='-47.5' y='-44.5' width='95' height='22' rx='2' fill='none' stroke='#fffaf0' stroke-width='.9'/>
   <text x='0' y='-35.2' text-anchor='middle' style='font:700 7.3px system-ui,-apple-system,"Segoe UI",sans-serif;fill:#fffaf0'>${T("Parshuram Janmasthali")}</text>
   <text x='0' y='-26' text-anchor='middle' style='font:700 7.3px system-ui,-apple-system,"Segoe UI",sans-serif;fill:#fffaf0'>${T("4 km")}</text>`);
  // compass: down the page is south-west, so north points up and to the left
  el("g", { transform: "translate(352,128)" }, topG,
    `<circle r='21' fill='#fffaf0' stroke='#d9c49a' stroke-width='1.2'/>
   <g transform='rotate(-45)'><path d='M0,-17 L4.6,0 L0,-3 L-4.6,0 Z' fill='#8e1b3a'/><path d='M0,17 L4.6,0 L0,3 L-4.6,0 Z' fill='#d9c49a'/>
   <text y='-20' text-anchor='middle' style='font:700 10px var(--f-display);fill:#3b3920'>N</text></g>
   <circle r='2' fill='#a6824f'/>`);
  el("text", { x: 352, y: 166, "text-anchor": "middle", class: "svgNote", style: "font-size:13.5px" }, topG, T("not to scale"));

  /* ---------- hand-drawn scenes (same line and colour as the invite's map vignettes) ---------- */
  const VO = "stroke='#5b3b1e' stroke-width='1.2' stroke-linejoin='round'";
  const VO_THIN = "stroke='#5b3b1e' stroke-width='.9' stroke-linejoin='round'";
  const GRASS = `<ellipse cx='0' cy='2' rx='42' ry='7.4' fill='#5f8a33'/>
<ellipse cx='0' cy='-.6' rx='42' ry='7.4' fill='#8fbd58' stroke='#4e7529' stroke-width='1.1'/>
<ellipse cx='-6' cy='-2.4' rx='26' ry='3.6' fill='#a6cf6c' opacity='.7'/>
<path d='M-39,-1 l1.4,-5 l1,4 l1.5,-6 l1,6.4 M34,-1 l1.4,-6 l1,5 l1.4,-4.5 l1,5' fill='none' stroke='#4e7529' stroke-width='1.1' stroke-linecap='round'/>
<circle cx='-31' cy='2' r='1.7' fill='#f6c341'/><circle cx='-26' cy='4' r='1.4' fill='#e86a8a'/><circle cx='29' cy='3' r='1.7' fill='#fff7e6'/><circle cx='33' cy='1' r='1.4' fill='#f6c341'/>`;
  const flame = (x, y, s = 1) => `<g transform='translate(${x},${y}) scale(${s})'><circle cx='0' cy='-4.5' r='5.4' fill='#ffd36b' opacity='.38'/>
<path class='flame' d='M0,0 Q-2.8,-3.6 0,-8.6 Q2.8,-3.6 0,0 Z' fill='#f6a723' stroke='#d9700f' stroke-width='.7'/>
<path class='flame' d='M0,-1 Q-1.1,-3.4 0,-5.4 Q1.1,-3.4 0,-1 Z' fill='#fff1b0'/></g>`;
  const bananaPlant = x => `<g transform='translate(${x},0)'>
<path d='M0,-2 L0,-30' stroke='#5f8f35' stroke-width='3.2' stroke-linecap='round'/>
<path d='M0,-27 Q-13,-38 -10,-56 Q-2,-44 0,-27 Z' fill='#79b04a' ${VO_THIN}/>
<path d='M0,-30 Q9,-46 3,-64 Q-5,-50 0,-30 Z' fill='#8cc256' ${VO_THIN}/>
<path d='M0,-22 Q-12,-23 -14,-34 Q-6,-32 0,-22 Z' fill='#6aa13f' ${VO_THIN}/>
<path d='M0,-25 Q11,-28 12,-40 Q4,-36 0,-25 Z' fill='#6aa13f' ${VO_THIN}/></g>`;
  const plate = (y, w, text, color = "#8e1b3a") => `<rect x='${-w / 2}' y='${y}' width='${w}' height='11' rx='2' fill='#fffaf0' stroke='#a6824f' stroke-width='.9'/>
<text x='0' y='${y + 7.9}' text-anchor='middle' style='font:700 6px var(--f-display);fill:${color};letter-spacing:.04em'>${text}</text>`;

  const SCENES = {
    /* UP Bihar: a two-storey roadside hotel with a green parapet */
    upbihar: GRASS + `
<rect x='-28' y='-50' width='56' height='46' fill='#efd2b0' ${VO}/>
<rect x='-31' y='-55' width='62' height='6' fill='#6a8f3a' ${VO}/>
${[-20, -5, 10].map(x => `<rect x='${x}' y='-45' width='10' height='9' fill='#f6c341' ${VO_THIN}/>`).join("")}
<path d='M-28,-31 H28' stroke='#5b3b1e' stroke-width='.9'/>
<rect x='-22' y='-26' width='10' height='9' fill='#f6c341' ${VO_THIN}/><rect x='12' y='-26' width='10' height='9' fill='#f6c341' ${VO_THIN}/>
<rect x='-6' y='-26' width='12' height='22' fill='#6b4420' ${VO}/>
<path d='M-18,-59 V-55 M18,-59 V-55' stroke='#5b3b1e' stroke-width='1.2'/>
${plate(-70, 52, "UP BIHAR", "#2f6b3a")}
<g transform='translate(-36,-4)'><path d='M-5,0 h10 l-1.6,-9 h-6.8 Z' fill='#c4622d' ${VO_THIN}/>
<path class='flame' d='M-1,-11 q-2,-3 0,-6 M1.5,-11 q2,-3 0,-6' fill='none' stroke='#d9c49a' stroke-width='.8' opacity='.8'/></g>`,
    /* Hari Om Kirana Bhandar: a small grocery with its shutter up and packets hanging in front */
    kirana: GRASS + `
<rect x='-26' y='-40' width='52' height='36' fill='#f2dfb8' ${VO}/>
<rect x='-29' y='-45' width='58' height='6' fill='#e8862a' ${VO}/>
<rect x='-20' y='-35' width='40' height='31' fill='#4b4236'/>
<path d='M-20,-26 H20 M-20,-17 H20' stroke='#c89a5a' stroke-width='1.2'/>
${Array.from({ length: 14 }, (_, k) => `<rect x='${-18 + (k % 7) * 5.4}' y='${k < 7 ? -33 : -24}' width='3.6' height='6' rx='.6' fill='${["#e04a3a", "#f6c341", "#4a8fd1", "#8fbd58", "#d9536d", "#fff7e6", "#e8862a"][k % 7]}'/>`).join("")}
<rect x='-20' y='-13' width='40' height='9' fill='#c89a5a' ${VO_THIN}/>
${[-14, -7, 0, 7, 14].map((x, k) => `<path d='M${x},-35 v${5 + k % 2 * 2}' stroke='${k % 2 ? "#f6c341" : "#e04a3a"}' stroke-width='2.2' stroke-dasharray='2 1'/>`).join("")}
<path d='M-20,-60 V-56 M20,-60 V-56' stroke='#5b3b1e' stroke-width='1.2'/>
${plate(-60, 62, "HARI OM KIRANA")}`,
    /* fabrication shed: corrugated roof, a welding spark, steel rods and a gate frame leaning outside */
    iron: GRASS + `
<rect x='-32' y='-40' width='48' height='36' fill='#c9c2ae' ${VO}/>
<rect x='-25' y='-33' width='30' height='29' fill='#4b4236'/>
<path d='M-36,-40 L22,-40 L18,-54 L-32,-54 Z' fill='#8fa3b0' ${VO}/>
${Array.from({ length: 12 }, (_, k) => `<path d='M${-32 + k * 4.4},-53 L${-35 + k * 4.6},-41' stroke='#6f8593' stroke-width='.6'/>`).join("")}
<g class='rmtw'><path d='M-10,-16 l1.4,-4 l1.4,4 l4,1.4 l-4,1.4 l-1.4,4 l-1.4,-4 l-4,-1.4 Z' fill='#ffe27a'/></g>
<circle cx='-10' cy='-14.6' r='5' fill='#ffd36b' opacity='.3'/>
<path d='M-18,-4 L-16,-12 L-4,-12 L-2,-4' fill='#6b6a66' ${VO_THIN}/>
${[24, 27, 30, 33, 36].map((x, k) => `<path d='M${x},-3 L${x + 6 + k},-46' stroke='#5b3b1e' stroke-width='2.4' stroke-linecap='round'/><path d='M${x},-3 L${x + 6 + k},-46' stroke='#9aa3a8' stroke-width='1.3' stroke-linecap='round'/>`).join("")}
<g transform='translate(8,-4) rotate(-8)'><rect x='0' y='-30' width='14' height='30' fill='none' stroke='#3e3e3a' stroke-width='1.6'/>
<path d='M3.5,-30 V0 M7,-30 V0 M10.5,-30 V0' stroke='#3e3e3a' stroke-width='.9'/></g>
${plate(-66, 46, "IRON WORK", "#3b3920")}`,
    /* a plain fuel stop: canopy, one dispenser on its island; no company branding drawn */
    pump: GRASS + `
<rect x='-30' y='-60' width='4.4' height='56' fill='#e8e0cc' ${VO}/><rect x='25.6' y='-60' width='4.4' height='56' fill='#e8e0cc' ${VO}/>
<rect x='-40' y='-69' width='80' height='10' rx='1.4' fill='#fffaf0' ${VO}/>
<rect x='-40' y='-63' width='80' height='3' fill='#a6824f'/>
<rect x='-17' y='-7' width='34' height='4' rx='1' fill='#d9c49a' ${VO}/>
<rect x='-10' y='-35' width='20' height='28' rx='2.4' fill='#fbf6ec' ${VO}/>
<rect x='-6.4' y='-31' width='12.8' height='7' rx='1' fill='#3b3920'/>
<path d='M-4.6,-27.6 h3 M.6,-27.6 h3.6' stroke='#f6c341' stroke-width='1.2'/>
<rect x='-6.4' y='-21' width='12.8' height='3' rx='1' fill='#d9c49a'/>
<path d='M10,-25 q9,1 8,13 q-.4,4 -3,5' fill='none' stroke='#3b3920' stroke-width='1.4' stroke-linecap='round'/>
<rect x='13' y='-9' width='4.4' height='7' rx='1' fill='#3b3920'/>
${flame(-33, -69, .55)}${flame(33, -69, .55)}`,
    /* the resort's welcome gate, dressed for the wedding: sandstone pillars, red arch, marigold toran, lamps */
    gate: `<ellipse cx='0' cy='2' rx='52' ry='8' fill='#5f8a33'/><ellipse cx='0' cy='-.6' rx='52' ry='8' fill='#8fbd58' stroke='#4e7529' stroke-width='1.1'/>
<path d='M-14,-1 L14,-1 L22,7 L-22,7 Z' fill='#efe2c2' opacity='.9'/>
${bananaPlant(-46)}${bananaPlant(46)}
<rect x='-40' y='-64' width='12' height='62' fill='#e9d3a6' ${VO}/><rect x='28' y='-64' width='12' height='62' fill='#e9d3a6' ${VO}/>
<path d='M-38,-20 h8 M-38,-40 h8 M30,-20 h8 M30,-40 h8' stroke='#c8a04a' stroke-width='1'/>
<rect x='-42' y='-69' width='16' height='5' fill='#c4622d' ${VO}/><rect x='26' y='-69' width='16' height='5' fill='#c4622d' ${VO}/>
<path d='M-40,-69 Q-34,-81 -28,-69 Z' fill='#d8b25a' ${VO}/><path d='M28,-69 Q34,-81 40,-69 Z' fill='#d8b25a' ${VO}/>
${flame(-34, -81, .8)}${flame(34, -81, .8)}
<path d='M-28,-58 Q0,-90 28,-58 L28,-49 Q0,-78 -28,-49 Z' fill='#c0392b' stroke='#f2c14e' stroke-width='1.4'/>
${Array.from({ length: 11 }, (_, k) => { const t = k / 10, x = -28 + 56 * t, y = -49 - 2 * (1 - t) * t * 29; return `<circle cx='${x.toFixed(1)}' cy='${(y + 3).toFixed(1)}' r='2.3' fill='${k % 2 ? "#f6c341" : "#f08a24"}' ${VO_THIN}/>`; }).join("")}
${[-18, -9, 0, 9, 18].map(x => { const t = (x + 28) / 56, y = -49 - 2 * (1 - t) * t * 29 + 5; return `<path d='M${x},${y.toFixed(1)} v${(10 - Math.abs(x) / 3).toFixed(1)}' stroke='#f08a24' stroke-width='2.2' stroke-dasharray='2 1'/>`; }).join("")}
<circle cx='0' cy='-77' r='2.6' fill='#f2c14e' ${VO_THIN}/>
${plate(-96, 62, "HEAVEN SPACE")}
<path d='M-6,-85 V-77 M6,-85 V-77' stroke='#5b3b1e' stroke-width='.9'/>`
  };

  /* where each stop sits: x,y is the bottom-middle of its scene */
  const STOPS = [
    { key: "upbihar", x: roadRight(246) + 64, y: 246, s: .88, side: 1, title: "UP Bihar", sub: "restaurant" },
    { key: "kirana", x: 350, y: 524, s: .88, side: 1, title: "Hari Om Kirana", sub: "turn right here" },
    { key: "iron", x: 150, y: 612, s: .88, title: "Chaudhary Iron Work", sub: "on your right" },
    { key: "pump", x: 150, y: 740, s: .88, title: "Indian Oil pump", sub: "on your right" },
    { key: "gate", x: 108, y: 912, s: 1.08, title: "Heaven Space Resort", sub: "you've arrived", end: true },
    { key: "pump", x: 334, y: 1062, s: .8, side: 1, title: "Petrol pump", sub: "across from the exit" }
  ];
  const GATE = STOPS[4];
  const scG = $("scenery");
  STOPS.forEach(st => el("g", { transform: `translate(${st.x},${st.y}) scale(${st.s})` }, scG, SCENES[st.key]));

  /* ---------- the route: left-hand lane, left exit, right under the highway, left down the west side, into the gate ---------- */
  const pts = [];
  for (let y = 20; y < P0.y; y += 4) { const p = half(y, 1); pts.push([p.x, p.y]); }
  pathPts(SLIP, 4).forEach(p => pts.push(p));
  hasPts.filter(p => p[0] <= J.x && p[0] >= H[0]).forEach((p, k) => { if (k % 2 === 0) pts.push(p); });
  pts.push(H);
  pathPts(RAMP, 4).slice(1).forEach(p => pts.push(p));
  for (let y = Math.ceil(L0.y) + 4; y <= 888; y += 4) pts.push([svcX(y) + 4, y]);
  const last = pts[pts.length - 1];
  const TRAIL = "M" + pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L") +
    ` C${last[0].toFixed(1)},${(last[1] + 16).toFixed(1)} ${(GATE.x + 50).toFixed(1)},${GATE.y + 4} ${GATE.x + 8},${GATE.y + 4}`;
  /* Manpur-side trail: up the highway's left-hand lane, exit left, up the side road's northbound lane, into the gate */
  const mpts = [];
  for (let y = 1196; y > EXIT_Y; y -= 4) { const p = half(y, -1); mpts.push([p.x, p.y]); }
  pathPts(MSLIP, 4).forEach(p => mpts.push([p[0] - 4 * Math.min(1, Math.max(0, (EXIT_Y - p[1]) / 50)), p[1]]));
  for (let y = SVC_BOT - 4; y >= 932; y -= 4) mpts.push([svcX(y) - 4, y]);
  const mlast = mpts[mpts.length - 1];
  const TRAIL2 = "M" + mpts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L") +
    ` C${mlast[0].toFixed(1)},${(mlast[1] - 14).toFixed(1)} ${(GATE.x + 50).toFixed(1)},${GATE.y + 4} ${GATE.x + 8},${GATE.y + 4}`;
  const trG = $("trail");
  el("path", { d: TRAIL, fill: "none", stroke: "#fffaf0", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .9 }, trG);
  el("path", { d: TRAIL2, fill: "none", stroke: "#fffaf0", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .9 }, trG);
  const trailPath = el("path", { d: TRAIL, fill: "none", stroke: "#8e1b3a", "stroke-width": 3.2, "stroke-dasharray": "1 6.5", "stroke-linecap": "round", "stroke-linejoin": "round" }, trG);
  const trailPath2 = el("path", { d: TRAIL2, fill: "none", stroke: "#1d6b73", "stroke-width": 3.2, "stroke-dasharray": "1 6.5", "stroke-linecap": "round", "stroke-linejoin": "round" }, trG);
  // destination glow
  el("circle", { cx: GATE.x + 8, cy: GATE.y + 4, r: 7, fill: "#f2c14e", class: reduce ? "" : "rmpulse" }, trG);

  /* the highway's bridge over Hasalpur Rd, drawn on top so the trail and the car pass under it */
  const brG = $("bridge");
  const by = under[1], bh = 13;
  const clip = el("clipPath", { id: "rmDeckClip" }, brG);
  el("rect", { x: 0, y: by - bh, width: 400, height: bh * 2 }, clip);
  const deck = el("g", { "clip-path": "url(#rmDeckClip)" }, brG);
  el("path", { d: ROAD, fill: "none", stroke: "#7f6032", "stroke-width": ROAD_W + 3 }, deck);
  el("path", { d: ROAD, fill: "none", stroke: "#e4d3ab", "stroke-width": ROAD_W - 1 }, deck);
  el("path", { d: ROAD, fill: "none", stroke: "#f6eed8", "stroke-width": ROAD_W - 8 }, deck);
  el("path", { d: ROAD, fill: "none", stroke: "#c4a46c", "stroke-width": 1.4, "stroke-dasharray": "7 9" }, deck);
  for (const yy of [by - bh, by + bh]) el("path", { d: `M${(roadLeft(yy) - 1.5).toFixed(1)},${yy} H${(roadRight(yy) + 1.5).toFixed(1)}`, stroke: "#7f6032", "stroke-width": 1.6, "stroke-linecap": "round" }, brG);

  /* numbered badges matching the two lists, on the far half of the road */
  const bG = $("badges");
  const badge = (n, x, y, c = "#8e1b3a") => {
    el("g", { transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` }, bG,
      `<circle r='10' fill='#fffaf0' stroke='${c}' stroke-width='1.6'/><text y='4.2' text-anchor='middle' class='svgNum' style='fill:${c}'>${n}</text>`);
  };
  badge(1, half(226, -1).x - 2, 226);
  badge(2, half(338, -1).x - 2, 338);
  badge(3, J.x + 26, J.y - 22);
  badge(4, H[0] - 34, H[1] + 34);
  badge(5, half(866, -1).x + 2, 866);
  const TEAL = "#1d6b73";
  badge(1, half(1124, 1).x + 2, 1124, TEAL);
  badge(2, half(1062, 1).x + 2, 1062, TEAL);
  badge(3, half(952, -1).x + 2, 952, TEAL);

  /* ---------- labels: sized to their text, kept clear of the road ---------- */
  const lG = $("labels");
  function layoutLabels() {
    lG.innerHTML = "";
    STOPS.forEach(st => {
      const top = st.y + (st.end ? 24 : 9);
      const g = el("g", {}, lG);
      const box = el("rect", { rx: 10, fill: "#fffaf0", stroke: st.end ? "#3b3920" : "#d9c49a", "stroke-width": st.end ? 1.5 : 1.2 }, g);
      const t1 = el("text", { class: "svgTitle" }, g, T(st.title));
      const t2 = el("text", { class: "svgSub" }, g, T(st.sub));
      let w = Math.max(t1.getComputedTextLength(), t2.getComputedTextLength()) + 24;
      const minLeft = st.side === 1 ? roadRight(top + 20) + 6 : 8;
      const maxRight = st.side === 1 ? 392 : Math.min(392, roadLeft(top + 20) - 6, top + 20 > SVC_TOP - 20 && top + 20 < SVC_BOT + 20 ? svcX(top + 20) - 12 : 999), avail = maxRight - minLeft;
      if (w > avail) { /* shrink only the line that does not fit, so a long subtitle does not shrink the name too */ const room = avail - 24, l1 = t1.getComputedTextLength(), l2 = t2.getComputedTextLength(); if (l1 > room) t1.style.fontSize = (14 * room / l1).toFixed(2) + "px"; if (l2 > room) t2.style.fontSize = (15 * room / l2).toFixed(2) + "px"; w = avail; }
      const x = Math.max(minLeft, Math.min(st.x - w / 2, maxRight - w));
      const h = LANG === "hi" ? 46 : 42;
      box.setAttribute("x", x); box.setAttribute("y", top); box.setAttribute("width", w); box.setAttribute("height", h);
      t1.setAttribute("x", x + 12); t1.setAttribute("y", top + 18);
      t2.setAttribute("x", x + 12); t2.setAttribute("y", top + (LANG === "hi" ? 37 : 35));
      st.box = { x, y: top, w, h };
    });
  }
  layoutLabels();
  let alive = true;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (alive && svg.isConnected) { layoutLabels(); growTrees(); } });

  /* ---------- fields and trees, scattered around everything else ---------- */
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  (function fields() {
    const r = rng(7), g = $("fields");
    const tones = ["rgba(143,189,88,.20)", "rgba(166,207,108,.24)", "rgba(217,196,154,.26)", "rgba(196,214,140,.22)"];
    for (let k = 0; k < 42; k++) {
      const x = r() * 420 - 10, y = 10 + r() * 1180, w = 46 + r() * 70, h = 24 + r() * 34;
      el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 6, fill: tones[k % tones.length], transform: `rotate(${(-38 + r() * 16).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})` }, g);
    }
  })();
  function growTrees() {
    const r = rng(11), g = $("trees"); g.innerHTML = "";
    const blocked = [
      { x: 120, y: 12, w: 140, h: 72 }, { x: 326, y: 100, w: 56, h: 76 }, { x: 150, y: 266, w: 90, h: 30 },
      { x: 282, y: 590, w: 96, h: 90 }, { x: 276, y: 14, w: 124, h: 30 }, { x: 6, y: 52, w: 182, h: 68 }, { x: 34, y: 1140, w: 180, h: 50 }, { x: 96, y: 1030, w: 110, h: 40 },
      { x: BOARD.x - 54, y: BOARD.y - 52, w: 108, h: 58 }, { x: 240, y: 326, w: 80, h: 136 }, { x: 314, y: 370, w: 86, h: 72 },
      { x: 0, y: 416, w: 420, h: 48 }, { x: H[0] - 50, y: H[1] - 6, w: L0.x - H[0] + 66, h: L0.y - H[1] + 12 }, { x: J.x + 12, y: J.y - 36, w: 30, h: 30 }
    ];
    STOPS.forEach(st => { const hw = 50 * st.s; blocked.push({ x: st.x - hw, y: st.y - 100 * st.s, w: hw * 2, h: 100 * st.s + 10 }); if (st.box) blocked.push({ x: st.box.x - 4, y: st.box.y - 4, w: st.box.w + 8, h: st.box.h + 8 }); });
    const hit = (x, y, rad) => blocked.some(b => x + rad > b.x && x - rad < b.x + b.w && y + rad > b.y && y - rad < b.y + b.h) || Math.abs(x - roadX(y)) < ROAD_W / 2 + rad + 4
      || (y > SVC_TOP - 20 && y < EXIT_Y + 10 && x < roadX(y) && x > svcX(y) - 10 - rad - 6);
    let placed = 0;
    for (let k = 0; k < 600 && placed < 38; k++) {
      const x = 10 + r() * 380, y = 30 + r() * 1140, s = .7 + r() * .5;
      if (hit(x, y - 9 * s, 12 * s)) continue;
      blocked.push({ x: x - 12 * s, y: y - 22 * s, w: 24 * s, h: 24 * s });
      el("g", { transform: `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})` }, g,
        `<ellipse cx='0' cy='1' rx='8' ry='2' fill='#5f8a33' opacity='.35'/><path d='M0,0 V-7' stroke='#6b4420' stroke-width='2.2'/>
       <circle cx='-4' cy='-11' r='6' fill='${k % 3 ? "#79b04a" : "#8fbd58"}' stroke='#4e7529' stroke-width='.9'/><circle cx='4' cy='-12' r='6.4' fill='${k % 3 ? "#8cc256" : "#6aa13f"}' stroke='#4e7529' stroke-width='.9'/><circle cx='0' cy='-17' r='6' fill='${k % 2 ? "#8fbd58" : "#79b04a"}' stroke='#4e7529' stroke-width='.9'/>`);
      placed++;
    }
  }
  growTrees();

  /* ---------- the cars: the invite's tourer, smaller, facing the way they drive; maroon from Indore, teal from the Manpur side ---------- */
  const carLayer = $("carLayer");
  const garland = [];
  [[-54, -28], [-28, -2], [-2, 22]].forEach(([a, b]) => {
    for (let k = 0; k <= 7; k++) {
      const t = k / 7, x = a + (b - a) * t, y = -33.5 + Math.sin(Math.PI * t) * 5.5;
      garland.push(`<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${k % 7 === 0 ? 2.6 : 1.9}' fill='${k % 7 === 0 ? "#d9536d" : k % 2 ? "#f2b705" : "#e8862a"}'/>`);
    }
  });
  const wheel = cx => `<g class='wheel' data-cx='${cx}' transform='translate(${cx},-10)'><circle r='11.5' fill='#2b2418'/><circle r='8.6' fill='none' stroke='#f4ecd8' stroke-width='2.4'/><circle r='7.2' fill='#5e1a24'/>
${[0, 45, 90, 135].map(a => `<rect x='-.5' y='-7' width='1' height='14' fill='#e6cf95' transform='rotate(${a})'/>`).join("")}<circle r='2.8' fill='#e6cf95' stroke='#8a6a35' stroke-width='.6'/></g>`;
  const CAR = `<ellipse cx='0' cy='1.5' rx='60' ry='4.2' fill='#3b3920' opacity='.16'/>
<path d='M-50,-36 Q-50,-47 -40,-47 L-4,-47 Q4,-47 4,-38 L4,-36 Z' fill='#c9a46a'/>
<path d='M-46,-44 L-2,-44' stroke='#a9834c' stroke-width='.8'/>
<path d='M15,-37 L21,-37 L16.5,-59 L12,-59 Z' fill='rgba(210,228,232,.4)' stroke='url(#rmCarChrome)' stroke-width='1.6' stroke-linejoin='round'/>
<path d='M-62,-16 C-63,-27 -60,-35 -49,-37 L16,-37.5 C32,-37.5 46,-35.5 54,-31 C60,-28 63,-22.5 63,-17 L63,-14 L46.5,-14 A13.5,13.5 0 0 0 19.5,-14 L-19.5,-14 A13.5,13.5 0 0 0 -46.5,-14 L-62,-14 Z' fill='url(#rmCarBody)'/>
<path d='M-58,-35.2 L16,-35.8 C30,-35.8 44,-34 52,-30' fill='none' stroke='rgba(255,240,220,.45)' stroke-width='1' stroke-linecap='round'/>
<path d='M-61,-25 L61.5,-23.5' stroke='#d6b46a' stroke-width='1.1'/>
<path d='M-12,-35 L-12,-15' stroke='rgba(0,0,0,.28)' stroke-width='.8'/>
<rect x='-9.5' y='-31' width='5' height='1.4' rx='.7' fill='url(#rmCarChrome)'/>
<rect x='-19.5' y='-15.5' width='39' height='2.6' rx='1.2' fill='#3b2a20'/>
<path d='M30,-37 L60,-23' stroke='#f3b6c3' stroke-width='1.4' opacity='.95'/>
<circle cx='38' cy='-39' r='3.4' fill='#d9536d'/><circle cx='34.6' cy='-38' r='2.4' fill='#f2b705'/><circle cx='41.4' cy='-38' r='2.4' fill='#e8862a'/><circle cx='38' cy='-39' r='1.2' fill='#a8304b'/>
<circle cx='53' cy='-33' r='4.2' fill='url(#rmCarChrome)'/><circle cx='53.6' cy='-33' r='2.7' fill='#fff6d5'/>
<rect x='61' y='-19' width='4.2' height='5.6' rx='1.6' fill='url(#rmCarChrome)'/><rect x='-65' y='-19' width='4.2' height='5.6' rx='1.6' fill='url(#rmCarChrome)'/>
<rect x='-63' y='-31' width='2.6' height='5' rx='1' fill='#e04a3a'/>
${garland.join("")}${wheel(-33)}${wheel(33)}`;
  const SC = .34;
  const car = el("g", {}, carLayer);
  const carBody = el("g", { transform: `scale(${-SC},${SC})` }, car, CAR);
  const wheels = [...carBody.querySelectorAll(".wheel")];
  const car2 = el("g", {}, carLayer);
  const carBody2 = el("g", { transform: `scale(${-SC},${SC})` }, car2, CAR.replace(/url\(#rmCarBody\)/g, "url(#rmCarBody2)"));
  const wheels2 = [...carBody2.querySelectorAll(".wheel")];
  function placeOn(path, g, ws, d) {
    const p = path.getPointAtLength(d);
    g.setAttribute("transform", `translate(${p.x.toFixed(2)},${(p.y + 4).toFixed(2)})`);
    const ang = -(d / (11.5 * SC)) * 180 / Math.PI;
    ws.forEach(w => w.setAttribute("transform", `translate(${w.dataset.cx},-10) rotate(${ang.toFixed(1)})`));
  }
  const TL = trailPath.getTotalLength();
  const TL2 = trailPath2.getTotalLength(), PARK2 = TL2 - 50;   // parks just short of the gate, beside the Indore car
  const placeCar = d => placeOn(trailPath, car, wheels, d);
  const placeCar2 = d => placeOn(trailPath2, car2, wheels2, d);

  /* ---------- the lane-change cloud by the green board ---------- */
  const bub = el("g", { class: "rmbubble" }, $("bubbleLayer"));
  const BX = 40, BY = 300, BW = 156, BHT = 50;
  const bumps = [];
  for (let x = BX + 14; x <= BX + BW - 14; x += 21) { bumps.push([x, BY + 7, 13]); bumps.push([x + 6, BY + BHT - 7, 13]); }
  bumps.push([BX + 7, BY + BHT / 2, 16], [BX + BW - 7, BY + BHT / 2, 16]);
  const lane = half(330, 1);
  const tail = [[BX + BW + 17, BY + 18, 5.2], [BX + BW + 30, BY + 14, 3.4]];
  bumps.concat(tail).forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "#fffaf0", stroke: "#a6824f", "stroke-width": 2.4 }, bub));
  bumps.forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "#fffaf0" }, bub));
  el("rect", { x: BX + 6, y: BY + 6, width: BW - 12, height: BHT - 12, fill: "#fffaf0" }, bub);
  el("text", { x: BX + BW / 2, y: BY + 21, "text-anchor": "middle", style: "font:italic 700 14px var(--f-text);fill:#3b3920" }, bub,
    `<tspan x='${BX + BW / 2}'>${T("Hi we need to change")}</tspan><tspan x='${BX + BW / 2}' dy='16'>${T("lane from here")}</tspan>`);
  // how far along the trail the lane change happens
  let dLane = 0, best = 1e9;
  for (let d = 0; d <= TL; d += 2) { const q = trailPath.getPointAtLength(d), e = Math.hypot(q.x - lane.x, q.y - lane.y); if (e < best) { best = e; dLane = d; } }
  const showBubble = d => bub.classList.toggle("on", d > dLane - 110 && d < dLane + 170);

  if (reduce) { placeCar(TL); placeCar2(PARK2); bub.classList.add("on"); return () => { alive = false; }; }
  placeCar(0); placeCar2(0);
  /* the whole drive takes 15 seconds; it starts when the map scrolls into view and pauses off screen.
     The Manpur car drives at the same speed, so it gets there first and waits. */
  const DRIVE = 15000, HOLD_START = 1200, HOLD_END = 3000, CYCLE = HOLD_START + DRIVE + HOLD_END;
  const DRIVE2 = DRIVE * PARK2 / TL;
  const ease = t => (1 - Math.cos(Math.PI * t)) / 2;
  let elapsed = 0, lastT = null, raf = 0, onScreen = false;
  function tick(now) {
    raf = 0;
    if (!alive || !onScreen || document.hidden) return;
    if (lastT != null) elapsed += Math.min(100, now - lastT);
    lastT = now;
    const t = elapsed % CYCLE;
    const k = t < HOLD_START ? 0 : t > HOLD_START + DRIVE ? 1 : ease((t - HOLD_START) / DRIVE);
    placeCar(k * TL);
    placeCar2((t < HOLD_START ? 0 : t > HOLD_START + DRIVE2 ? 1 : ease((t - HOLD_START) / DRIVE2)) * PARK2);
    showBubble(k * TL);
    raf = requestAnimationFrame(tick);
  }
  const run = () => { if (!raf && alive && onScreen && !document.hidden) { lastT = null; raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; run(); }, { threshold: .12 });
  io.observe(svg);
  document.addEventListener("visibilitychange", run);
  return () => {
    alive = false;
    io.disconnect();
    document.removeEventListener("visibilitychange", run);
    if (raf) cancelAnimationFrame(raf);
  };
}
function HowToReach({ lang }) {
  const ref = useRef(null);
  const pref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    svg.innerHTML = RM_SVG;
    let undo = () => {};
    try {
      undo = buildRouteMap(svg) || undo;
    } catch (e) {
      console.error(e);
    }
    return () => undo();
  }, [lang]);
  return h("section", {
    className: "panel reach-panel",
    ref: pref
  }, h("p", {
    className: "eyebrow"
  }, "How to reach"), h("h2", {
    className: "name title"
  }, "Finding Heaven Space"), h("p", {
    className: "italic"
  }, "Find the side you're coming from, then follow its little car."), h("div", {
    className: "rmap"
  }, h("svg", {
    ref,
    "data-noi18n": true,
    viewBox: "0 0 400 1200",
    role: "img",
    "aria-label": RM_LABEL
  })), h("h3", null, "Turn by turn"), RM_ROUTES.map((r, ri) => h(React.Fragment, {
    key: r.k
  }, h("p", {
    className: "routeh " + r.k + (ri ? "" : " first")
  }, h("span", {
    className: "sw",
    "aria-hidden": "true"
  }), r.name), h("ol", {
    className: "rsteps " + r.k,
    "data-noi18n": true
  }, (lang === "hi" ? r.hi : r.en).map((s, k) => h("li", {
    key: k
  }, h("span", {
    className: "n",
    "aria-hidden": "true"
  }, k + 1), h("p", {
    className: "t",
    dangerouslySetInnerHTML: {
      __html: s
    }
  })))))), h("p", {
    className: "fine"
  }, "The drawing isn't to scale. Use Google Maps for live directions."), h(ScrollMore, {
    panel: pref
  }));
}

/* Google Maps button on the venue card, with a bobbing pointer and "tap here to open" under it */
function MapsCta(){
  return h("div", { className: "mapcta" },
    h("a", { className: "mapbtn", href: MAPS_URL, target: "_blank", rel: "noopener" },
      h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { fill: "currentColor", d: "M12 2.5c-3.6 0-6.5 2.8-6.5 6.4 0 4.6 5.4 11 6 11.7.3.3.7.3 1 0 .6-.7 6-7.1 6-11.7 0-3.6-2.9-6.4-6.5-6.4Zm0 9a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z" })),
      "Open in Google Maps"),
    h("span", { className: "tapnote", "aria-hidden": "true" },
      h("svg", { viewBox: "0 0 40 30" },
        h("path", { d: "M30,27 C22,25 14,19 12,5", fill: "none", stroke: "#8e1b3a", strokeWidth: 2, strokeLinecap: "round" }),
        h("path", { d: "M6.5,10.5 L12,4 L16.5,10.8", fill: "none", stroke: "#8e1b3a", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" })),
      h("span", null, "tap here to open")));
}

/* ---------- Car (placeholder, faces right) ---------- */
function Car({ look, prevLook, refs }) {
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
            <g ref={refs.prevCouple} opacity={0}>{prevLook != null && prevLook !== look && <Couple look={prevLook} armRef={refs.prevArm} />}</g>
            <g ref={refs.curCouple}><Couple look={look} armRef={refs.arm} /></g>
          </g>
        </g>
        <g ref={refs.sparkle} pointerEvents="none">
          {Array.from({ length: 10 }, (_, k) => <path key={k} d="M0,-3.4 L0.8,-0.8 L3.4,0 L0.8,0.8 L0,3.4 L-0.8,0.8 L-3.4,0 L-0.8,-0.8 Z" fill={k % 3 ? "#f3d98a" : "#fffaf0"} opacity={0} stroke="#c8a04a" strokeWidth={0.3} />)}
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
/* The same maroon-and-gold tourer seen from the front, for the drive on the map between celebrations, so the couple
   ride toward the guest down the winding road instead of sliding along it side-on (their ask, Dec 9). It takes the
   same refs as Car, so the bob, the outfit change, the waving arm and the sparkles all still work; the wheel refs are
   empty groups because a tyre seen head-on does not turn. */
function CarFront({
  look,
  prevLook,
  refs
}) {
  const E = React.createElement;
  const garland = [];
  [[-44, 0], [0, 44]].forEach(([a, b], s) => {
    for (let k = 0; k <= 9; k++) {
      const t = k / 9,
        x = a + (b - a) * t,
        y = -35 + Math.sin(Math.PI * t) * 6;
      garland.push(E("circle", {
        key: `${s}-${k}`,
        cx: x,
        cy: y,
        r: k % 9 === 0 ? 2.6 : 1.9,
        fill: k % 9 === 0 ? "#d9536d" : k % 2 ? "#f2b705" : "#e8862a"
      }));
    }
  });
  const tyre = x => E("rect", {
    key: "t" + x,
    x: x - 7.5,
    y: -22,
    width: 15,
    height: 22.5,
    rx: 4.5,
    fill: "#2b2418"
  });
  const lamp = x => E("g", {
    key: "l" + x
  }, E("circle", {
    cx: x,
    cy: -24,
    r: 6.8,
    fill: "url(#carChromeF)"
  }), E("circle", {
    cx: x,
    cy: -24,
    r: 4.5,
    fill: "#fff6d5"
  }), E("circle", {
    cx: x - 1.4,
    cy: -25.4,
    r: 1.3,
    fill: "#fffef6"
  }));
  return E("g", {
    ref: refs.squash
  }, E("defs", null, E("linearGradient", {
    id: "carBodyF",
    x1: "0",
    y1: "0",
    x2: "0",
    y2: "1"
  }, E("stop", {
    offset: "0",
    stopColor: "#a33a46"
  }), E("stop", {
    offset: "0.55",
    stopColor: "#7d2230"
  }), E("stop", {
    offset: "1",
    stopColor: "#561520"
  })), E("linearGradient", {
    id: "carChromeF",
    x1: "0",
    y1: "0",
    x2: "0",
    y2: "1"
  }, E("stop", {
    offset: "0",
    stopColor: "#fbf3dc"
  }), E("stop", {
    offset: "1",
    stopColor: "#b59a64"
  }))), E("g", {
    ref: refs.bob
  }, E("ellipse", {
    cx: 0,
    cy: 1.5,
    rx: 56,
    ry: 4.2,
    fill: "#3b3920",
    opacity: 0.16
  }), E("path", {
    d: "M-44,-36 Q-44,-48 -34,-48 L34,-48 Q44,-48 44,-36 Z",
    fill: "#c9a46a"
  }), E("path", {
    d: "M-40,-45 L40,-45",
    stroke: "#a9834c",
    strokeWidth: 0.8
  }), E("g", {
    clipPath: "url(#seatClip)"
  }, E("g", {
    transform: "translate(9.5,0)"
  }, E("g", {
    ref: refs.couple
  }, E("g", {
    ref: refs.prevCouple,
    opacity: 0
  }, prevLook != null && prevLook !== look && E(Couple, {
    look: prevLook,
    armRef: refs.prevArm
  })), E("g", {
    ref: refs.curCouple
  }, E(Couple, {
    look: look,
    armRef: refs.arm
  }))))), E("g", {
    ref: refs.sparkle,
    pointerEvents: "none"
  }, Array.from({
    length: 10
  }, (_, k) => E("path", {
    key: k,
    d: "M0,-3.4 L0.8,-0.8 L3.4,0 L0.8,0.8 L0,3.4 L-0.8,0.8 L-3.4,0 L-0.8,-0.8 Z",
    fill: k % 3 ? "#f3d98a" : "#fffaf0",
    opacity: 0,
    stroke: "#c8a04a",
    strokeWidth: 0.3
  }))), E("path", {
    d: "M-31,-36 L-27,-57 L27,-57 L31,-36 Z",
    fill: "rgba(210,228,232,.3)",
    stroke: "url(#carChromeF)",
    strokeWidth: 1.6,
    strokeLinejoin: "round"
  }), E("path", {
    d: "M0,-57 L0,-36",
    stroke: "url(#carChromeF)",
    strokeWidth: 1.1
  }), tyre(-41), tyre(41), E("path", {
    d: "M-54,-13 C-55.5,-24 -53,-33 -44,-36.5 L44,-36.5 C53,-33 55.5,-24 54,-13 Z",
    fill: "url(#carBodyF)"
  }), E("path", {
    d: "M-43,-34.6 L43,-34.6",
    stroke: "rgba(255,240,220,.45)",
    strokeWidth: 1,
    strokeLinecap: "round"
  }), E("rect", {
    x: -12,
    y: -31,
    width: 24,
    height: 16,
    rx: 3.4,
    fill: "url(#carChromeF)"
  }), [-7, -3.5, 0, 3.5, 7].map(x => E("rect", {
    key: "g" + x,
    x: x - 0.55,
    y: -28.5,
    width: 1.1,
    height: 11,
    rx: 0.5,
    fill: "#5e1a24",
    opacity: 0.75
  })), lamp(-32), lamp(32), E("circle", {
    cx: -46.5,
    cy: -18.5,
    r: 1.9,
    fill: "#f2b705"
  }), E("circle", {
    cx: 46.5,
    cy: -18.5,
    r: 1.9,
    fill: "#f2b705"
  }), E("rect", {
    x: -57,
    y: -15,
    width: 114,
    height: 4.4,
    rx: 2.2,
    fill: "url(#carChromeF)"
  }), E("rect", {
    x: -9,
    y: -11.6,
    width: 18,
    height: 5.2,
    rx: 1,
    fill: "#fffaf0",
    stroke: "#b59a64",
    strokeWidth: 0.6
  }), garland, E("circle", {
    cx: 0,
    cy: -36.5,
    r: 3.4,
    fill: "#d9536d"
  }), E("circle", {
    cx: -3.4,
    cy: -35.5,
    r: 2.4,
    fill: "#f2b705"
  }), E("circle", {
    cx: 3.4,
    cy: -35.5,
    r: 2.4,
    fill: "#e8862a"
  }), E("circle", {
    cx: 0,
    cy: -36.5,
    r: 1.2,
    fill: "#a8304b"
  }), E("g", {
    ref: refs.w1
  }), E("g", {
    ref: refs.w2
  })));
}

const GULAL = ["rgba(232,69,123,.68)", "rgba(243,156,18,.66)", "rgba(31,181,165,.58)", "rgba(247,208,56,.66)", "rgba(92,184,92,.52)", "rgba(59,130,246,.5)", "rgba(214,72,160,.56)"];
const PUFFS = [[8, 12], [88, 10], [50, 2], [4, 58], [96, 52], [22, 96], [80, 94]];
// Each source emits n puffs in a loop; each starts small, rises, swells and fades. Delays spread them so the stream never gaps.
const plumes = (sources, n, size) => sources.flatMap(([x, dir], e) => Array.from({ length: n }, (_, k) => {
  const t = 5.2 + ((k * 7 + e * 3) % 5) * 0.45;
  return <i key={e + "-" + k} className="plume" style={{ left: x + "%", "--s": size + "vmin", "--c": GULAL[(k + e * 3) % GULAL.length], "--t": t.toFixed(2) + "s",
    "--d": ((k * t) / n).toFixed(2) + "s", "--dx": (dir * (6 + (k % 4) * 6) + (dir ? 0 : (k % 2 ? 10 : -10))) + "vw", "--dy": -(62 + (k % 3) * 14) + "vh", "--g": (2.4 + (k % 3) * 0.5).toFixed(1) }} />;
}));
function Smoke() {
  return (
    <>
      <div className="fx fx-back" aria-hidden="true">
        {PUFFS.map(([x, y], k) => (
          <i key={k} className="puff" style={{ left: x + "%", top: y + "%", "--c": GULAL[k], "--d": (k * 0.18).toFixed(2) + "s", "--t": 7 + (k % 3) * 2 + "s", "--s": 66 + (k % 3) * 12 + "vmin" }} />
        ))}
      </div>
      <div className="fx fx-back" aria-hidden="true">{plumes([[6, 1], [94, -1], [50, 0]], 7, 34)}</div>
      <div className="fx fx-front" aria-hidden="true">{plumes([[0, 1], [100, -1]], 5, 24)}</div>
    </>
  );
}


const SPARK = ["#ffd36b", "#ff8fb8", "#bfe0ff", "#fff4d6", "#f7a8c4", "#e7c77a"]; // Dec 11: gold, rose, sky blue and white, to sit with the Reception image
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
/* Card backgrounds: fetched and decoded ahead, so a card never opens on a blank page (Dec 11) */
const BG_READY = new Set();
const BG_LOADING = {};
function preloadBg(src) {
  if (!src || BG_LOADING[src]) return;
  const im = new Image();
  im.decoding = "async";
  im.src = src;
  BG_LOADING[src] = im;
  const done = () => BG_READY.add(src);
  (im.decode ? im.decode() : Promise.reject()).then(done, () => {
    im.complete ? done() : im.addEventListener("load", done, {
      once: true
    });
  });
}
function preloadAllBgs(first) {
  const order = FUNCS.map((f, k) => k);
  if (first != null) order.sort((a, b) => (a < first) - (b < first) || a - b);
  order.forEach(k => preloadBg(FUNCS[k].bg));
}

function FnCard({ f }) {
  const [bgOn, setBgOn] = useState(() => !f.bg || BG_READY.has(f.bg));
  const bgRef = useRef(null);
  useLayoutEffect(() => { if (!bgOn && bgRef.current && bgRef.current.complete && bgRef.current.naturalWidth) setBgOn(true); }, [f.bg]);
  return (
    <div className={`fn ${f.cls}`}>
      {f.feathers && !f.bg && (
        <>
          <img className="feather tl" src="img/feather-tl.webp" alt="" width="245" height="340" />
          <img className="feather br" src="img/feather-br.webp" alt="" width="211" height="316" />
        </>
      )}
      {f.bg && <img className={bgOn ? "fbg ld" : "fbg"} ref={bgRef} src={f.bg} alt="" width="720" height="1280" decoding="async" onLoad={() => { BG_READY.add(f.bg); setBgOn(true); }} />}
      {f.scene === "ganesh" && !f.bg && <span className="gbg" aria-hidden="true" />}
      {!f.bg && <svg className="cardArt" viewBox="0 0 90 160" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CARD_ART[f.scene] }} />}
        <span className="col">
          <span className="fdate" data-in>{f.d}<sup>{f.sfx}</sup></span>
          <span className="fday" data-in>{f.day}</span>
          <span className="fname" data-in>{f.name}</span>
          <span className="ftime" data-in>{f.time}</span>
          <span className="fvenue" data-in>{venueLines(f)}</span>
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
  const sref = useRef(null);
  const [more, setMore] = useState(false); // more of the invitation is below, so show the scroll cue
  useEffect(() => {
    const el = sref.current;
    if (!el) return;
    const chk = () => setMore(el.clientHeight > 0 && el.scrollHeight - el.scrollTop - el.clientHeight > 28);
    chk();
    el.addEventListener("scroll", chk, { passive: true });
    window.addEventListener("resize", chk);
    const ro = window.ResizeObserver ? new ResizeObserver(chk) : null;
    if (ro) ro.observe(el);
    const t = setTimeout(chk, 1200);
    return () => {
      el.removeEventListener("scroll", chk);
      window.removeEventListener("resize", chk);
      if (ro) ro.disconnect();
      clearTimeout(t);
    };
  }, []);
  return (
    <div className="sheet">
      <div className="sheetScroll" ref={sref}>
        <img className="logo" src="img/logo.webp" alt="Shreya and Vinamra wedding logo" data-reveal />
        <p className="eyebrow" data-reveal>Wedding Invitation</p>
        <p className="italic" data-reveal>Shri Nilesh Rathi &amp; Smt. Krishna Rathi<br />request your presence at the wedding of</p>
        <h1 className="name couple" data-reveal>Vinamra Rathi</h1>
        <p className="and" data-reveal>and</p>
        <h1 className="name couple" data-reveal>Shreya Ladha</h1>
        <p className="italic" data-reveal>Shri Madhav Ladha &amp; Smt. Meena Ladha</p>
        <CalAdd />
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
        <button type="button" className={`scrollcue${more ? "" : " gone"}`} aria-hidden={!more} tabIndex={more ? 0 : -1}
          onClick={() => sref.current && sref.current.scrollBy({ top: sref.current.clientHeight * 0.8, behavior: reduceMotion ? "auto" : "smooth" })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Scroll up to read more
        </button>
        <button id="start" className="primary" onClick={onStart}>Ride to the celebrations</button>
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
          <a className="wa-btn" href={ready ? href("917354513427") : undefined} aria-disabled={!ready} target="_blank" rel="noopener">Send to <b>Vinamra</b> <SideTag side="groom" /></a>
          <a className="wa-btn" href={ready ? href("916262734181") : undefined} aria-disabled={!ready} target="_blank" rel="noopener">Send to <b>Shreya</b> <SideTag side="bride" /></a>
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
  const [sent, setSent] = useState(""); // "", "sending", "done", "error"
  async function submit(e) {
    e.preventDefault();
    if (!ready || sent === "sending") return;
    if (!RSVP_SHEET_URL) return window.open(href, "_blank", "noopener"); // shortcut: WhatsApp until the sheet URL is set, then the sheet
    setSent("sending");
    const ceremonies = going ? FUNCS.filter((f) => cer.includes(f.name)).map((f) => f.name).join(", ") : "";
    try {
      // no-cors: Apps Script sends no CORS headers, so the reply is opaque; a network failure still throws
      await fetch(RSVP_SHEET_URL, { method: "POST", mode: "no-cors", body: new URLSearchParams({ name: name.trim(), attending: going ? "Yes" : "No", guests: going ? count : 0, ceremonies, note: note.trim() }) });
      setSent("done");
    } catch {
      setSent("error");
    }
  }
  return (
    <section className="panel">
      <img className="corner tr" src="img/c7-tr.jpg" alt="" />
      <p className="italic">Your gracious presence will make our celebration truly special</p>
      <h2 className="name rsvp">RSVP</h2>
      <form className="rs-form" onSubmit={submit}>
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
              <span className="rs-count" aria-live="polite">{count === 1 ? "Just you" : count + (LANG === "hi" ? " मेहमान" : " guests")}</span>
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
        {sent === "done" ? (
          <p className="rs-done" role="status">{LANG === "hi" ? "धन्यवाद, " + name.trim().split(" ")[0] + "! आपका जवाब हमें मिल गया है।" : "Thank you, " + name.trim().split(" ")[0] + "! Your reply has reached us."}</p>
        ) : (
          <button type="submit" className="rs-send" disabled={!ready || sent === "sending"}>{sent === "sending" ? "Sending…" : "Submit"}</button>
        )}
        {sent === "error" && <p className="rs-hint" role="alert">That didn't go through. <a href={href} target="_blank" rel="noopener">Send it on WhatsApp instead</a>.</p>}
        {!sent && <p className="rs-hint">{ready ? "Your reply goes straight to the family." : going ? "Add your name and pick a ceremony to reply." : "Add your name to reply."}</p>}
      </form>
      <div className="contacts">
        <p className="eyebrow">Or call us</p>
        <div className="teams">
          {TEAMS.map(([side, people]) => (
            <div className="team" key={side}>
              <p className="team-h"><SideTag side={side}>Team {side === "groom" ? "Groom" : "Bride"}</SideTag></p>
              {people.map(([n, tel]) => <p className="row" key={tel}>{n}<a className="tel" href={"tel:+91" + tel.replace(/ /g, "")}>+91 {tel}</a></p>)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Finale({ onReplay, finaleRef, lang, setLang }) {
  const cd = useCountdown(WEDDING_AT);
  const pad = (v) => String(v).padStart(2, "0");
  return (
    <div className="finale" ref={finaleRef} role="dialog" aria-label="Venue, directions, countdown, wishes and RSVP">
      <div className="finaleInner">
        <div className="finaleTop"><LangSwitch lang={lang} setLang={setLang} /></div>
        <section className="panel venue-panel">
          <img className="corner tr" src="img/c8-tr.jpg" alt="" />
          <p className="eyebrow">You have arrived</p>
          <h2 className="name vname">{VENUE}</h2>
          <p className="addr">Mhow-Manpur Road,<br />Indore</p>
          <MapsCta />
        </section>
        <HowToReach lang={lang} />
        <section className="panel days-panel">
          <p className="eyebrow">Counting down</p>
          {cd.done ? (
            <p className="name cd-done">The wedding day is here</p>
          ) : (
            <div className="cd" role="timer" aria-label="Time left until 2 February">
              {[["d", "D"], ["h", "H"], ["m", "M"], ["s", "S"]].map(([k, l]) => (
                <div className="unit" key={k}><span className="num">{k === "d" ? cd[k] : pad(cd[k])}</span><span className="lbl">{l}</span></div>
              ))}
            </div>
          )}
          <ol className="list">
            {FUNCS.map((f) => (
              <li key={f.name}>
                <span className="dot" />
                <span className="ln"><b>{f.name}</b><small>{venueLines(f, true)}</small></span>
                <span className="when">{f.short}<small>{f.t}</small></span>
              </li>
            ))}
          </ol>
        </section>
        <PreWedding />
        <Wishes />
        <Rsvp />
        <div className="endActions">
          <button id="replay" className="primary" onClick={onReplay}>Replay the journey</button>
        </div>
        <Closing finaleRef={finaleRef} />
      </div>
    </div>
  );
}

/* ---------- Closing section (v14): a closing note, share / copy / back to top, and the footer ---------- */
const INVITE_FALLBACK_URL = "https://claude.ai/artifact/Jiv34wxcG8gW3684qLkt43"; // used only while the page runs inside a preview frame
function inviteUrl() {
  try {
    if (window.top === window && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) return location.origin + location.pathname;
  } catch (e) {}
  return INVITE_FALLBACK_URL;
}
function shareText() {
  return LANG === "hi"
    ? "विनम्र एवं श्रेया के विवाह में आप सादर आमंत्रित हैं। 1–2 फ़रवरी 2027, हेवन स्पेस रिसॉर्ट, इंदौर। निमंत्रण यहाँ देखें: " + inviteUrl()
    : "You're invited to Vinamra & Shreya's wedding, 1–2 February 2027 at Heaven Space Resort, Indore. Open the invitation: " + inviteUrl();
}
function copyText(s) {
  const legacy = () => {
    const ta = document.createElement("textarea");
    ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    ta.remove();
    return ok;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s).then(() => true, legacy);
  return Promise.resolve(legacy());
}
function Closing({ finaleRef }) {
  const [copied, setCopied] = useState(false);
  const tRef = useRef(0);
  useEffect(() => () => clearTimeout(tRef.current), []);
  const copy = () => copyText(inviteUrl()).then(ok => {
    if (!ok) { window.prompt("Copy this link", inviteUrl()); return; }
    setCopied(true); clearTimeout(tRef.current); tRef.current = setTimeout(() => setCopied(false), 2200);
  });
  const top = () => { const sc = finaleRef.current; if (sc) sc.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); };
  const ico = d => h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { d, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }));
  const spark = (x, y, s) => h("path", { d: `M${x},${y - s} Q${x + s * .18},${y - s * .18} ${x + s},${y} Q${x + s * .18},${y + s * .18} ${x},${y + s} Q${x - s * .18},${y + s * .18} ${x - s},${y} Q${x - s * .18},${y - s * .18} ${x},${y - s} Z`, fill: "#c9a96a" });
  return h("section", { className: "closing" },
    h("svg", { className: "orn", viewBox: "0 0 400 64", "aria-hidden": "true" },
      h("defs", null, h("linearGradient", { id: "ornG", x1: 0, x2: 0, y1: 0, y2: 1 }, h("stop", { offset: 0, stopColor: "#e3c98f" }), h("stop", { offset: 1, stopColor: "#a6824f" })),
        h("linearGradient", { id: "ornL", x1: 0, x2: 1 }, h("stop", { offset: 0, stopColor: "#a6824f", stopOpacity: 0 }), h("stop", { offset: 1, stopColor: "#a6824f" })),
        h("linearGradient", { id: "ornR", x1: 1, x2: 0 }, h("stop", { offset: 0, stopColor: "#a6824f", stopOpacity: 0 }), h("stop", { offset: 1, stopColor: "#a6824f" }))),
      h("path", { d: "M14,36 H138 q10,0 14,-5 q4,-6 -2,-8 q-5,-1 -4,4", fill: "none", stroke: "url(#ornL)", strokeWidth: 1.3 }),
      h("path", { d: "M386,36 H262 q-10,0 -14,-5 q-4,-6 2,-8 q5,-1 4,4", fill: "none", stroke: "url(#ornR)", strokeWidth: 1.3 }),
      h("path", { d: "M160,44 Q200,8 240,44", fill: "none", stroke: "#a6824f", strokeWidth: 1.2 }),
      h("path", { d: "M166,46 Q200,52 234,46", fill: "none", stroke: "#a6824f", strokeWidth: 1.6, strokeLinecap: "round" }),
      h("circle", { cx: 166, cy: 46, r: 1.8, fill: "#7f6032" }), h("circle", { cx: 234, cy: 46, r: 1.8, fill: "#7f6032" }),
      h("path", { d: "M200,44 C188,40 178,30 180,22 C190,24 198,34 200,44 Z", fill: "url(#ornG)", stroke: "#7f6032", strokeWidth: .8 }),
      h("path", { d: "M200,44 C212,40 222,30 220,22 C210,24 202,34 200,44 Z", fill: "url(#ornG)", stroke: "#7f6032", strokeWidth: .8 }),
      h("path", { d: "M200,44 C192,34 192,20 200,10 C208,20 208,34 200,44 Z", fill: "url(#ornG)", stroke: "#7f6032", strokeWidth: .9 }),
      h("circle", { cx: 200, cy: 41, r: 2.2, fill: "#fffaf0" }),
      spark(30, 24, 4.5), spark(370, 24, 4.5), spark(64, 12, 3), spark(338, 12, 3)),
    h("p", { className: "closing-msg" }, "We can't wait to celebrate love, laughter and memories to keep with our dear family and friends."),
    h("p", { className: "closing-from" }, "With warm regards from the Rathi & Ladha families"),
    h("div", { className: "closing-btns" },
      h("a", { className: "cbtn wa", href: "https://wa.me/?text=" + encodeURIComponent(shareText()), target: "_blank", rel: "noopener" },
        ico("M18 8a3 3 0 1 0-2.8-4M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 10.5l6.8-4M8.6 13.5l6.8 4"), "Share on WhatsApp"),
      h("button", { type: "button", className: "cbtn" + (copied ? " done" : ""), onClick: copy },
        copied ? ico("M5 12.5l4.5 4.5L19 7.5") : ico("M9 9h10v11H9zM5 15V4h10"), h("span", { key: copied ? "c" : "n" }, copied ? "Link copied" : "Copy Invitation Link")),
      h("button", { type: "button", className: "cbtn gold", onClick: top }, ico("M12 19V5M6 11l6-6 6 6"), "Back to Top")),
    h("footer", { className: "closing-foot" },
      h("p", { className: "cf-where" },
        h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { d: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z", fill: "none", stroke: "currentColor", strokeWidth: 1.7 }), h("circle", { cx: 12, cy: 10, r: 2.3, fill: "none", stroke: "currentColor", strokeWidth: 1.7 })),
        h("span", null, "Heaven Space Resort, Mhow‑Manpur Road, Indore")),
      h("p", { className: "cf-when" }, "1–2 February 2027"),
      h("p", { className: "cf-love" }, h("span", null, "Crafted with love for Vinamra & Shreya"),
        h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, h("path", { d: "M12 20.5S3.5 15 3.5 9.2A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.6C20.5 15 12 20.5 12 20.5z", fill: "#8e1b3a" })))));
}

/* ---------- App ---------- */
function App() {
  const [phase, setPhase] = useState("cover"); // cover, intro, driving, arrived, finale
  const [lang, setLang] = useState("en"); // English by default; the switcher sits top right on every screen
  LANG = lang;
  useLayoutEffect(() => applyLang(lang), [lang]);
  const [stop, setStop] = useState(-1);
  const [cardShut, setCardShut] = useState(false); // the card was closed with its cross; Back and Next stay
  const wasShut = useRef(false);
  const [look, setLook] = useState(0);
  const [prevLook, setPrevLook] = useState(null);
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
  const refs = { squash: useRef(null), bob: useRef(null), couple: useRef(null), arm: useRef(null), w1: useRef(null), w2: useRef(null),
    prevArm: useRef(null), prevCouple: useRef(null), curCouple: useRef(null), sparkle: useRef(null) };
  const armApply = useRef(() => {});
  useLayoutEffect(() => armApply.current(), [look, prevLook]);
  const rideRef = useRef(null);
  const ridePathRef = useRef(null);
  const rideCarRef = useRef(null);
  const rideScale = useRef(0.83);
  useEffect(() => {
    // decode the logo ahead, so the first run (the cover tap) does not stall while the phone unpacks it
    const im = new Image();
    im.src = "img/logo.webp";
    im.decode && im.decode().catch(() => {});
    // then the six card backgrounds, first card first, while the guest reads the cover and the invitation
    const t = setTimeout(() => preloadAllBgs(0), 700);
    return () => clearTimeout(t);
  }, []);
  /* the road is drawn in screen pixels for the screen at hand, so on a wide or landscape screen it stays in view:
     it runs from a quarter-screen off the left edge to a quarter off the right, 78% of the way down,
     and the car and the road's bends grow with the screen (a 393px phone is the base) */
  function sizeRide() {
    const path = ridePathRef.current;
    if (!path) return;
    const W = window.innerWidth,
      H = window.innerHeight,
      u = Math.min(W, H * 0.56) / 393,
      ay = 1.33 * u,
      y0 = H * 0.78,
      X = f => (f * W).toFixed(1),
      Y = d => (y0 + d * ay).toFixed(1);
    rideScale.current = 0.83 * u;
    path.ownerSVGElement.setAttribute("viewBox", `0 0 ${W} ${H}`);
    path.setAttribute("d", `M${X(-0.25)},${Y(0)} C${X(10 / 360)},${Y(-50)} ${X(80 / 360)},${Y(60)} ${X(0.5)},${Y(20)} S${X(330 / 360)},${Y(-60)} ${X(1.25)},${Y(0)}`);
    path.setAttribute("stroke-width", Math.min(4.6, 3.7 * u).toFixed(1));
    path.setAttribute("stroke-dasharray", `1 ${(12 * u).toFixed(1)}`);
  }
  const riding = useRef(false);
  const rideRefs = {
    squash: useRef(null),
    bob: useRef(null),
    couple: useRef(null),
    arm: useRef(null),
    w1: useRef(null),
    w2: useRef(null),
    prevArm: useRef(null),
    prevCouple: useRef(null),
    curCouple: useRef(null),
    sparkle: useRef(null)
  };
  function placeRideCar(q) {
    const path = ridePathRef.current;
    if (!path || !rideCarRef.current) return;
    const L = path.getTotalLength();
    const a = path.getPointAtLength(L * q),
      b = path.getPointAtLength(Math.min(L, L * q + 6)),
      c = path.getPointAtLength(Math.max(0, L * q - 6));
    const ang = Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI;
    rideCarRef.current.setAttribute("transform", `translate(${a.x.toFixed(1)},${a.y.toFixed(1)}) rotate(${(ang * .6).toFixed(1)}) scale(${rideScale.current.toFixed(3)})`);
    const rot = (q * 2600 % 360).toFixed(1);
    rideRefs.w1.current && rideRefs.w1.current.setAttribute("transform", `translate(-33,-10) rotate(${rot})`);
    rideRefs.w2.current && rideRefs.w2.current.setAttribute("transform", `translate(33,-10) rotate(${rot})`);
  }
  /* the logo page covers the screen for about 4.5 s (their ask, Dec 9) while the car drives the whole dotted path, off-screen to off-screen: `under` runs once it is fully in, `reveal` as it starts to fade, `done` at the end */
  /* short: the cover-tap run, 2.7 s in all (their ask, Dec 9); the car starts off the page once the screen is fully in,
     so it is seen driving in, as on Replay */
  function ride(under, reveal, done, short) {
    if (reduceMotion || !rideRef.current) {
      under && under();
      reveal && reveal();
      done && done();
      return;
    }
    riding.current = true;
    const el = rideRef.current,
      o = {
        q: 0
      };
    sizeRide();
    placeRideCar(o.q);
    el.classList.add("on");
    const tl = gsap.timeline({
      onComplete: () => {
        el.classList.remove("on");
        riding.current = false;
        done && done();
      }
    });
    tl.fromTo(el, {
      autoAlpha: 0
    }, {
      autoAlpha: 1,
      duration: 0.35,
      ease: "power1.out"
    }, 0);
    const T = short ? {
      car: 0.3,
      dur: 2.4,
      reveal: 2.2,
      fade: 2.25
    } : {
      car: 0,
      dur: 4.5,
      reveal: 4.0,
      fade: 4.1
    };
    tl.to(o, {
      q: 1,
      duration: T.dur,
      ease: "none",
      onUpdate: () => placeRideCar(o.q)
    }, T.car);
    if (under) tl.call(under, null, 0.4);
    if (reveal) tl.call(reveal, null, T.reveal);
    tl.to(el, {
      autoAlpha: 0,
      duration: 0.45,
      ease: "power1.in"
    }, T.fade);
  }
  const lenRef = useRef(0);
  const facingRef = useRef(1);
  const busy = useRef(false);
  const bobTween = useRef(null);
  const driveTween = useRef(null);
  const arriveTimer = useRef(0);
  const skipped = useRef(false);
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
    // front view: no mirror flip (it would swap the bride and groom); a slight lean toward the way the road turns
    const lean = Math.max(-1, Math.min(1, dx / Math.max(0.01, Math.hypot(dx, b.y - a.y))));
    flipRef.current.setAttribute("transform", `rotate(${(lean * 4).toFixed(2)})`);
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
    // one waving angle shared by both outfit layers, so the arm stays in step while outfits crossfade
    const arm = { r: 0 };
    armApply.current = () => [refs.arm.current, refs.prevArm.current].forEach((el) => el && el.setAttribute("transform", `rotate(${arm.r.toFixed(2)} 10.2 -57)`));
    gsap.to(arm, { r: -28, duration: 0.45, repeat: -1, yoyo: true, ease: "sine.inOut", onUpdate: () => armApply.current() });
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
      tl.fromTo(card.querySelectorAll(".ca-t"), { y: -5, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "expo.out" }, 0.25);
      tl.fromTo(card.querySelectorAll(".ca-b"), { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "expo.out" }, 0.32);
      const [date, day, name, time, venue] = card.querySelectorAll("[data-in]");
      tl.fromTo([date, day], { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "expo.out" }, 0.55);
      tl.fromTo(name, { x: -28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "expo.out" }, 0.6);
      tl.fromTo([time, venue], { x: -12, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: "expo.out" }, 0.68);
      tl.fromTo(el.querySelectorAll("[data-after]"), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "expo.out" }, 0.3);
      const fx = FUNCS[stop].fx;
      if (fx === "petals" || fx === "maayra") petals(fx === "maayra" ? 20 : 16, FUNCS[stop].scene);
    }
    if (phase === "finale" && finaleRef.current) {
      gsap.fromTo(finaleRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" });
      document.querySelectorAll(".petal").forEach((el) => el.remove()); // the last card's shower stops at the resort
    }
  }, [phase, stop]);

  function closeCard() {
    const el = stopRef.current;
    const parts = el ? el.querySelectorAll(".fnWrap, .stopTag") : [];
    if (!parts.length) return setCardShut(true);
    gsap.to(parts, { opacity: 0, scale: 0.92, duration: 0.25, ease: "power2.in", onComplete: () => { wasShut.current = true; setCardShut(true); } });
  }
  function openCard() {
    setCardShut(false);
  }
  useLayoutEffect(() => {
    if (cardShut || !wasShut.current || phase !== "arrived" || !stopRef.current) return;
    wasShut.current = false;
    const el = stopRef.current;
    gsap.fromTo(el.querySelectorAll(".fnWrap, .stopTag"), { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4, ease: "expo.out" });
    const x = el.querySelector(".cardX");
    if (x) x.focus({ preventScroll: true });
  }, [cardShut]);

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

  function sparkles(tl, at) {
    const stars = [...refs.sparkle.current.children];
    stars.forEach((s, k) => {
      const x = -34 + Math.random() * 52, y = -98 + Math.random() * 50;
      tl.fromTo(s, { x, y, scale: 0, rotation: 0, opacity: 1, transformOrigin: "50% 50%" }, { scale: 1.7 + Math.random() * 0.7, rotation: 90, duration: 0.35, ease: "sine.out" }, at + k * 0.07);
      tl.to(s, { scale: 0, opacity: 0, rotation: 180, duration: 0.35, ease: "sine.in" }, at + k * 0.07 + 0.35);
    });
  }

  function changeOutfit(i, cb) {
    if (i === look) return cb();
    // the new outfit dissolves in over the old one, with a shimmer of sparkles; the couple never leaves the seat
    ReactDOM.flushSync(() => { setPrevLook(look); setLook(i); });
    const prev = refs.prevCouple.current, cur = refs.curCouple.current, both = refs.couple.current;
    gsap.set(prev, { opacity: 1 });
    gsap.set(cur, { opacity: 0 });
    const tl = gsap.timeline({ onComplete: () => { gsap.set(prev, { opacity: 0 }); cb(); } });
    sparkles(tl, 0);
    tl.to(both, { scale: 1.04, transformOrigin: "50% 100%", duration: 0.5, ease: "sine.out" }, 0);
    tl.to(cur, { opacity: 1, duration: 0.85, ease: "sine.inOut" }, 0.1);
    tl.to(prev, { opacity: 0, duration: 0.6, ease: "sine.inOut" }, 0.5);
    tl.to(both, { scale: 1, duration: 0.6, ease: "sine.inOut" }, 0.55);
  }

  function drive(to, cb) {
    if (skipped.current) return;
    const from = lenRef.current;
    const dur = Math.min(3.6, Math.max(1.3, Math.abs(to - from) / 170));
    bobTween.current = gsap.to(refs.bob.current, { y: -1.4, duration: 0.22, repeat: -1, yoyo: true, ease: "sine.inOut" });
    const o = { len: from };
    driveTween.current = gsap.to(o, {
      len: to, duration: dur, ease: "power2.inOut",
      onUpdate: () => placeCar(o.len),
      onComplete: () => { bobTween.current && bobTween.current.kill(); gsap.set(refs.bob.current, { y: 0 }); cb(); },
    });
  }

  function arrive(i) {
    if (skipped.current) return;
    const f = FUNCS[i];
    gsap.fromTo(refs.squash.current, { scaleY: 0.92, scaleX: 1.03, transformOrigin: "50% 100%" }, { scaleY: 1, scaleX: 1, duration: 0.6, ease: "elastic.out(1,0.5)" });
    setVisited((v) => (v.includes(i) ? v : [...v, i]));
    burstAt(f.pin.x, f.pin.y - 28, f.dot);
    // park the stop just below the top buttons (they sit lower on notched phones), not at a fixed 11%
    const hudB = Math.max(0, ...[...document.querySelectorAll(".skip, .lang, .music")].map((e) => e.getBoundingClientRect().bottom));
    setCam(Math.max(0.11, (hudB + 70) / sceneRef.current.clientHeight));
    arriveTimer.current = setTimeout(() => {
      setCardShut(false);
      wasShut.current = false;
      setStop(i);
      setPhase("arrived");
      busy.current = false;
    }, reduceMotion ? 0 : 1250); // the pin finishes popping up before the card opens
  }

  function goTo(i) {
    if (busy.current || !geo || phase === "cover") return;
    if (phase === "arrived" && i === stop) {
      if (cardShut) openCard(); // tapping the current pin brings its card back
      return;
    }
    busy.current = true;
    preloadAllBgs(i);
    hidePanels(() => {
      setPhase("driving");
      setCam(0.32);
      changeOutfit(i, () => { setTint(FUNCS[i].tint); drive(geo.stopLens[i], () => arrive(i)); });
    });
  }

  function openCover() {
    if (phase !== "cover" || riding.current) return;
    ride(() => coverRef.current && gsap.set(coverRef.current, { opacity: 0 }), () => setPhase("intro"), null, true);
  }

  function start() {
    if (busy.current) return;
    busy.current = true;
    hidePanels(() => {
      setPhase("driving");
      const tl = gsap.timeline({ onComplete: () => drive(geo.stopLens[0], () => arrive(0)) });
      sparkles(tl, 0);
    });
  }

  function finish() {
    if (busy.current) return;
    busy.current = true;
    hidePanels(() => {
      setPhase("driving");
      setCam(0.3);
      drive(geo.total, () => {
        burstAt(200, 2220, "#c8a04a");
        ride(null, () => { setStop(-2); setPhase("finale"); }, () => { busy.current = false; });
      });
    });
  }

  function replay() {
    if (busy.current || riding.current) return;
    skipped.current = false;
    ride(() => {
      // under the logo page: the venue page goes and the car is back at the start of the road
      finaleRef.current && gsap.set(finaleRef.current, { opacity: 0 });
      document.querySelectorAll(".petal").forEach((el) => el.remove());
      setVisited([]);
      setTint("morning", true);
      placeCar(0);
    }, () => goTo(0));
  }

  function skip() {
    if (!geo || skipped.current) return;
    skipped.current = true; // in-flight timelines check this and stop before driving or opening a card
    if (driveTween.current) driveTween.current.kill();
    if (bobTween.current) bobTween.current.kill();
    clearTimeout(arriveTimer.current);
    hidePanels(() => {
      setCam(0.3, true);
      placeCar(geo.total);
      setVisited(FUNCS.map((_, i) => i));
      setStop(-2);
      setPhase("finale");
      busy.current = false;
    });
  }

  const onPinKey = (i) => (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(i); } };
  const f = stop >= 0 ? FUNCS[stop] : null;

  return (
    <div className="scene" ref={sceneRef}>
      <div className="world" ref={worldRef}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Map of the journey to the ${NUM_WORDS[FUNCS.length]} celebrations`}>
          <defs>
            {["T", "B"].map((k) => (
              <React.Fragment key={k}>
                <linearGradient id={`artG${k}`} x1={0} y1={k === "T" ? 0 : 1} x2={0} y2={k === "T" ? 1 : 0}>
                  <stop offset={0} stopColor="#000" />
                  <stop offset={0.34} stopColor="#fff" />
                </linearGradient>
                <mask id={`artFade${k}`} maskContentUnits="objectBoundingBox"><rect width={1} height={1} fill={`url(#artG${k})`} /></mask>
              </React.Fragment>
            ))}
            <clipPath id="seatClip"><rect x={-70} y={-150} width={140} height={113} /></clipPath>
          </defs>
          {MAP_ART.map((a) => <image key={a.src} mask={a.m ? `url(#artFade${a.m})` : undefined} href={a.src} x={a.x} y={a.y} width={a.w} height={a.h} preserveAspectRatio="xMidYMid slice" />)}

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
            const mx = fn.pin.x + fn.side * VIG_DX;
            const hitL = Math.min(b.x, mx - VIG_HW, fn.pin.x - 16), hitR = Math.max(b.x + b.w, mx + VIG_HW, fn.pin.x + 16), hitT = fn.pin.y + VIG_DY - VIG_H;
            return (
              <g key={fn.name} className={`pin${done ? "" : " unseen"}`} role="button" tabIndex={phase === "cover" || !done ? -1 : 0} aria-hidden={!done} aria-label={`Go to ${fn.name}, ${fn.short}, ${fn.t}`} onClick={() => goTo(i)} onKeyDown={onPinKey(i)}>
                <rect x={hitL - 4} y={hitT} width={hitR - hitL + 8} height={b.y + b.h + 4 - hitT} fill="transparent" />
                <g className="rv rv-label">
                  <rect className="plabel" x={b.x} y={b.y} width={b.w} height={b.h} rx={10} fill="#fffaf0" stroke={active ? "#3b3920" : "#d9c49a"} strokeWidth={active ? 1.6 : 1.2} />
                  <text x={b.x + 12} y={b.y + 19} className="svgLabel">{fn.name}</text>
                  <text x={b.x + 12} y={b.y + 37} className="svgSub">{fn.short} · {fn.t}</text>
                </g>
                <g ref={(el) => (pinRefs.current[i] = el)} transform={`translate(${fn.pin.x},${fn.pin.y})`}>
                  <g className="rv rv-scene"><g className="vig" aria-hidden="true" transform={`translate(${fn.side * VIG_DX},${VIG_DY})`} dangerouslySetInnerHTML={{ __html: VIGNETTES[fn.scene] }} /></g>
                  <g className="rv rv-pin">
                    <ellipse cx={0} cy={0} rx={7} ry={2.2} fill="#3b3920" opacity={0.18} />
                    {active && <circle cx={0} cy={-29} r={18} className="pulse" fill="none" stroke="#a6824f" strokeWidth={1.6} />}
                    <path d="M0,0 C-9,-13 -15,-19 -15,-29 A15,15 0 1 1 15,-29 C15,-19 9,-13 0,0 Z" fill={done ? fn.dot : "#a6824f"} stroke="#fefaee" strokeWidth={2} />
                    <circle cx={0} cy={-29} r={9} fill="#fefaee" />
                    <text x={0} y={-24.5} textAnchor="middle" className="pinNum">{i + 1}</text>
                  </g>
                </g>
              </g>
            );
          })}

          <g ref={burstRef} pointerEvents="none">
            {Array.from({ length: 12 }).map((_, k) => <circle key={k} r={3.2} fill="#c8a04a" opacity={0} />)}
          </g>

          <g ref={carRef}>
            <g ref={flipRef}>
              <CarFront look={look} prevLook={prevLook} refs={refs} />
            </g>
          </g>
        </svg>
      </div>

      {TINTS.map((t) => <div key={t} className={`tint-layer tint-${t}`} ref={(el) => (tintRefs.current[t] = el)} style={{ opacity: t === "morning" ? 1 : 0 }} />)}

      {phase !== "cover" && phase !== "finale" && (
        <header className={`hud${phase === "arrived" ? " bare" : ""}`}>
          {phase !== "arrived" && <span className="mono"><b>Vinamra</b> <i>&amp;</i>{"\u00a0"}<b>Shreya</b></span>}
          {phase === "arrived" && <MusicBtn className="inhud" />}
          <span className="hudR">
            {phase !== "arrived" && (
              <span className="dots" aria-label={`${visited.length} of ${FUNCS.length} celebrations visited`}>
                {FUNCS.map((fn, i) => <span key={i} className={`d ${visited.includes(i) ? "on" : ""} ${stop === i ? "cur" : ""}`} />)}
              </span>
            )}
            {phase !== "arrived" && <MusicBtn className="inhud" />}
            <button className="skip" onClick={skip} aria-label="Skip to the venue and RSVP">Skip</button>
            <LangSwitch lang={lang} setLang={setLang} />
          </span>
        </header>
      )}

      {phase === "intro" && (
        <div className="sheetWrap"><div ref={sheetRef} className="sheetInner"><IntroSheet onStart={start} /></div></div>
      )}

      {phase === "arrived" && f && (
        <div className={`stopLayer fx-${f.fx}${cardShut ? " shut" : ""}`} ref={stopRef} key={stop} role={cardShut ? "group" : "dialog"} aria-live="polite" aria-label={f.name}
          onKeyDown={(e) => { if (e.key === "Escape" && !cardShut) closeCard(); }}>
          {f.fx === "smoke" && <Smoke />}
          {f.fx === "fireworks" && <Fireworks />}
          <div className="stopInner">
            <p className="stopTag" data-after>{LANG === "hi" ? "उत्सव " + (stop + 1) + " / " + FUNCS.length : "Celebration " + (stop + 1) + " of " + FUNCS.length}</p>
            <div className="fnWrap">
              <FnCard f={f} />
              <button type="button" className="cardX" onClick={closeCard} aria-label={`Close the ${f.name} card`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              </button>
            </div>
            {cardShut && <p className="shutHint">{LANG === "hi" ? "कार्ड फिर खोलने के लिए " + tx(f.name) + " पिन पर टैप करें" : "Tap the " + f.name + " pin to open its card again"}</p>}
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

      {phase === "finale" && <Finale onReplay={replay} finaleRef={finaleRef} lang={lang} setLang={setLang} />}

      {phase === "cover" && <Cover onOpen={openCover} coverRef={coverRef} />}
      {(phase === "cover" || phase === "finale") && <MusicBtn className="float" />}
      {phase === "cover" && <LangSwitch lang={lang} setLang={setLang} float />}
      {/* portalled to <body>: inside the fixed .scene it could not rise above the falling petals */}
      {ReactDOM.createPortal(
        <div className="ride" ref={rideRef} aria-hidden="true">
          <svg className="ridebg" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice">
            <path ref={ridePathRef} d="M-90,500 C10,450 80,560 180,520 S330,440 450,500" fill="none" stroke="#b8925a" strokeWidth={2.8} strokeDasharray="1 9" strokeLinecap="round" />
            <g ref={rideCarRef} transform="translate(-200,0)">
              <Car look={look} prevLook={null} refs={rideRefs} />
            </g>
          </svg>
          <div className="logo-hl"><img src="img/logo.webp" alt="" width="300" height="300" /></div>
        </div>,
        document.body
      )}
    </div>
  );
}

if (reduceMotion) gsap.globalTimeline.timeScale(6);

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
