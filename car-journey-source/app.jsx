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
const RSVP_SHEET_URL = "https://script.google.com/macros/s/AKfycbyOca49kNm4bAesxob0rS1MSyFqWotZp7i8zOKKjtvTbXG9uRp9JiR2xmwVOtQQ9zVclg/exec"; // the Apps Script web app's /exec URL, see car-journey-source/rsvp-sheet.gs
const TEAMS = [
  ["groom", [["Nilesh Ji Rathi", "98930 00518"], ["Nitin Ji Rathi", "98260 95010"]]],
  ["bride", [["Madhav Ji Ladha", "87188 04645"], ["BalKrishna Ji Ladha", "98672 40136"]]]
];
const VARMAALA_AT = "2027-02-02T13:00:00+05:30"; // Varmaala at 1 PM, confirmed

/* Ganesh Pujan: 8 AM from the user; Mon 1 Feb assumed (before Maayra). Venues from the user, Dec 2: Ganesh Pujan in two halls (bride side, groom side);
   Maayra on the groom side only; the Baraat goes from The Elegant Hall to The Golden Royal Hall. Baraat time and day still assumed. */
const FUNCS = [
  { name: "Ganesh Pujan", scene: "ganesh", fx: "petals", cls: "f5", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 AM onwards", t: "8:00 AM", venues: [{ n: "The Golden Royal Hall", side: "bride" }, { n: "The Elegant Hall", side: "groom" }],
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 470 }, pin: { x: 226, y: 460 }, side: 1 },
  { name: "Maayra", scene: "maayra", fx: "maayra", cls: "f1", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "10:00 AM onwards", t: "10:00 AM", venues: [{ n: "The Elegant Hall", side: "groom" }],
    dot: "#b3202e", tint: "morning", anchor: { x: 290, y: 750 }, pin: { x: 200, y: 740 }, side: -1 },
  { name: "Raas Leela", scene: "raas", fx: "smoke", feathers: true, cls: "f2", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "2:00 PM onwards", t: "2:00 PM", venues: [{ n: "The Heritage Lawn" }],
    dot: "#c2185b", tint: "afternoon", anchor: { x: 110, y: 1030 }, pin: { x: 226, y: 1020 }, side: 1 },
  { name: "Reception", scene: "reception", fx: "fireworks", cls: "f3", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 PM onwards", t: "8:00 PM", venues: [{ n: "The Party Lawn" }],
    dot: "#1f2a52", tint: "night", anchor: { x: 290, y: 1310 }, pin: { x: 200, y: 1300 }, side: -1 },
  { name: "Baraat", scene: "baraat", fx: "petals", cls: "f6", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "10:00 AM onwards", t: "10:00 AM", route: { from: "The Elegant Hall", to: "The Golden Royal Hall" },
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 1590 }, pin: { x: 226, y: 1580 }, side: 1 },
  { name: "Varmaala & Phere", scene: "phere", fx: "petals", cls: "f4", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "1:00 PM onwards", t: "1:00 PM", venues: [{ n: "The Lotus" }],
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
const CARD_ART = {
  /* Ganesh Pujan: a mango-leaf and marigold toran, Shubh and Labh, a rangoli with diyas */
  ganesh: FRAME + `<g class='ca-t'><path d='M5,7.2 H85' stroke='${GOLD}' stroke-width='.8'/>
${Array.from({ length: 13 }, (_, k) => { const x = 9 + k * 6; if (k % 2 === 0) return leaf(x, 7.6, 0, 9.5);
    const n = k === 5 || k === 7 ? 5 : k === 3 || k === 9 ? 4 : 3;
    return `<path d='M${x},7.6 V${8 + n * 3.1}' stroke='#8a5a2b' stroke-width='.3'/>` + Array.from({ length: n }, (_, j) => bloom(x, 10 + j * 3.1, 1.55, j % 2 ? "#f2b705" : "#e8771c", j % 2 ? "#f8d05a" : "#f6a723")).join(""); }).join("")}
<text x='17' y='33' text-anchor='middle' font-size='6' fill='#b3202e'>शुभ</text><text x='73' y='33' text-anchor='middle' font-size='6' fill='#b3202e'>लाभ</text></g>
<g class='ca-b'>${petalRing(45, 136, 16, 13.5, 2.6, 4.6, "#e86a8a")}${petalRing(45, 136, 12, 9, 2.2, 3.8, "#f08a24", 15)}${petalRing(45, 136, 8, 5, 1.6, 2.8, "#f6c341")}
<circle cx='45' cy='136' r='2.6' fill='#b3202e'/>${Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2; return `<circle cx='${(45 + Math.cos(a) * 19.5).toFixed(1)}' cy='${(136 + Math.sin(a) * 19.5).toFixed(1)}' r='.7' fill='${GOLD}'/>`; }).join("")}
${diya(15, 146)}${diya(75, 146)}${bloom(24, 151, 2.2)}${bloom(66, 151, 2.2)}${leaf(20.5, 151, -110, 4)}${leaf(69.5, 151, 110, 4)}</g>`,

  /* Maayra: a Rajasthani jharokha in bandhani red, mirror-work along the sill */
  maayra: `<g class='ca-t'><path d='M5,5 H85 V155 H80 V46 A7,7 0 0 0 74,34 A9,9 0 0 0 64,24.5 A9,9 0 0 0 53,17.6 Q48,16 45,11 Q42,16 37,17.6 A9,9 0 0 0 26,24.5 A9,9 0 0 0 16,34 A7,7 0 0 0 10,46 V155 H5 Z' fill='#a5122a'/>
<path d='M10,155 V46 A7,7 0 0 1 16,34 A9,9 0 0 1 26,24.5 A9,9 0 0 1 37,17.6 Q42,16 45,11 Q48,16 53,17.6 A9,9 0 0 1 64,24.5 A9,9 0 0 1 74,34 A7,7 0 0 1 80,46 V155' fill='none' stroke='${GOLD}' stroke-width='.9'/>
${[[9, 10], [17, 9], [27, 9], [36, 10], [54, 10], [63, 9], [73, 9], [81, 10], [9, 19], [20, 17], [70, 17], [81, 19], [8, 29], [82, 29], [7.5, 40], [82.5, 40]]
    .concat(Array.from({ length: 11 }, (_, k) => [7.5, 52 + k * 9.6]), Array.from({ length: 11 }, (_, k) => [82.5, 52 + k * 9.6]))
    .map(([x, y]) => `<g fill='#fff3dc'><circle cx='${x}' cy='${y}' r='.55'/><circle cx='${x - 1.3}' cy='${y}' r='.4'/><circle cx='${x + 1.3}' cy='${y}' r='.4'/><circle cx='${x}' cy='${y - 1.3}' r='.4'/><circle cx='${x}' cy='${y + 1.3}' r='.4'/></g>`).join("")}
<path d='M45,11 V16' stroke='${GOLD}' stroke-width='.5'/>${bloom(45, 17.4, 1.6, "#f2b705", "#f8d05a")}<path d='M44.2,19 l-.6,5 M45,19 v5.6 M45.8,19 l.6,5' stroke='#c2185b' stroke-width='.5'/></g>
<g class='ca-b'><g fill='none' stroke='#a5122a' stroke-width='.5'><rect x='36.5' y='113.5' width='17' height='17' transform='rotate(45 45 122)'/><rect x='38' y='115' width='14' height='14'/><circle cx='45' cy='122' r='4.4'/></g>
${petalRing(45, 122, 8, 8.6, 1.3, 2.6, "#f2b705")}<circle cx='45' cy='122' r='1.6' fill='#a5122a'/>${[0, 90, 180, 270].map(a => `<circle cx='45' cy='108.6' r='.8' fill='#a5122a' transform='rotate(${a} 45 122)'/>`).join("")}
<path d='M10,141 H80' stroke='${GOLD}' stroke-width='.6'/>${Array.from({ length: 9 }, (_, k) => { const x = 14 + k * 7.75;
    return `<path d='M${x - 3.9},141 Q${x},146 ${x + 3.9},141' fill='none' stroke='${GOLD}' stroke-width='.5'/><circle cx='${x}' cy='147.4' r='2' fill='#cfe3e8' stroke='${GOLD}' stroke-width='.6'/><circle cx='${x - 0.6}' cy='146.8' r='.55' fill='#fff'/>
<path d='M${x},149.4 v3' stroke='${["#c2185b", "#1a9aa0", "#f2b705"][k % 3]}' stroke-width='1.1' stroke-linecap='round'/>`; }).join("")}</g>`,

  /* Raas Leela: the feathers stay; a sharad-purnima moon and a string of ghungroo join them */
  raas: `<g class='ca-t'><circle cx='73' cy='21' r='13' fill='#f6e7b0' opacity='.35'/><circle cx='73' cy='21' r='8.4' fill='#f8e6a6' stroke='#e3c46b' stroke-width='.4'/>
<circle cx='70' cy='19' r='1.6' fill='#efd68a'/><circle cx='76' cy='24' r='1.1' fill='#efd68a'/>
${[[56, 11, 1.4], [84, 38, 1.1], [60, 33, 0.9], [85, 9, 0.9]].map(([x, y, s]) => sparkle(x, y, s)).join("")}</g>
<g class='ca-b'><path d='${swag([5, 136], [24, 160], [52, 150])}' fill='none' stroke='#b3202e' stroke-width='1.1'/>
${Array.from({ length: 11 }, (_, k) => { const [x, y] = qpt([5, 136], [24, 160], [52, 150], 0.08 + k * 0.084); const c = y + 2; return `<circle cx='${x.toFixed(1)}' cy='${c.toFixed(1)}' r='1.9' fill='#e0b44c' stroke='#8a6420' stroke-width='.35'/><path d='M${(x - 0.75).toFixed(1)},${(c + 0.85).toFixed(1)} h1.5' stroke='#4a3013' stroke-width='.45' stroke-linecap='round'/><circle cx='${(x - 0.6).toFixed(1)}' cy='${(c - 0.7).toFixed(1)}' r='.5' fill='#fff3c4'/>`; }).join("")}
${bloom(5.5, 135, 2.2, "#c2185b", "#e86a8a")}${bloom(52, 149.5, 2.2, "#c2185b", "#e86a8a")}</g>`,

  /* Reception: strands of fairy lights and a small chandelier, roses at the foot */
  reception: FRAME + `<g class='ca-t'>${[[[5, 7], [25, 24], [45, 9]], [[45, 9], [65, 24], [85, 7]], [[5, 15], [45, 38], [85, 15]]].map(([a, c, b], s) =>
    `<path d='${swag(a, c, b)}' fill='none' stroke='${GOLD}' stroke-width='.3'/>` + Array.from({ length: s === 2 ? 13 : 7 }, (_, k, arr) => { const [x, y] = qpt(a, c, b, (k + 0.5) / (s === 2 ? 13 : 7));
      return `<g class='tw' style='animation-delay:${((k * 0.37 + s * 0.5) % 2.4).toFixed(2)}s'><circle cx='${x.toFixed(1)}' cy='${(y + 1.2).toFixed(1)}' r='2' fill='#ffd36b' opacity='.28'/><circle cx='${x.toFixed(1)}' cy='${(y + 1.2).toFixed(1)}' r='.9' fill='#ffe9a8'/></g>`; }).join("")).join("")}
<path d='M45,5 V14' stroke='${GOLD}' stroke-width='.5'/><path d='M40,14 H50 L48,16.4 H42 Z' fill='${GOLD}'/>
<path d='M36,19 Q45,25 54,19' fill='none' stroke='${GOLD}' stroke-width='.8'/><path d='M45,16.4 V24' stroke='${GOLD}' stroke-width='.8'/>
${[36, 40.5, 45, 49.5, 54].map((x, k) => `<path d='M${x},${19 + (k === 2 ? 5 : k % 2 ? 3 : 0)} l-.9,2 l.9,2.6 l.9,-2.6 Z' fill='#e9f2f5' stroke='#a9c3cc' stroke-width='.25'/>`).join("")}
${flame(36, 18.6, 0.36)}${flame(54, 18.6, 0.36)}${flame(45, 15.6, 0.36)}</g>
<g class='ca-b'>${[[18, 112, 1.1], [71, 104, 1.3], [27, 128, 0.8], [62, 125, 0.9], [45, 136, 0.7], [80, 122, 0.7], [10, 100, 0.7]].map(([x, y, s]) => sparkle(x, y, s, "#e3c46b")).join("")}
${[1, -1].map(d => { const X = v => (d > 0 ? v : 90 - v); return `${leaf(X(10), 139, -150 * d, 8)}${leaf(X(25), 151, -75 * d, 7)}${leaf(X(17), 141, -115 * d, 6)}
${rose(X(10), 149, 5.8)}${rose(X(20.5), 152.5, 4.4)}${rose(X(9), 136.5, 4)}${bloom(X(16), 143.5, 2, "#fffdf6", "#f1df9a")}${bloom(X(28.5), 154, 1.6, "#fffdf6", "#f1df9a")}`; }).join("")}</g>`,

  /* Baraat: bunting overhead, a dhol and a shehnai striking up below */
  baraat: FRAME + `<g class='ca-t'>${[[[5, 6.5], [45, 30], [85, 6.5], 13, 5], [[5, 17], [45, 40], [85, 17], 11, 3.8]].map(([a, c, b, n, z], s) =>
    `<path d='${swag(a, c, b)}' fill='none' stroke='#8a5a2b' stroke-width='.35'/>` + Array.from({ length: n }, (_, k) => { const t = (k + 0.5) / n, [x, y] = qpt(a, c, b, t);
      return `<path d='M${(x - z / 2).toFixed(1)},${y.toFixed(1)} H${(x + z / 2).toFixed(1)} L${x.toFixed(1)},${(y + z * 1.25).toFixed(1)} Z' fill='${["#c2185b", "#f2b705", "#1a9aa0", "#e86a1c", "#7b2d8e"][(k + s * 2) % 5]}'/>`; }).join("")).join("")}</g>
<g class='ca-b'><g transform='translate(25,143) rotate(-8)'><path d='M-9,-7.4 Q0,-19 9,-7.4' fill='none' stroke='#8e1b3a' stroke-width='1'/>
<path d='M-12,-7 Q0,-9.4 12,-7 V7 Q0,9.4 -12,7 Z' fill='#c0392b' stroke='#7a1f16' stroke-width='.4'/>
<path d='${Array.from({ length: 9 }, (_, k) => `${k ? "L" : "M"}${-10.5 + k * 2.625},${k % 2 ? 6 : -6}`).join(" ")}' fill='none' stroke='#f2c14e' stroke-width='.55'/>
<ellipse cx='-12' cy='0' rx='2.6' ry='7.2' fill='#f3e3c0' stroke='${GOLD}' stroke-width='.6'/><ellipse cx='12' cy='0' rx='2.6' ry='7.2' fill='#f3e3c0' stroke='${GOLD}' stroke-width='.6'/></g>
<g transform='translate(52,131) rotate(38)'><rect x='-2.4' y='-.9' width='3' height='1.8' rx='.5' fill='#5b3b1e'/><path d='M0,-1.1 L22,-2.3 L22,2.3 L0,1.1 Z' fill='#8a5a2b' stroke='#5b3b1e' stroke-width='.3'/>
${[5, 10, 15].map(x => `<path d='M${x},-1.6 V1.6' stroke='${GOLD}' stroke-width='.7'/>`).join("")}${[7.5, 12.5, 17.5].map(x => `<circle cx='${x}' cy='0' r='.42' fill='#2b1a10'/>`).join("")}
<path d='M22,-2.3 Q26,-3.4 28.4,-7 V7 Q26,3.4 22,2.3 Z' fill='${GOLD}' stroke='#8a6420' stroke-width='.35'/></g>
${[[67, 122, 0], [76, 129, 1]].map(([x, y, d]) => `<g fill='${GOLD}' stroke='${GOLD}'><ellipse cx='${x}' cy='${y}' rx='1.3' ry='.95' transform='rotate(-20 ${x} ${y})' stroke='none'/><path d='M${x + 1.1},${y - 0.3} V${y - 5.4}${d ? ` H${x + 4.4} V${y - 1.3}` : ` q1.6,1 2.2,2.8`}' fill='none' stroke-width='.45'/>${d ? `<ellipse cx='${x + 3.3}' cy='${y - 1}' rx='1.3' ry='.95' transform='rotate(-20 ${x + 3.3} ${y - 1})' stroke='none'/>` : ""}</g>`).join("")}</g>`,

  /* Varmaala & Phere: two garlands, rose and marigold, and the seven diyas of the seven vows */
  phere: FRAME + `<g class='ca-t'><path d='M8,6.6 H82' stroke='${GOLD}' stroke-width='.8'/>
${[[13, 41, ["#c0263f", "#fffdf6"]], [49, 77, ["#e8771c", "#f2b705"]]].map(([l, r, cs]) => { const P = t => [0, 1].map(i => { const p = [[l, 6.6], [l, 40], [r, 40], [r, 6.6]]; return (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]; });
    const m = (l + r) / 2;
    return Array.from({ length: 23 }, (_, k) => { const [x, y] = P(k / 22); return k % 2 ? bloom(x.toFixed(1), y.toFixed(1), 1.5, cs[1], cs[1] === "#fffdf6" ? "#f1df9a" : "#f8d05a") : `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='1.75' fill='${cs[0]}'/>`; }).join("") +
      `<path d='M${m - 1},33 l-1.4,7 M${m},33 v7.6 M${m + 1},33 l1.4,7' stroke='${cs[0]}' stroke-width='.55'/>${bloom(m, 32.6, 1.9, cs[0], cs[1])}`; }).join("")}</g>
<g class='ca-b'><path d='${Array.from({ length: 31 }, (_, k) => { const a = (Math.PI * (30 + k * 4)) / 180; return `${k ? "L" : "M"}${(45 + Math.cos(a) * 31).toFixed(1)},${(117 + Math.sin(a) * 31 + 4).toFixed(1)}`; }).join(" ")}' fill='none' stroke='${GOLD}' stroke-width='.45' stroke-dasharray='.8 1.2'/>
${Array.from({ length: 7 }, (_, k) => { const a = (Math.PI * (30 + k * 20)) / 180; return diya((45 + Math.cos(a) * 31).toFixed(1), (117 + Math.sin(a) * 31).toFixed(1), 0.72); }).join("")}</g>`,
};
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
  groom: { top: "#1f6b4f", kind: "sherwani", trim: "#e3a531", head: "safa", safa: "#b3202e", stripes: "#f2b705" },
  bride: { dress: "#b3202e", border: "#e3a531", pattern: "bandhani", drape: "veil", dupatta: "#e3a531", edge: "#b3202e", veilDots: "#b3202e", hair: "bun", jewel: "borla" }
}, {
  img: null,
  groom: { top: "#1a9aa0", kind: "kediyu", trim: "#c2185b", yoke: "#f2b705", head: "hair", band: "#c2185b", dandiya: true },
  bride: { dress: "#c2185b", border: "#f2b705", pattern: "mirror", drape: "shoulder", dupatta: "#1a9aa0", edge: "#f2b705", hair: "bun", gajra: true, jewel: "light" }
}, {
  img: null,
  groom: { top: "#1f2a52", kind: "bandhgala", trim: "#c9a24a", head: "safa", safa: "#6e1f2a", stripes: "#c9a24a", pocket: "#c9a24a" },
  bride: { dress: "#6e1f2a", border: "#c9a24a", pattern: "zari", drape: "shoulder", dupatta: "#c9a24a", sheer: true, edge: "#a8812f", hair: "open", jewel: "statement" }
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
  groom.push(P("M-3.6,-61.6 L-3.2,-58.2 L3.2,-58.2 L3.6,-61.6 Z", g.kind === "bandhgala" ? g.top : g.trim, { key: "col", stroke: g.kind === "bandhgala" ? g.trim : "none", strokeWidth: 0.5 }));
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
  if (f.route) return [["from", f.route.from], ["to", f.route.to]].map(([w, n]) => h("span", { className: "vl", key: w }, w, " ", n));
  if (!f.venues || !f.venues.length) return [h("span", { className: "vl", key: 0 }, "Venue to be shared soon")];
  return f.venues.map(v => h("span", { className: "vl", key: v.n + (v.side || "") }, compact ? "" : "at ", v.n, v.side && " ", v.side && h(SideTag, { side: v.side })));
}
const venueText = f => f.route ? `from ${f.route.from} to ${f.route.to}` : (f.venues || []).map(v => v.n + (v.side ? ` (${v.side === "bride" ? "Bride" : "Groom"})` : "")).join(", ");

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
      {f.feathers && (
        <>
          <img className="feather tl" src="img/feather-tl.webp" alt="" width="245" height="340" />
          <img className="feather br" src="img/feather-br.webp" alt="" width="211" height="316" />
        </>
      )}
      <svg className="cardArt" viewBox="0 0 90 160" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CARD_ART[f.scene] }} />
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
        {sent === "done" ? (
          <p className="rs-done" role="status">Thank you, {name.trim().split(" ")[0]}! Your reply has reached us.</p>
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
      </div>
    </div>
  );
}

