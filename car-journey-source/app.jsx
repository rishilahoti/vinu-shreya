/* Car journey wedding invite — prototype in the wedding-guide style.
   React 18 + GSAP (UMD globals). Art: the invite's own PDF pieces in img/.
   Placeholders: the couple and the car are drawn in code. To swap the couple
   per outfit, set `img` in LOOKS to a transparent waist-up PNG. */

const { useState, useRef, useEffect, useLayoutEffect, useCallback } = React;

const W = 400;
const H = 2510;
const ROAD_D =
  "M200,170 C200,300 110,350 110,470 S290,630 290,750 S110,910 110,1030 S290,1190 290,1310 S110,1470 110,1590 S290,1750 290,1870 S110,2030 140,2150 S200,2200 200,2250";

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
  { name: "Ganesh Pujan", layers: [["img/c3-bells.jpg", "bells l"], ["img/c3-bells.jpg", "bells r"], ["img/c3-lotus.jpg", "lotus"]], cls: "f5", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 AM onwards", t: "8:00 AM", venue: null,
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 470 }, pin: { x: 226, y: 460 }, side: 1 },
  { name: "Maayra", art: "img/fn3.jpg", cls: "f1", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "10:00 AM onwards", t: "10:00 AM", venue: "The Golden Royal Hall",
    dot: "#b3202e", tint: "morning", anchor: { x: 290, y: 750 }, pin: { x: 200, y: 740 }, side: -1 },
  { name: "Raas Leela", feathers: true, cls: "f2", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "2:00 PM onwards", t: "2:00 PM", venue: "Outside Courtyard",
    dot: "#c2185b", tint: "afternoon", anchor: { x: 110, y: 1030 }, pin: { x: 226, y: 1020 }, side: 1 },
  { name: "Reception", art: "img/fn2.jpg", cls: "f3", d: "1", sfx: "st", day: "Feb 2027, Monday", short: "Mon 1 Feb", time: "8:00 PM onwards", t: "8:00 PM", venue: "The Grand Lawn",
    dot: "#1f2a52", tint: "night", anchor: { x: 290, y: 1310 }, pin: { x: 200, y: 1300 }, side: -1 },
  { name: "Baraat", art: "img/fn1.jpg", cls: "f6", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "10:00 AM onwards", t: "10:00 AM", venue: "Heaven Space Resort",
    dot: "#d4502a", tint: "morning", anchor: { x: 110, y: 1590 }, pin: { x: 226, y: 1580 }, side: 1 },
  { name: "Varmaala & Phere", art: "img/fn4.jpg", cls: "f4", d: "2", sfx: "nd", day: "Feb 2027, Tuesday", short: "Tue 2 Feb", time: "1:00 PM onwards", t: "1:00 PM", venue: "The Lotus",
    dot: "#a5122a", tint: "midday", anchor: { x: 290, y: 1870 }, pin: { x: 212, y: 1860 }, side: -1 },
];
const NUM_WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/* Invite art placed on the map (checked clear of the road and pin labels). */
const MAP_ART = [
  { src: "img/c2-tl.jpg", x: 0, y: 0, w: 200, h: 108 },
  { src: "img/c3-bells.jpg", x: 330, y: 0, w: 50, h: 154 },
  { src: "img/c8-tr.jpg", x: 310, y: 470, w: 90, h: 196 },
  { src: "img/c4-tl.jpg", x: 0, y: 750, w: 80, h: 158 },
  { src: "img/c2-br.jpg", x: 260, y: 1020, w: 140, h: 150 },
  { src: "img/c7-bl.jpg", x: 0, y: 1320, w: 120, h: 162 },
  { src: "img/c4-br.jpg", x: 300, y: 1590, w: 100, h: 119 },
  { src: "img/c9-tl.jpg", x: 0, y: 1880, w: 150, h: 81 },
  { src: "img/c8-bot.jpg", x: 0, y: 2250, w: 400, h: 256 },
];

const TINTS = ["morning", "afternoon", "night", "midday"];
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

function labelBox(f) {
  // Sized for 14px bold labels; widths are checked against the real text in testing.
  const sub = `${f.short} · ${f.t}`;
  const w = Math.round(Math.max(f.name.length * 9.4, sub.length * 6.1)) + 24;
  const x = f.side > 0 ? f.pin.x + 18 : Math.max(6, f.pin.x - 18 - w);
  return { x, y: f.pin.y - 52, w, h: 46 };
}