/* ---------- App ---------- */
function App() {
  const [phase, setPhase] = useState("cover"); // cover, intro, driving, arrived, finale
  const [stop, setStop] = useState(-1);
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
    setCam(0.11);
    arriveTimer.current = setTimeout(() => {
      setStop(i);
      setPhase("arrived");
      busy.current = false;
    }, reduceMotion ? 0 : 1250); // the pin finishes popping up before the card opens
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
    gsap.to(coverRef.current, { opacity: 0, scale: 1.04, duration: 0.8, ease: "power2.inOut", onComplete: () => setPhase("intro") });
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
      drive(geo.total, () => { burstAt(200, 2220, "#c8a04a"); setStop(-2); setPhase("finale"); busy.current = false; });
    });
  }

  function replay() { skipped.current = false; setVisited([]); goTo(0); }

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
            <clipPath id="seatClip"><rect x={-70} y={-150} width={140} height={113} /></clipPath>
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
              <Car look={look} prevLook={prevLook} refs={refs} />
            </g>
          </g>
        </svg>
      </div>

      {TINTS.map((t) => <div key={t} className={`tint-layer tint-${t}`} ref={(el) => (tintRefs.current[t] = el)} style={{ opacity: t === "morning" ? 1 : 0 }} />)}

      {phase !== "cover" && phase !== "finale" && (
        <header className={`hud${phase === "arrived" ? " bare" : ""}`}>
          {phase !== "arrived" && <span className="mono"><b>Vinamra</b> <i>&amp;</i> <b>Shreya</b></span>}
          {phase === "arrived" && <MusicBtn className="inhud" />}
          <span className="hudR">
            {phase !== "arrived" && (
              <span className="dots" aria-label={`${visited.length} of ${FUNCS.length} celebrations visited`}>
                {FUNCS.map((fn, i) => <span key={i} className={`d ${visited.includes(i) ? "on" : ""} ${stop === i ? "cur" : ""}`} />)}
              </span>
            )}
            {phase !== "arrived" && <MusicBtn className="inhud" />}
            <button className="skip" onClick={skip} aria-label="Skip to the venue and RSVP">Skip</button>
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
      {(phase === "cover" || phase === "finale") && <MusicBtn className="float" />}
    </div>
  );
}

if (reduceMotion) gsap.globalTimeline.timeScale(6);

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