/* Rose and lotus petals, as on the invite's scroll. */
function petals(count) {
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
    const lotus = p % 3 === 0;
    const el = document.createElement("i");
    el.className = "petal " + (lotus ? "lotus" : "rose");
    const s = 0.75 + Math.random() * 0.6;
    el.style.width = (lotus ? 11 : 14) * s + "px";
    el.style.height = (lotus ? 22 : 13) * s + "px";
    el.style.left = Math.random() * 100 + "%";
    el.style.setProperty("--t", (5.6 + Math.random() * 1.4).toFixed(2) + "s");
    el.style.setProperty("--d", (Math.random() * 0.8).toFixed(2) + "s");
    el.style.setProperty("--dx", Math.round((Math.random() - 0.5) * Wd * 0.35) + "px");
    el.style.setProperty("--r0", Math.round(Math.random() * 360) + "deg");
    el.style.setProperty("--r1", Math.round(200 + Math.random() * 400) * (Math.random() < 0.5 ? -1 : 1) + "deg");
    el.style.setProperty("--sx", Math.round(8 + Math.random() * 16) + "px");
    el.style.setProperty("--sw", (1.6 + Math.random() * 1.4).toFixed(2) + "s");
    el.innerHTML = "<b></b>";
    el.addEventListener("animationend", function (e) { if (e.animationName === "fall") this.remove(); });
    sky.appendChild(el);
  }
}

/* ---------- Couple (placeholder) ---------- */
function Couple({ look, armRef }) {
  const L = LOOKS[look];
  if (L.img) return <image href={L.img} x={-46} y={-108} width={76} height={76} />;
  const skin = "#b97a56";
  const hair = "#2b1a1a";
  return (
    <g>
      <g transform="translate(-24,0)">
        <circle cx={-2} cy={-69} r={9} fill={hair} />
        <circle cx={-10} cy={-66} r={4.2} fill={hair} />
        <rect x={-8} y={-58} width={16} height={30} rx={6} fill={L.bride.dress} />
        <circle cx={1} cy={-67} r={7.6} fill={skin} />
        <path d="M-11,-64 Q-1,-84 11,-66 L12,-40 Q7,-48 8,-60 Q0,-72 -7,-61 L-12,-38 Z" fill={L.bride.dupatta} opacity={0.93} />
        <circle cx={1.5} cy={-74.5} r={1.6} fill="#c8a04a" />
      </g>
      <g transform="translate(4,0)">
        <rect x={-9} y={-62} width={18} height={34} rx={6} fill={L.groom.coat} stroke="rgba(59,57,32,.25)" strokeWidth={0.8} />
        <circle cx={0} cy={-55} r={1.3} fill={L.groom.trim} />
        <circle cx={0} cy={-49} r={1.3} fill={L.groom.trim} />
        <circle cx={0} cy={-71} r={8.4} fill={skin} />
        <path d="M-10,-76 Q0,-90 10,-76 Q11,-73 9,-72 L-9,-72 Q-11,-73 -10,-76 Z" fill={L.groom.safa} />
        <circle cx={7} cy={-84} r={2.4} fill={L.groom.trim} />
        <g ref={armRef}>
          <rect x={6} y={-77} width={5} height={20} rx={2.5} fill={L.groom.coat} stroke="rgba(59,57,32,.25)" strokeWidth={0.8} />
          <circle cx={8.5} cy={-78} r={3} fill={skin} />
        </g>
      </g>
    </g>
  );
}

/* ---------- Car (placeholder, faces right) ---------- */
function Car({ look, refs }) {
  const garland = [];
  for (let x = -52, i = 0; x <= 16; x += 6.8, i++)
    garland.push(<circle key={x} cx={x} cy={-38} r={3.2} fill={i % 2 ? "#e3a531" : "#d9536d"} />);
  const wheel = (cx, ref) => (
    <g key={cx} ref={ref} transform={`translate(${cx},-10)`}>
      <circle r={11} fill="#3b3920" />
      <circle r={5.5} fill="#d9c49a" />
      <rect x={-1} y={-10} width={2} height={20} fill="#d9c49a" opacity={0.8} />
      <rect x={-10} y={-1} width={20} height={2} fill="#d9c49a" opacity={0.8} />
    </g>
  );
  return (
    <g ref={refs.squash}>
      <g ref={refs.bob}>
        <ellipse cx={0} cy={2} rx={56} ry={5} fill="#3b3920" opacity={0.14} />
        <g clipPath="url(#seatClip)">
          <g ref={refs.couple}>
            <Couple look={look} armRef={refs.arm} />
          </g>
        </g>
        <polygon points="18,-38 28,-38 21,-62 15,-62" fill="rgba(217,196,154,0.35)" stroke="#a6824f" strokeWidth={1.4} />
        <path d="M-58,-12 L-58,-28 Q-58,-38 -46,-38 L22,-38 Q44,-38 54,-30 Q60,-26 60,-18 L60,-12 Q60,-8 56,-8 L-54,-8 Q-58,-8 -58,-12 Z" fill="#4a4526" />
        <line x1={-56} y1={-26} x2={58} y2={-26} stroke="#c8a04a" strokeWidth={2} />
        <line x1={-12} y1={-36} x2={-12} y2={-12} stroke="#2e2c17" strokeWidth={1.4} />
        <circle cx={57} cy={-21} r={3.6} fill="#f4e2a6" />
        <rect x={-60.5} y={-24} width={3} height={7} rx={1} fill="#b3202e" />
        {garland}
        <circle cx={-33} cy={-10} r={14} fill="#fbf5e5" opacity={0.0} />
        {wheel(-33, refs.w1)}
        {wheel(33, refs.w2)}
      </g>
    </g>
  );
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
    const ty = Math.min(0, vh * cam.current.r - (pt.y - 40) * s);
    worldRef.current.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
    lenRef.current = len;
  }, []);

  const setCam = (r, instant) => {
    gsap.killTweensOf(cam.current);
    if (instant) { cam.current.r = r; placeCar(lenRef.current); return; }
    gsap.to(cam.current, { r, duration: 0.7, ease: "power2.inOut", onUpdate: () => placeCar(lenRef.current) });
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
      gsap.fromTo(el, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "power3.out" });
      gsap.fromTo(el.querySelectorAll("[data-reveal]"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, delay: 0.25, ease: "power2.out" });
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
      tl.fromTo(card, { x: dx, y: dy, scale: 0.06, rotation: -10, opacity: 0 }, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.85, ease: "back.out(1.3)" });
      tl.fromTo(card.querySelectorAll("[data-in]"), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.09, ease: "power2.out" }, "-=0.25");
      tl.fromTo(el.querySelectorAll("[data-after]"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.08 }, "-=0.3");
      petals(26);
    }
    if (phase === "finale" && finaleRef.current) {
      gsap.fromTo(finaleRef.current, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" });
      petals(36);
    }
  }, [phase, stop]);

  function setTint(t, instant) {
    TINTS.forEach((k) => { const el = tintRefs.current[k]; if (el) gsap.to(el, { opacity: k === t ? 1 : 0, duration: instant ? 0 : 1.4 }); });
  }

  function hidePanels(cb) {
    const els = [sheetRef.current, stopRef.current, finaleRef.current].filter(Boolean);
    if (!els.length) return cb();
    gsap.to(els, { opacity: 0, y: 30, duration: 0.35, ease: "power2.in", onComplete: cb });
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
    tl.to(refs.couple.current, { y: 0, duration: 0.5, ease: "back.out(2.4)" });
  }

  function drive(to, cb) {
    const from = lenRef.current;
    const dur = Math.min(3.6, Math.max(1.3, Math.abs(to - from) / 170));
    bobTween.current = gsap.to(refs.bob.current, { y: -2.2, duration: 0.16, repeat: -1, yoyo: true, ease: "sine.inOut" });
    const o = { len: from };
    gsap.to(o, {
      len: to, duration: dur, ease: "power1.inOut",
      onUpdate: () => placeCar(o.len),
      onComplete: () => { bobTween.current && bobTween.current.kill(); gsap.set(refs.bob.current, { y: 0 }); cb(); },
    });
  }

  function arrive(i) {
    const f = FUNCS[i];
    gsap.fromTo(refs.squash.current, { scaleY: 0.86, scaleX: 1.06, transformOrigin: "50% 100%" }, { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1,0.4)" });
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
      tl.to(refs.couple.current, { y: 0, duration: 0.55, ease: "back.out(2.6)" });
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
          </defs>
          {MAP_ART.map((a) => <image key={a.src} href={a.src} x={a.x} y={a.y} width={a.w} height={a.h} preserveAspectRatio="xMidYMid slice" />)}

          <path d={ROAD_D} fill="none" stroke="#d9c49a" strokeWidth={44} strokeLinecap="round" />
          <path ref={pathRef} d={ROAD_D} fill="none" stroke="#f3e7cb" strokeWidth={38} strokeLinecap="round" />
          <path d={ROAD_D} fill="none" stroke="#a6824f" strokeWidth={2.6} strokeDasharray="0.1 11" strokeLinecap="round" />

          <g transform="translate(200,2222)">
            <rect x={-96} y={-16} width={192} height={32} rx={16} fill="#fefaee" stroke="#a6824f" strokeWidth={1} />
            <text x={0} y={5.5} textAnchor="middle" className="svgVenue">{VENUE}</text>
          </g>

          {FUNCS.map((fn, i) => {
            const b = labelBox(fn);
            const done = visited.includes(i);
            const active = stop === i && phase === "arrived";
            return (
              <g key={fn.name} className="pin" role="button" tabIndex={phase === "cover" ? -1 : 0} aria-label={`Go to ${fn.name}, ${fn.short}, ${fn.t}`} onClick={() => goTo(i)} onKeyDown={onPinKey(i)}>
                <rect x={Math.min(b.x, fn.pin.x - 18)} y={b.y - 6} width={b.w + 40} height={b.h + 52} fill="transparent" />
                <rect className="plabel" x={b.x} y={b.y} width={b.w} height={b.h} rx={8} fill="#fefaee" stroke={active ? "#3b3920" : "#a6824f"} strokeWidth={active ? 1.6 : 1} />
                <text x={b.x + 12} y={b.y + 19} className="svgLabel">{fn.name}</text>
                <text x={b.x + 12} y={b.y + 37} className="svgSub">{fn.short} · {fn.t}</text>
                <g ref={(el) => (pinRefs.current[i] = el)} transform={`translate(${fn.pin.x},${fn.pin.y})`}>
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
        <div className="stopLayer" ref={stopRef} key={stop} role="dialog" aria-live="polite" aria-label={f.name}>
          <div className="stopInner">
            <p className="eyebrow stopTag" data-after>Celebration {stop + 1} of {FUNCS.length}</p>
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
