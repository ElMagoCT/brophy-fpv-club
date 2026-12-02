/* ===========================================================================
   FPV GROUND SCHOOL - CONTENT
   ---------------------------------------------------------------------------
   Data only. No behavior. Three exports:

     GS_MODULES  one module per badge with a quiz: 18 since 2026-11-25, when every
                 badge got a club video and a quiz (see the note on GS_MODULES)
     GS_COURSE   every lesson, quiz lessons included (62 since 2026-11-25)
     GS_QUIZ     the quiz pools, one per module code ('mod'); a quiz lesson
                 draws its qn questions from the pool named by its 'pool'

   THE LESSON IDS IN HERE MUST MATCH config.json EXACTLY, and both must stay
   frozen forever. A student's record is keyed by lesson id. Renaming a title
   is free; changing an id orphans every student's record of that lesson.
   Removing a lesson from config.json stops it appearing but does NOT delete
   anyone's progress - that\'s deliberate, and the same rule as a retired sim.

   Card copy is held to roughly 100 words per card on purpose. A turn on this
   machine is fifteen minutes and Ground School is competing with five flight
   simulators for it. If it reads like a textbook, nobody finishes it.
   =========================================================================== */

/* ---------------------------------------------------------------------------
   Sketch-idiom artwork. Ink strokes on cream, rust for the thing being
   pointed at, dashed for anything imaginary. Sized by viewBox, scaled by CSS.
   --------------------------------------------------------------------------- */
var GS_ART = {

  /* four motors seen from above, numbered, with spin directions */
  quadTop: '<svg viewBox="0 0 300 300">' +
    '<g stroke="var(--ink)" stroke-width="2.6" fill="none">' +
      '<path d="M96 96 L204 204 M204 96 L96 204"/>' +
      '<rect x="126" y="126" width="48" height="48" rx="3" fill="var(--paper-2)"/>' +
    '</g>' +
    '<g fill="none" stroke="var(--ink)" stroke-width="2">' +
      '<circle cx="88" cy="88" r="30"/><circle cx="212" cy="88" r="30"/>' +
      '<circle cx="88" cy="212" r="30"/><circle cx="212" cy="212" r="30"/>' +
    '</g>' +
    '<g fill="var(--rust)" font-family="var(--font-mono)" font-size="15">' +
      '<text x="205" y="222" text-anchor="middle">1</text>' +
      '<text x="205" y="98"  text-anchor="middle">2</text>' +
      '<text x="81"  y="222" text-anchor="middle">3</text>' +
      '<text x="81"  y="98"  text-anchor="middle">4</text>' +
    '</g>' +
    '<g stroke="var(--rust)" stroke-width="1.8" fill="none" opacity=".85">' +
      /* CW arrows on the 2/3 diagonal, CCW on the 1/4 diagonal */
      '<path d="M212 62 A26 26 0 0 1 238 88"/><path d="M232 80 L238 88 L230 93"/>' +
      '<path d="M88 238 A26 26 0 0 1 62 212"/><path d="M68 220 L62 212 L70 207"/>' +
      '<path d="M88 62 A26 26 0 0 0 62 88"/><path d="M68 80 L62 88 L70 93"/>' +
      '<path d="M212 238 A26 26 0 0 0 238 212"/><path d="M232 220 L238 212 L230 207"/>' +
    '</g>' +
    '<path d="M150 126 L150 60" stroke="var(--rust)" stroke-width="2.4" stroke-dasharray="6 4"/>' +
    '<path d="M142 72 L150 58 L158 72" fill="none" stroke="var(--rust)" stroke-width="2.4"/>' +
    '<text x="150" y="46" text-anchor="middle" font-family="var(--font-mono)" font-size="13" fill="var(--rust)" letter-spacing="2">NOSE</text>' +
    '</svg>',

  /* the two sticks, mode 2, labeled */
  sticksMode2: '<svg viewBox="0 0 320 190">' +
    '<g fill="none" stroke="var(--ink)" stroke-width="2.2">' +
      '<rect x="14" y="26" width="292" height="140" rx="8" fill="var(--paper-2)"/>' +
      '<circle cx="88" cy="98" r="40"/><circle cx="232" cy="98" r="40"/>' +
    '</g>' +
    '<g stroke="rgba(31,51,80,.35)" stroke-width="1.2">' +
      '<path d="M88 62 L88 134 M52 98 L124 98 M232 62 L232 134 M196 98 L268 98"/>' +
    '</g>' +
    '<circle cx="88" cy="98" r="9" fill="var(--rust)"/><circle cx="232" cy="98" r="9" fill="var(--rust)"/>' +
    '<g font-family="var(--font-mono)" font-size="10.5" fill="var(--ink-soft)" letter-spacing="1.4">' +
      '<text x="88" y="52" text-anchor="middle">THROTTLE</text>' +
      '<text x="88" y="158" text-anchor="middle">THROTTLE</text>' +
      '<text x="34" y="102">YAW</text><text x="128" y="102">YAW</text>' +
      '<text x="232" y="52" text-anchor="middle">PITCH</text>' +
      '<text x="232" y="158" text-anchor="middle">PITCH</text>' +
      '<text x="178" y="102">ROLL</text><text x="272" y="102">ROLL</text>' +
    '</g>' +
    '<text x="88" y="182" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--rust)">left stick</text>' +
    '<text x="232" y="182" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--rust)">right stick</text>' +
    '</svg>',

  /* a LiPo pack with its cells and the balance lead */
  lipo: '<svg viewBox="0 0 300 200">' +
    '<rect x="30" y="46" width="212" height="112" rx="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.6"/>' +
    '<g stroke="var(--ink)" stroke-width="1.6" opacity=".55">' +
      '<path d="M83 46 L83 158 M136 46 L136 158 M189 46 L189 158"/>' +
    '</g>' +
    '<g font-family="var(--font-mono)" font-size="15" fill="var(--rust)" text-anchor="middle">' +
      '<text x="56" y="108">3.7</text><text x="109" y="108">3.7</text>' +
      '<text x="162" y="108">3.7</text><text x="215" y="108">3.7</text>' +
    '</g>' +
    '<g font-family="var(--font-mono)" font-size="9" fill="var(--ink-soft)" text-anchor="middle">' +
      '<text x="56" y="126">CELL 1</text><text x="109" y="126">CELL 2</text>' +
      '<text x="162" y="126">CELL 3</text><text x="215" y="126">CELL 4</text>' +
    '</g>' +
    '<g stroke="var(--rust)" stroke-width="2.4" fill="none">' +
      '<path d="M242 78 L272 78 L272 92"/><path d="M242 126 L272 126 L272 112"/>' +
    '</g>' +
    '<g stroke="var(--ink)" stroke-width="1.5" fill="none" opacity=".7">' +
      '<path d="M30 70 L8 70 M30 80 L8 80 M30 90 L8 90 M30 100 L8 100 M30 110 L8 110"/>' +
    '</g>' +
    '<text x="2" y="42" font-family="var(--font-hand)" font-size="12" fill="var(--ink-soft)">balance</text>' +
    '<text x="136" y="34" text-anchor="middle" font-family="var(--font-mono)" font-size="13" fill="var(--ink)" letter-spacing="2.4">4S = 14.8 V NOMINAL</text>' +
    '<text x="136" y="180" text-anchor="middle" font-family="var(--font-hand)" font-size="16" fill="var(--rust)">four cells, in series</text>' +
    '</svg>',

  /* the video chain: quad -> air -> goggles */
  videoChain: '<svg viewBox="0 0 320 180">' +
    '<g fill="none" stroke="var(--ink)" stroke-width="2.2">' +
      '<rect x="16" y="62" width="72" height="52" rx="4" fill="var(--paper-2)"/>' +
      '<path d="M52 62 L52 34"/><circle cx="52" cy="27" r="8"/>' +
      '<rect x="228" y="60" width="76" height="46" rx="7" fill="var(--paper-2)"/>' +
      '<path d="M266 60 L266 34"/><circle cx="266" cy="27" r="8"/>' +
      '<circle cx="248" cy="83" r="11"/><circle cx="284" cy="83" r="11"/>' +
    '</g>' +
    '<g stroke="var(--rust)" stroke-width="1.7" fill="none" opacity=".9">' +
      '<path d="M64 34 Q104 12 144 34 Q184 56 224 34"/>' +
      '<path d="M64 44 Q104 22 144 44 Q184 66 224 44" opacity=".5"/>' +
    '</g>' +
    '<text x="144" y="16" text-anchor="middle" font-family="var(--font-mono)" font-size="12" fill="var(--rust)" letter-spacing="2.2">5.8 GHz</text>' +
    '<text x="52" y="132" text-anchor="middle" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.4">VTX</text>' +
    '<text x="266" y="126" text-anchor="middle" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.4">GOGGLES</text>' +
    '<text x="160" y="166" text-anchor="middle" font-family="var(--font-hand)" font-size="16" fill="var(--ink-soft)">one way, nothing comes back</text>' +
    '</svg>',

  /* omni vs patch coverage */
  antennas: '<svg viewBox="0 0 320 200">' +
    '<g transform="translate(78,120)">' +
      '<circle cx="0" cy="0" r="42" fill="rgba(28,85,120,.14)" stroke="var(--sky)" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '<path d="M0 0 L0 -34" stroke="var(--ink)" stroke-width="2.4"/>' +
      '<circle cx="0" cy="-38" r="6" fill="none" stroke="var(--ink)" stroke-width="2"/>' +
      '<text x="0" y="62" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--sky)" letter-spacing="1.6">OMNI</text>' +
      '<text x="0" y="78" text-anchor="middle" font-family="var(--font-hand)" font-size="13" fill="var(--ink-soft)">all round, not far</text>' +
    '</g>' +
    '<g transform="translate(232,120)">' +
      '<path d="M0 0 L-52 -68 A86 86 0 0 1 52 -68 Z" fill="rgba(143,61,18,.14)" stroke="var(--rust)" stroke-width="1.8" stroke-dasharray="5 4"/>' +
      '<rect x="-13" y="-12" width="26" height="12" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.2"/>' +
      '<text x="0" y="62" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--rust)" letter-spacing="1.6">PATCH</text>' +
      '<text x="0" y="78" text-anchor="middle" font-family="var(--font-hand)" font-size="13" fill="var(--ink-soft)">far, but only there</text>' +
    '</g>' +
    '<text x="160" y="22" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" fill="var(--ink)" letter-spacing="2.2">DIVERSITY RUNS BOTH AT ONCE</text>' +
    '</svg>',

  /* the 400 ft shelf */
  ceiling: '<svg viewBox="0 0 320 200">' +
    '<path d="M8 168 L312 168" stroke="var(--ink)" stroke-width="2.4"/>' +
    '<g stroke="var(--line-hard)" stroke-width="1.2">' +
      '<path d="M14 168 l-6 9 M44 168 l-6 9 M74 168 l-6 9 M104 168 l-6 9 M134 168 l-6 9 M164 168 l-6 9 M194 168 l-6 9 M224 168 l-6 9 M254 168 l-6 9 M284 168 l-6 9 M312 168 l-6 9"/>' +
    '</g>' +
    '<path d="M8 62 L312 62" stroke="var(--rust)" stroke-width="2.4" stroke-dasharray="9 6"/>' +
    '<text x="12" y="52" font-family="var(--font-mono)" font-size="13" fill="var(--rust)" letter-spacing="2.4">400 FT AGL - CEILING</text>' +
    '<g stroke="var(--ink-soft)" stroke-width="1.6" fill="none">' +
      '<path d="M28 168 L28 62"/><path d="M23 70 L28 60 L33 70"/><path d="M23 160 L28 170 L33 160"/>' +
    '</g>' +
    '<g transform="translate(150,116)" stroke="var(--ink)" stroke-width="2.2" fill="none">' +
      '<path d="M-16 0 L16 0"/><path d="M-22 -7 L-10 -7 M10 -7 L22 -7"/>' +
      '<path d="M-16 0 L-16 -6 M16 0 L16 -6"/>' +
    '</g>' +
    '<g transform="translate(252,90)" opacity=".8">' +
      '<path d="M-18 0 L18 0 M0 -9 L0 9 M12 -5 L12 5" stroke="var(--sky)" stroke-width="2.2" fill="none"/>' +
    '</g>' +
    '<text x="252" y="76" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--sky)">give way, always</text>' +
    '<text x="160" y="192" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">and never over people</text>' +
    '</svg>',

  /* the six parts, exploded */
  sixParts: '<svg viewBox="0 0 300 250">' +
    '<g fill="none" stroke="var(--ink)" stroke-width="2.2">' +
      '<path d="M60 176 L150 226 L240 176" stroke-dasharray="4 4" opacity=".45"/>' +
      '<rect x="96" y="40" width="108" height="26" rx="4" fill="var(--paper-2)"/>' +
      '<rect x="112" y="90" width="76" height="22" rx="3" fill="var(--paper-2)"/>' +
      '<rect x="112" y="130" width="76" height="20" rx="3" fill="var(--paper-2)"/>' +
      '<path d="M76 186 L224 186 M76 186 L150 216 L224 186"/>' +
      '<circle cx="76" cy="186" r="13"/><circle cx="224" cy="186" r="13"/>' +
    '</g>' +
    '<g font-family="var(--font-mono)" font-size="10.5" fill="var(--rust)" letter-spacing="1.4">' +
      '<text x="212" y="57">BATTERY</text>' +
      '<text x="196" y="105">FC</text>' +
      '<text x="196" y="145">ESC</text>' +
      '<text x="240" y="206">MOTOR</text>' +
      '<text x="26" y="206">FRAME</text>' +
    '</g>' +
    '<g stroke="var(--ink)" stroke-width="2" fill="none">' +
      '<path d="M150 150 L150 168"/><path d="M60 152 L60 130 L112 130" stroke-dasharray="3 3" opacity=".5"/>' +
      '<path d="M52 120 L52 100"/><circle cx="52" cy="94" r="6"/>' +
      '<rect x="36" y="120" width="32" height="14" rx="2" fill="var(--paper-2)"/>' +
    '</g>' +
    '<text x="10" y="150" font-family="var(--font-mono)" font-size="10.5" fill="var(--rust)" letter-spacing="1.4">RX</text>' +
    '<text x="150" y="244" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">six parts, that\'s the whole aircraft</text>' +
    '</svg>',

  /* nose-in reversal */
  noseIn: '<svg viewBox="0 0 300 220">' +
    '<circle cx="150" cy="196" r="9" fill="var(--ink)"/>' +
    '<text x="150" y="216" text-anchor="middle" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.6">YOU</text>' +
    '<g transform="translate(86,86)">' +
      '<g stroke="var(--ink)" stroke-width="2.4" fill="none"><path d="M-13 -13 L13 13 M13 -13 L-13 13"/></g>' +
      '<circle cx="-13" cy="-13" r="6" fill="none" stroke="var(--ink-soft)" stroke-width="1.6"/>' +
      '<circle cx="13" cy="-13" r="6" fill="none" stroke="var(--ink-soft)" stroke-width="1.6"/>' +
      '<circle cx="-13" cy="13" r="6" fill="var(--green)"/><circle cx="13" cy="13" r="6" fill="var(--green)"/>' +
      '<path d="M0 -12 L-6 -26 L6 -26 Z" fill="var(--green)"/>' +
      '<text x="0" y="-36" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--green)" letter-spacing="1.2">NOSE AWAY</text>' +
      '<path d="M20 4 L46 4" stroke="var(--green)" stroke-width="2.2"/><path d="M40 -2 L46 4 L40 10" fill="none" stroke="var(--green)" stroke-width="2.2"/>' +
      '<text x="33" y="24" text-anchor="middle" font-family="var(--font-hand)" font-size="13" fill="var(--green)">push right,</text>' +
      '<text x="33" y="38" text-anchor="middle" font-family="var(--font-hand)" font-size="13" fill="var(--green)">goes right</text>' +
    '</g>' +
    '<g transform="translate(214,86)">' +
      '<g stroke="var(--ink)" stroke-width="2.4" fill="none"><path d="M-13 -13 L13 13 M13 -13 L-13 13"/></g>' +
      '<circle cx="-13" cy="-13" r="6" fill="none" stroke="var(--ink-soft)" stroke-width="1.6"/>' +
      '<circle cx="13" cy="-13" r="6" fill="none" stroke="var(--ink-soft)" stroke-width="1.6"/>' +
      '<circle cx="-13" cy="13" r="6" fill="var(--rust)"/><circle cx="13" cy="13" r="6" fill="var(--rust)"/>' +
      '<path d="M0 12 L-6 26 L6 26 Z" fill="var(--rust)"/>' +
      '<text x="0" y="-30" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--rust)" letter-spacing="1.2">NOSE IN</text>' +
      '<path d="M-20 4 L-46 4" stroke="var(--rust)" stroke-width="2.2"/><path d="M-40 -2 L-46 4 L-40 10" fill="none" stroke="var(--rust)" stroke-width="2.2"/>' +
      '<text x="-30" y="26" text-anchor="middle" font-family="var(--font-hand)" font-size="13" fill="var(--rust)">push right,</text>' +
      '<text x="-30" y="40" text-anchor="middle" font-family="var(--font-hand)" font-size="13" fill="var(--rust)">goes LEFT</text>' +
    '</g>' +
    '</svg>',

  /* the two jobs on a flight line (the timer went 2026-10-10) */
  threeJobs: '<svg viewBox="0 0 320 210">' +
    '<g stroke="var(--ink)" stroke-width="2" fill="none">' +
      '<path d="M14 168 L306 168"/>' +
    '</g>' +
    '<g stroke="var(--line-hard)" stroke-width="1.1">' +
      '<path d="M22 168 l-6 9 M62 168 l-6 9 M102 168 l-6 9 M142 168 l-6 9 M182 168 l-6 9 M222 168 l-6 9 M262 168 l-6 9 M302 168 l-6 9"/>' +
    '</g>' +
    /* pilot */
    '<g transform="translate(100,140)">' +
      '<circle cx="0" cy="-30" r="9" fill="var(--rust)"/>' +
      '<path d="M0 -21 L0 0 M-11 -12 L11 -12 M0 0 L-8 22 M0 0 L8 22" stroke="var(--rust)" stroke-width="2.6" fill="none"/>' +
      '<rect x="-13" y="-16" width="26" height="9" rx="2" fill="var(--paper-2)" stroke="var(--rust)" stroke-width="1.8"/>' +
      '<text x="0" y="42" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--rust)" letter-spacing="1.4">PILOT</text>' +
    '</g>' +
    /* spotter, eyes up */
    '<g transform="translate(190,140)">' +
      '<circle cx="0" cy="-30" r="9" fill="none" stroke="var(--ink)" stroke-width="2.2"/>' +
      '<path d="M0 -21 L0 0 M-11 -14 L9 -22 M0 0 L-8 22 M0 0 L8 22" stroke="var(--ink)" stroke-width="2.6" fill="none"/>' +
      '<path d="M12 -30 L38 -46" stroke="var(--sky)" stroke-width="1.6" stroke-dasharray="4 3"/>' +
      '<text x="0" y="42" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--ink)" letter-spacing="1.4">SPOTTER</text>' +
    '</g>' +
    /* the aircraft, out front */
    '<g transform="translate(268,58)" stroke="var(--ink)" stroke-width="2" fill="none">' +
      '<path d="M-14 0 L14 0"/><path d="M-19 -6 L-9 -6 M9 -6 L19 -6"/>' +
      '<path d="M-14 0 L-14 -5 M14 0 L14 -5"/>' +
    '</g>' +
    '<text x="160" y="26" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" fill="var(--ink)" letter-spacing="2.2">TWO JOBS, EVERY FLIGHT</text>' +
    '<text x="160" y="200" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">nobody walks out until the props have stopped</text>' +
    '</svg>',

  /* the two calls, as a strip */
  callouts: '<svg viewBox="0 0 320 130">' +
    '<g font-family="var(--font-mono)" font-size="12" letter-spacing="2">' +
      '<rect x="16" y="22" width="288" height="34" fill="none" stroke="var(--amber)" stroke-width="2"/>' +
      '<text x="26" y="44" fill="var(--amber)">TAKEOFF</text>' +
      '<text x="296" y="44" text-anchor="end" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">leaving the ground</text>' +
      '<rect x="16" y="72" width="288" height="34" fill="var(--green)" stroke="var(--green)" stroke-width="2"/>' +
      '<text x="26" y="94" fill="#fff">LANDING</text>' +
      '<text x="296" y="94" text-anchor="end" font-family="var(--font-hand)" font-size="14" fill="#fff">before you descend</text>' +
    '</g>' +
    '</svg>',

  /* the rules sheet on the wall by the sims */
  rulesSheet: '<svg viewBox="0 0 300 180">' +
    '<rect x="88" y="14" width="124" height="156" rx="3" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.2"/>' +
    '<rect x="136" y="8" width="28" height="12" rx="2" fill="var(--ink)"/>' +
    '<text x="150" y="42" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--ink)" letter-spacing="1.6">FLIGHT RULES</text>' +
    '<g stroke="var(--ink-soft)" stroke-width="2" stroke-linecap="round">' +
      '<path d="M104 60 L196 60 M104 74 L196 74 M104 88 L196 88 M104 102 L196 102 M104 116 L196 116 M104 130 L196 130"/>' +
    '</g>' +
    '<path d="M104 144 L196 144" stroke="var(--rust)" stroke-width="2.6" stroke-linecap="round"/>' +
    '<text x="150" y="160" text-anchor="middle" font-family="var(--font-mono)" font-size="8" fill="var(--rust)" letter-spacing="1.2">LAND MEANS LAND</text>' +
    '<text x="46" y="100" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">seven</text>' +
    '<text x="254" y="100" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">rules</text>' +
    '</svg>',

  /* the flight request form, a day ahead */
  askFirst: '<svg viewBox="0 0 300 180">' +
    '<rect x="40" y="30" width="130" height="130" rx="4" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.2"/>' +
    '<text x="105" y="54" text-anchor="middle" font-family="var(--font-mono)" font-size="9" fill="var(--ink)" letter-spacing="1.4">FLIGHT REQUEST</text>' +
    '<g stroke="var(--ink-soft)" stroke-width="1.8" stroke-linecap="round">' +
      '<path d="M56 74 L154 74 M56 92 L154 92 M56 110 L154 110 M56 128 L120 128"/>' +
    '</g>' +
    '<circle cx="222" cy="95" r="42" fill="none" stroke="var(--ink)" stroke-width="2.4"/>' +
    '<path d="M222 95 L222 62 M222 95 L244 95" stroke="var(--rust)" stroke-width="2.8" stroke-linecap="round"/>' +
    '<circle cx="222" cy="95" r="3" fill="var(--rust)"/>' +
    '<text x="222" y="156" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--rust)" letter-spacing="2">24 H AHEAD</text>' +
    '<text x="150" y="20" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" fill="var(--green)" letter-spacing="2">ASK FIRST. EVERY FLIGHT.</text>' +
    '</svg>',

  /* LiPo safety: bag, hard surface, never unattended */
  lipoSafety: '<svg viewBox="0 0 320 180">' +
    '<rect x="30" y="70" width="110" height="66" rx="5" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.4"/>' +
    '<path d="M30 86 L140 86" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="4 3"/>' +
    '<text x="85" y="80" text-anchor="middle" font-family="var(--font-mono)" font-size="8.5" fill="var(--ink-soft)" letter-spacing="1">FIRE BAG</text>' +
    '<rect x="52" y="98" width="30" height="18" rx="2" fill="var(--green)" opacity=".75"/>' +
    '<rect x="90" y="98" width="30" height="18" rx="2" fill="var(--green)" opacity=".75"/>' +
    '<path d="M20 136 L300 136" stroke="var(--ink)" stroke-width="2.4"/>' +
    '<g stroke="var(--line-hard)" stroke-width="1.1">' +
      '<path d="M28 136 l-6 9 M68 136 l-6 9 M108 136 l-6 9 M148 136 l-6 9 M188 136 l-6 9 M228 136 l-6 9 M268 136 l-6 9 M298 136 l-6 9"/>' +
    '</g>' +
    /* the puffed one, quarantined */
    '<g transform="translate(220,104)">' +
      '<path d="M-30 -16 Q0 -30 30 -16 Q36 0 30 16 Q0 30 -30 16 Q-36 0 -30 -16 Z" fill="rgba(143,61,18,.18)" stroke="var(--rust)" stroke-width="2.4"/>' +
      '<path d="M-16 -10 L16 10 M16 -10 L-16 10" stroke="var(--rust)" stroke-width="2.6"/>' +
    '</g>' +
    '<text x="220" y="146" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--rust)" letter-spacing="1.4">PUFFED = DONE</text>' +
    '<text x="160" y="26" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--ink)" letter-spacing="2">HARD SURFACE. IN A BAG. NEVER ALONE.</text>' +
    '<text x="160" y="48" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--rust)">water won\'t put this out. it makes its own oxygen.</text>' +
    '</svg>',

  /* the three go/no-go piles */
  goNoGo: '<svg viewBox="0 0 320 180">' +
    '<g stroke-width="2.2" fill="none">' +
      '<rect x="14" y="46" width="90" height="92" stroke="var(--green)"/>' +
      '<rect x="115" y="46" width="90" height="92" stroke="var(--amber)"/>' +
      '<rect x="216" y="46" width="90" height="92" stroke="var(--rust)"/>' +
    '</g>' +
    '<g font-family="var(--font-mono)" font-size="12" letter-spacing="1.6" text-anchor="middle">' +
      '<text x="59"  y="70" fill="var(--green)">FLY</text>' +
      '<text x="160" y="70" fill="var(--amber)">NOT YET</text>' +
      '<text x="261" y="70" fill="var(--rust)">NO FLY</text>' +
    '</g>' +
    '<g font-family="var(--font-hand)" font-size="13" fill="var(--ink-soft)" text-anchor="middle">' +
      '<text x="59"  y="96">nothing to</text><text x="59"  y="112">change</text>' +
      '<text x="160" y="96">one thing</text><text x="160" y="112">changes first</text>' +
      '<text x="261" y="96">not today,</text><text x="261" y="112">no workaround</text>' +
    '</g>' +
    '<g stroke="var(--ink)" stroke-width="1.6" fill="none" opacity=".55">' +
      '<path d="M160 20 L59 42 M160 20 L160 42 M160 20 L261 42"/>' +
    '</g>' +
    '<circle cx="160" cy="16" r="6" fill="var(--ink)"/>' +
    '<text x="160" y="170" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--rust)">the mistake isn\'t sorting at all</text>' +
    '</svg>',

  /* how the motors make each movement */
  mixTable: '<svg viewBox="0 0 320 200">' +
    '<g font-family="var(--font-mono)" font-size="10" letter-spacing="1.2">' +
      '<text x="16" y="26" fill="var(--ink-soft)">MOVEMENT</text>' +
      '<text x="176" y="26" fill="var(--ink-soft)">WHICH MOTORS SPEED UP</text>' +
    '</g>' +
    '<path d="M14 32 L306 32" stroke="var(--ink)" stroke-width="1.6"/>' +
    '<g font-family="var(--font-body)" font-size="13" font-weight="500" fill="var(--ink)">' +
      '<text x="16" y="56">Climb</text><text x="16" y="88">Roll right</text>' +
      '<text x="16" y="120">Pitch forward</text><text x="16" y="152">Yaw right</text>' +
    '</g>' +
    '<g font-family="var(--font-hand)" font-size="15" fill="var(--rust)">' +
      '<text x="176" y="56">all four</text>' +
      '<text x="176" y="88">the two on the LEFT</text>' +
      '<text x="176" y="120">the two at the BACK</text>' +
      '<text x="176" y="152">the CCW diagonal pair</text>' +
    '</g>' +
    '<g stroke="rgba(31,51,80,.22)" stroke-width="1">' +
      '<path d="M14 66 L306 66 M14 98 L306 98 M14 130 L306 130"/>' +
    '</g>' +
    '<text x="160" y="182" text-anchor="middle" font-family="var(--font-hand)" font-size="14.5" fill="var(--ink-soft)">roll and pitch are about which SIDE. yaw is about spin.</text>' +
    '</svg>',

  /* analog degrades, digital falls off a cliff */
  failCurves: '<svg viewBox="0 0 320 200">' +
    '<g stroke="var(--ink)" stroke-width="1.8" fill="none">' +
      '<path d="M40 26 L40 160 L300 160"/>' +
    '</g>' +
    '<text x="34" y="22" text-anchor="end" font-family="var(--font-mono)" font-size="9" fill="var(--ink-soft)">GOOD</text>' +
    '<text x="34" y="164" text-anchor="end" font-family="var(--font-mono)" font-size="9" fill="var(--ink-soft)">GONE</text>' +
    '<text x="170" y="184" text-anchor="middle" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.6">DISTANCE &rarr;</text>' +
    /* analog: a long slope */
    '<path d="M40 34 L120 48 L190 84 L250 128 L296 156" fill="none" stroke="var(--sky)" stroke-width="2.8"/>' +
    '<text x="120" y="42" font-family="var(--font-mono)" font-size="10" fill="var(--sky)" letter-spacing="1.2">ANALOG</text>' +
    /* digital: flat then a cliff */
    '<path d="M40 32 L206 32 L214 158 L296 158" fill="none" stroke="var(--rust)" stroke-width="2.8"/>' +
    '<text x="120" y="26" font-family="var(--font-mono)" font-size="10" fill="var(--rust)" letter-spacing="1.2">DIGITAL</text>' +
    '<path d="M214 96 L246 96" stroke="var(--rust)" stroke-width="1.4" stroke-dasharray="3 3"/>' +
    '<text x="250" y="100" font-family="var(--font-hand)" font-size="14" fill="var(--rust)">no warning</text>' +
    '<text x="150" y="120" font-family="var(--font-hand)" font-size="14" fill="var(--sky)">static = your gauge</text>' +
    '</svg>',

  /* raceband spacing against a packed band */
  raceband: '<svg viewBox="0 0 320 180">' +
    '<text x="16" y="28" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.4">A PACKED BAND - CHANNELS TOO CLOSE</text>' +
    '<path d="M16 56 L304 56" stroke="var(--ink)" stroke-width="1.6"/>' +
    '<g fill="var(--rust)">' +
      '<rect x="40" y="40" width="4" height="16"/><rect x="62" y="40" width="4" height="16"/>' +
      '<rect x="84" y="40" width="4" height="16"/><rect x="106" y="40" width="4" height="16"/>' +
      '<rect x="128" y="40" width="4" height="16"/><rect x="150" y="40" width="4" height="16"/>' +
      '<rect x="172" y="40" width="4" height="16"/><rect x="194" y="40" width="4" height="16"/>' +
    '</g>' +
    '<g fill="rgba(143,61,18,.22)">' +
      '<rect x="30" y="38" width="24" height="20"/><rect x="52" y="38" width="24" height="20"/>' +
      '<rect x="74" y="38" width="24" height="20"/><rect x="96" y="38" width="24" height="20"/>' +
    '</g>' +
    '<text x="230" y="52" font-family="var(--font-hand)" font-size="14" fill="var(--rust)">they bleed</text>' +
    '<text x="16" y="102" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.4">RACEBAND - SPREAD OUT ON PURPOSE</text>' +
    '<path d="M16 130 L304 130" stroke="var(--ink)" stroke-width="1.6"/>' +
    '<g fill="var(--green)">' +
      '<rect x="40" y="114" width="4" height="16"/><rect x="106" y="114" width="4" height="16"/>' +
      '<rect x="172" y="114" width="4" height="16"/><rect x="238" y="114" width="4" height="16"/>' +
    '</g>' +
    '<g font-family="var(--font-mono)" font-size="8.5" fill="var(--green)" text-anchor="middle">' +
      '<text x="42" y="146">R1</text><text x="108" y="146">R3</text>' +
      '<text x="174" y="146">R5</text><text x="240" y="146">R7</text>' +
    '</g>' +
    '<text x="160" y="170" text-anchor="middle" font-family="var(--font-hand)" font-size="14.5" fill="var(--ink-soft)">leave a gap and four of you can fly at once</text>' +
    '</svg>',

  /* the throttle sawtooth against a smooth trace */
  throttleTrace: '<svg viewBox="0 0 320 180">' +
    '<path d="M30 24 L30 150 L300 150" stroke="var(--ink)" stroke-width="1.8" fill="none"/>' +
    /* the beginner sawtooth */
    '<path d="M34 132 L52 40 L70 132 L88 44 L106 132 L124 38 L142 132 L160 46" ' +
      'fill="none" stroke="var(--rust)" stroke-width="2.4"/>' +
    '<text x="40" y="34" font-family="var(--font-mono)" font-size="9.5" fill="var(--rust)" letter-spacing="1.2">BANG-BANG</text>' +
    /* the smooth one */
    '<path d="M172 96 Q196 78 214 88 Q236 100 256 84 Q276 70 296 80" ' +
      'fill="none" stroke="var(--green)" stroke-width="2.8"/>' +
    '<text x="196" y="60" font-family="var(--font-mono)" font-size="9.5" fill="var(--green)" letter-spacing="1.2">SMOOTH</text>' +
    '<path d="M166 24 L166 150" stroke="rgba(31,51,80,.30)" stroke-width="1.2" stroke-dasharray="4 4"/>' +
    '<text x="18" y="90" text-anchor="end" font-family="var(--font-mono)" font-size="9" fill="var(--ink-soft)" transform="rotate(-90 18 90)">THROTTLE</text>' +
    '<text x="160" y="172" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">small and early beats big and late</text>' +
    '</svg>',

  /* the two sums, written out */
  batteryMath: '<svg viewBox="0 0 320 200">' +
    '<rect x="14" y="20" width="292" height="70" fill="none" stroke="var(--ink)" stroke-width="1.8"/>' +
    '<text x="26" y="40" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.6">HOW MUCH CAN IT GIVE</text>' +
    '<text x="26" y="66" font-family="var(--font-mono)" font-size="15" fill="var(--ink)">mAh</text>' +
    '<text x="70" y="66" font-family="var(--font-mono)" font-size="15" fill="var(--ink-soft)">/ 1000 &times;</text>' +
    '<text x="152" y="66" font-family="var(--font-mono)" font-size="15" fill="var(--ink)">C</text>' +
    '<text x="176" y="66" font-family="var(--font-mono)" font-size="15" fill="var(--ink-soft)">=</text>' +
    '<text x="200" y="66" font-family="var(--font-mono)" font-size="15" fill="var(--rust)">amps</text>' +
    '<text x="26" y="82" font-family="var(--font-hand)" font-size="13" fill="var(--ink-soft)">1500 / 1000 &times; 100C = 150 A</text>' +
    '<rect x="14" y="102" width="292" height="70" fill="none" stroke="var(--ink)" stroke-width="1.8"/>' +
    '<text x="26" y="122" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.6">HOW LONG WILL IT FLY</text>' +
    '<text x="26" y="148" font-family="var(--font-mono)" font-size="15" fill="var(--ink)">80%</text>' +
    '<text x="66" y="148" font-family="var(--font-mono)" font-size="15" fill="var(--ink-soft)">of Ah / amps &times; 60 =</text>' +
    '<text x="242" y="148" font-family="var(--font-mono)" font-size="15" fill="var(--rust)">minutes</text>' +
    '<text x="26" y="164" font-family="var(--font-hand)" font-size="13" fill="var(--ink-soft)">land with a reserve, never run a pack flat</text>' +
    '<text x="160" y="192" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--rust)">the math you\'ll do forever</text>' +
    '</svg>',

  /* the hover box and small corrections */
  hoverBox: '<svg viewBox="0 0 320 200">' +
    '<rect x="70" y="52" width="180" height="60" fill="rgba(143,61,18,.10)" stroke="var(--rust)" stroke-width="1.8" stroke-dasharray="5 4"/>' +
    '<text x="76" y="46" font-family="var(--font-mono)" font-size="9.5" fill="var(--rust)" letter-spacing="1.4">HOLD IT IN HERE</text>' +
    '<line x1="70" y1="82" x2="250" y2="82" stroke="var(--rust)" stroke-width=".9" stroke-dasharray="2 5"/>' +
    /* aircraft */
    '<g transform="translate(160,86)">' +
      '<rect x="-11" y="-2" width="22" height="4" rx="1.4" fill="var(--ink)"/>' +
      '<line x1="-19" y1="-7" x2="-5" y2="-7" stroke="var(--rust)" stroke-width="2.4"/>' +
      '<line x1="5" y1="-7" x2="19" y2="-7" stroke="var(--rust)" stroke-width="2.4"/>' +
      '<line x1="-13" y1="-2" x2="-13" y2="-6" stroke="var(--ink)" stroke-width="1.5"/>' +
      '<line x1="13" y1="-2" x2="13" y2="-6" stroke="var(--ink)" stroke-width="1.5"/>' +
    '</g>' +
    /* the small correction arrows, all round it */
    '<g stroke="var(--green)" stroke-width="1.6" fill="none" opacity=".9">' +
      '<path d="M160 62 L160 72"/><path d="M156 68 L160 72 L164 68"/>' +
      '<path d="M160 108 L160 98"/><path d="M156 102 L160 98 L164 102"/>' +
      '<path d="M132 86 L142 86"/><path d="M138 82 L142 86 L138 90"/>' +
      '<path d="M188 86 L178 86"/><path d="M182 82 L178 86 L182 90"/>' +
    '</g>' +
    '<text x="252" y="90" font-family="var(--font-hand)" font-size="14" fill="var(--green)">tiny and constant</text>' +
    '<line x1="16" y1="156" x2="304" y2="156" stroke="var(--ink)" stroke-width="2"/>' +
    '<g stroke="var(--line-hard)" stroke-width="1">' +
      '<path d="M24 156 l-5 8 M64 156 l-5 8 M104 156 l-5 8 M144 156 l-5 8 M184 156 l-5 8 M224 156 l-5 8 M264 156 l-5 8 M300 156 l-5 8"/>' +
    '</g>' +
    '<text x="160" y="186" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">a hover is kept, not set</text>' +
    '</svg>',

  /* the gate course, seen from where you stand */
  gateCourse: '<svg viewBox="0 0 320 210">' +
    '<g stroke="rgba(31,51,80,.12)" stroke-width=".8">' +
      '<path d="M20 24 H300 M20 60 H300 M20 96 H300 M20 132 H300 M20 168 H300 M20 24 V168 M76 24 V168 M132 24 V168 M188 24 V168 M244 24 V168 M300 24 V168"/>' +
    '</g>' +
    '<g stroke="var(--accent, var(--sky))" stroke-width="3.4">' +
      '<line x1="62" y1="120" x2="62" y2="146"/>' +
      '<line x1="62" y1="46"  x2="62" y2="72"/>' +
      '<line x1="150" y1="34" x2="176" y2="34"/>' +
      '<line x1="252" y1="76" x2="252" y2="102"/>' +
      '<line x1="184" y1="140" x2="210" y2="140"/>' +
      '<line x1="112" y1="92" x2="138" y2="92"/>' +
    '</g>' +
    '<g font-family="var(--font-mono)" font-size="9" fill="var(--sky)" font-weight="700">' +
      '<text x="48" y="137">1</text><text x="48" y="63">2</text>' +
      '<text x="160" y="26">3</text><text x="260" y="92">4</text>' +
      '<text x="194" y="156">5</text><text x="120" y="84">6</text>' +
    '</g>' +
    '<path d="M62 132 L62 60 L160 40 L250 88 L196 138 L124 96" fill="none" stroke="var(--rust)" stroke-width="1.4" stroke-dasharray="4 3" opacity=".85"/>' +
    /* the nose-in leg, called out */
    '<g transform="translate(124,96)">' +
      '<circle cx="0" cy="0" r="13" fill="none" stroke="var(--rust)" stroke-width="1.2" stroke-dasharray="2 3"/>' +
      '<path d="M0 6 L-4 16 L4 16 Z" fill="var(--rust)"/>' +
    '</g>' +
    '<text x="140" y="118" font-family="var(--font-hand)" font-size="13" fill="var(--rust)">nose back at you</text>' +
    '<g transform="translate(160,186)">' +
      '<circle cx="0" cy="0" r="6" fill="var(--ink)"/>' +
      '<path d="M-15 -7 A 15 15 0 0 1 15 -7" fill="none" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 3" opacity=".5"/>' +
    '</g>' +
    '<text x="174" y="190" font-family="var(--font-mono)" font-size="9" fill="var(--ink-soft)" letter-spacing="1.2">YOU</text>' +
    '</svg>',

  /* how the checkride is scored */
  checkride: '<svg viewBox="0 0 320 170">' +
    '<text x="16" y="26" font-family="var(--font-mono)" font-size="10" fill="var(--ink-soft)" letter-spacing="1.6">100 POINTS, THREE PARTS</text>' +
    '<rect x="16" y="38" width="230" height="26" fill="var(--sky)" opacity=".85"/>' +
    '<rect x="248" y="38" width="29" height="26" fill="var(--rust)" opacity=".85"/>' +
    '<rect x="279" y="38" width="25" height="26" fill="var(--amber)" opacity=".85"/>' +
    '<g font-family="var(--font-mono)" font-size="10" fill="#fff">' +
      '<text x="26" y="56">16 QUESTIONS &middot; 80</text>' +
      '<text x="252" y="56">10</text><text x="283" y="56">10</text>' +
    '</g>' +
    '<g font-family="var(--font-hand)" font-size="13" fill="var(--ink-soft)">' +
      '<text x="16" y="84">every module, three or more each</text>' +
      '<text x="16" y="104">20-second hover hold &middot; 10 points</text>' +
      '<text x="16" y="122">five orientation rounds &middot; 10 points</text>' +
    '</g>' +
    '<path d="M16 134 L304 134" stroke="var(--ink)" stroke-width="1.4"/>' +
    '<path d="M246 30 L246 142" stroke="var(--green)" stroke-width="2.4"/>' +
    '<text x="252" y="88" font-family="var(--font-mono)" font-size="11" fill="var(--green)" letter-spacing="1.4">80 = PASS</text>' +
    '<text x="16" y="152" font-family="var(--font-hand)" font-size="14" fill="var(--rust)">you can\'t pass this one just by reading</text>' +
    '</svg>',

  /* RHCP against LHCP */
  polarity: '<svg viewBox="0 0 320 180">' +
    '<g transform="translate(84,86)">' +
      '<path d="M-40 0 Q-30 -18 -20 0 Q-10 18 0 0 Q10 -18 20 0 Q30 18 40 0" fill="none" stroke="var(--green)" stroke-width="2.6"/>' +
      '<path d="M-40 8 Q-30 -10 -20 8 Q-10 26 0 8 Q10 -10 20 8 Q30 26 40 8" fill="none" stroke="var(--green)" stroke-width="2.6" opacity=".45"/>' +
      '<text x="0" y="-38" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="var(--green)" letter-spacing="1.4">RHCP &rarr; RHCP</text>' +
      '<text x="0" y="46" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--green)">matched. full signal.</text>' +
    '</g>' +
    '<g transform="translate(236,86)">' +
      '<path d="M-40 0 Q-30 -18 -20 0 Q-10 18 0 0 Q10 -18 20 0 Q30 18 40 0" fill="none" stroke="var(--rust)" stroke-width="2.6"/>' +
      '<path d="M-40 8 Q-30 26 -20 8 Q-10 -10 0 8 Q10 26 20 8 Q30 -10 40 8" fill="none" stroke="var(--rust)" stroke-width="2.6" opacity=".45"/>' +
      '<text x="0" y="-38" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="var(--rust)" letter-spacing="1.4">RHCP &rarr; LHCP</text>' +
      '<text x="0" y="46" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--rust)">most of it thrown away</text>' +
      '<path d="M-14 22 L14 22" stroke="var(--rust)" stroke-width="2"/>' +
    '</g>' +
    '<text x="160" y="24" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--ink)" letter-spacing="2">THE CORKSCREW HAS A HANDEDNESS</text>' +
    '<text x="160" y="170" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">match both ends</text>' +
    '</svg>',

  /* what blocks a 5.8 GHz link */
  linkBlockers: '<svg viewBox="0 0 320 190">' +
    '<line x1="14" y1="158" x2="306" y2="158" stroke="var(--ink)" stroke-width="2"/>' +
    /* you, with your back turned */
    '<g transform="translate(46,132)">' +
      '<circle cx="0" cy="-22" r="8" fill="var(--ink)"/>' +
      '<path d="M0 -14 L0 6 M-9 -8 L9 -8 M0 6 L-7 26 M0 6 L7 26" stroke="var(--ink)" stroke-width="2.4" fill="none"/>' +
    '</g>' +
    /* blocked low path, through a fence and a tree */
    '<path d="M58 122 L250 128" stroke="var(--rust)" stroke-width="2" stroke-dasharray="5 4"/>' +
    '<g stroke="var(--ink-soft)" stroke-width="1.5">' +
      '<path d="M136 158 L136 108 M148 158 L148 108 M130 116 L154 116 M130 132 L154 132"/>' +
    '</g>' +
    '<text x="142" y="102" text-anchor="middle" font-family="var(--font-mono)" font-size="8" fill="var(--ink-soft)">FENCE</text>' +
    '<g><path d="M196 130 L186 156 L206 156 Z" fill="rgba(45,106,62,.5)"/><rect x="194" y="150" width="4" height="10" fill="var(--ink-soft)"/></g>' +
    '<path d="M150 118 L146 126 M156 122 L152 130" stroke="var(--rust)" stroke-width="2"/>' +
    /* clear high path */
    '<path d="M58 116 Q160 52 258 96" fill="none" stroke="var(--green)" stroke-width="2.4"/>' +
    '<text x="160" y="52" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--green)">go up and it clears</text>' +
    '<g transform="translate(262,96)" stroke="var(--green)" stroke-width="2" fill="none">' +
      '<path d="M-11 0 L11 0"/><path d="M-15 -5 L-7 -5 M7 -5 L15 -5"/>' +
    '</g>' +
    '<g transform="translate(254,128)" stroke="var(--rust)" stroke-width="2" fill="none">' +
      '<path d="M-11 0 L11 0"/><path d="M-15 -5 L-7 -5 M7 -5 L15 -5"/>' +
    '</g>' +
    '<text x="160" y="182" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--rust)">your own body counts too - turn around</text>' +
    '</svg>',

  /* antenna first, battery second */
  vtxAntenna: '<svg viewBox="0 0 320 180">' +
    '<g transform="translate(82,96)">' +
      '<rect x="-26" y="-16" width="52" height="34" rx="3" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.2"/>' +
      '<path d="M0 -16 L0 -44" stroke="var(--ink)" stroke-width="2.4"/>' +
      '<circle cx="0" cy="-50" r="7" fill="none" stroke="var(--green)" stroke-width="2.4"/>' +
      '<text x="0" y="40" text-anchor="middle" font-family="var(--font-mono)" font-size="10" fill="var(--green)" letter-spacing="1.4">ANTENNA ON</text>' +
      '<text x="0" y="58" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--green)">then plug in</text>' +
    '</g>' +
    '<g transform="translate(238,96)">' +
      '<rect x="-26" y="-16" width="52" height="34" rx="3" fill="rgba(143,61,18,.14)" stroke="var(--rust)" stroke-width="2.2"/>' +
      '<path d="M0 -16 L0 -30" stroke="var(--rust)" stroke-width="2.4" stroke-dasharray="3 3"/>' +
      '<path d="M-10 -40 L10 -20 M10 -40 L-10 -20" stroke="var(--rust)" stroke-width="2.6"/>' +
      '<path d="M-18 -6 L-10 2 M18 -6 L10 2 M0 8 L0 18" stroke="var(--rust)" stroke-width="2"/>' +
      '<text x="0" y="40" text-anchor="middle" font-family="var(--font-mono)" font-size="10" fill="var(--rust)" letter-spacing="1.4">NO ANTENNA</text>' +
      '<text x="0" y="58" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--rust)">cooked in seconds</text>' +
    '</g>' +
    '<text x="160" y="26" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--ink)" letter-spacing="2">ANTENNA FIRST. BATTERY SECOND.</text>' +
    '</svg>',

  /* the four recovery steps */
  recoverSteps: '<svg viewBox="0 0 320 190">' +
    '<g font-family="var(--font-mono)" font-size="11.5" letter-spacing="2">' +
      '<rect x="16" y="24" width="288" height="30" fill="none" stroke="var(--ink)" stroke-width="1.8"/>' +
      '<text x="28" y="44" fill="var(--rust)">1  LEVEL</text>' +
      '<text x="296" y="44" text-anchor="end" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">center pitch and roll</text>' +
      '<rect x="16" y="62" width="288" height="30" fill="none" stroke="var(--ink)" stroke-width="1.8"/>' +
      '<text x="28" y="82" fill="var(--rust)">2  HOLD</text>' +
      '<text x="296" y="82" text-anchor="end" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">altitude is thinking time</text>' +
      '<rect x="16" y="100" width="288" height="30" fill="none" stroke="var(--ink)" stroke-width="1.8"/>' +
      '<text x="28" y="120" fill="var(--rust)">3  YAW</text>' +
      '<text x="296" y="120" text-anchor="end" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">until the nose points away</text>' +
      '<rect x="16" y="138" width="288" height="30" fill="var(--green)" stroke="var(--green)" stroke-width="1.8"/>' +
      '<text x="28" y="158" fill="#fff">4  GO</text>' +
      '<text x="296" y="158" text-anchor="end" font-family="var(--font-hand)" font-size="14" fill="#fff">only now do you move</text>' +
    '</g>' +
    '</svg>',

  /* rate vs angle */
  rateAngle: '<svg viewBox="0 0 320 180">' +
    '<g transform="translate(80,60)">' +
      '<path d="M-46 0 L46 0" stroke="rgba(31,51,80,.30)" stroke-width="1.4" stroke-dasharray="4 4"/>' +
      '<g transform="rotate(-24)"><path d="M-30 0 L30 0" stroke="var(--ink)" stroke-width="3"/>' +
      '<path d="M-30 0 L-30 -7 M30 0 L30 -7" stroke="var(--ink)" stroke-width="2.4"/></g>' +
      '<path d="M34 22 A38 38 0 0 0 -34 22" fill="none" stroke="var(--green)" stroke-width="2" stroke-dasharray="4 3"/>' +
      '<path d="M-28 16 L-34 24 L-26 27" fill="none" stroke="var(--green)" stroke-width="2"/>' +
      '<text x="0" y="54" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--green)" letter-spacing="1.6">ANGLE</text>' +
      '<text x="0" y="72" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">let go &rarr; it levels</text>' +
    '</g>' +
    '<g transform="translate(238,60)">' +
      '<path d="M-46 0 L46 0" stroke="rgba(31,51,80,.30)" stroke-width="1.4" stroke-dasharray="4 4"/>' +
      '<g transform="rotate(-58)"><path d="M-30 0 L30 0" stroke="var(--ink)" stroke-width="3"/>' +
      '<path d="M-30 0 L-30 -7 M30 0 L30 -7" stroke="var(--ink)" stroke-width="2.4"/></g>' +
      '<text x="0" y="54" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="var(--rust)" letter-spacing="1.6">ACRO</text>' +
      '<text x="0" y="72" text-anchor="middle" font-family="var(--font-hand)" font-size="14" fill="var(--ink-soft)">let go &rarr; it stays</text>' +
    '</g>' +
    '<text x="160" y="150" text-anchor="middle" font-family="var(--font-hand)" font-size="16" fill="var(--rust)">the stick asks for an angle, or for a speed.</text>' +
    '<text x="160" y="170" text-anchor="middle" font-family="var(--font-hand)" font-size="16" fill="var(--rust)">that\'s the whole difference.</text>' +
    '</svg>',

  /* ---- M7 trick figures. Side views, left to right, phases labeled ---- */

  /* flip: punch, snap while the throttle is low, catch */
  trickFlip: '<svg viewBox="0 0 320 200">' +
    '<path d="M14 158 L306 158" stroke="var(--ink)" stroke-width="2"/>' +
    '<g stroke="var(--line-hard)" stroke-width="1.1">' +
      '<path d="M24 158 l-6 9 M74 158 l-6 9 M124 158 l-6 9 M174 158 l-6 9 M224 158 l-6 9 M274 158 l-6 9"/>' +
    '</g>' +
    /* 1 punch: level quad, big up arrow */
    '<g transform="translate(62,96)">' +
      '<path d="M-14 0 L14 0 M-19 -6 L-9 -6 M9 -6 L19 -6 M-14 0 L-14 -5 M14 0 L14 -5" stroke="var(--ink)" stroke-width="2.2" fill="none"/>' +
      '<path d="M0 -14 L0 -44" stroke="var(--green)" stroke-width="2.6"/>' +
      '<path d="M-6 -36 L0 -46 L6 -36" fill="none" stroke="var(--green)" stroke-width="2.6"/>' +
      '<text x="0" y="26" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="var(--green)" letter-spacing="1.6">1 PUNCH</text>' +
    '</g>' +
    /* 2 snap: rotated quad, circular arrow, throttle low */
    '<g transform="translate(160,66)">' +
      '<g transform="rotate(-145)"><path d="M-14 0 L14 0 M-19 -6 L-9 -6 M9 -6 L19 -6" stroke="var(--ink)" stroke-width="2.2" fill="none"/></g>' +
      '<path d="M22 -12 A 26 26 0 1 1 -24 -8" fill="none" stroke="var(--rust)" stroke-width="2.2"/>' +
      '<path d="M-30 -14 L-24 -6 L-16 -12" fill="none" stroke="var(--rust)" stroke-width="2.2"/>' +
      '<text x="0" y="46" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="var(--rust)" letter-spacing="1.6">2 SNAP</text>' +
      '<text x="0" y="62" text-anchor="middle" font-family="var(--font-hand)" font-size="13" fill="var(--rust)">throttle LOW here</text>' +
    '</g>' +
    /* 3 catch: level again, small up arrow */
    '<g transform="translate(258,96)">' +
      '<path d="M-14 0 L14 0 M-19 -6 L-9 -6 M9 -6 L19 -6 M-14 0 L-14 -5 M14 0 L14 -5" stroke="var(--ink)" stroke-width="2.2" fill="none"/>' +
      '<path d="M0 -14 L0 -32" stroke="var(--green)" stroke-width="2.4"/>' +
      '<path d="M-5 -26 L0 -34 L5 -26" fill="none" stroke="var(--green)" stroke-width="2.4"/>' +
      '<text x="0" y="26" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="var(--green)" letter-spacing="1.6">3 CATCH</text>' +
    '</g>' +
    '<text x="160" y="188" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">three beats. the middle one has no thrust in it.</text>' +
    '</svg>',

  /* power loop: the four phases round an object */
  trickPowerLoop: '<svg viewBox="0 0 320 210">' +
    '<path d="M14 172 L306 172" stroke="var(--ink)" stroke-width="2"/>' +
    '<g stroke="var(--line-hard)" stroke-width="1.1">' +
      '<path d="M24 172 l-6 9 M74 172 l-6 9 M124 172 l-6 9 M174 172 l-6 9 M224 172 l-6 9 M274 172 l-6 9"/>' +
    '</g>' +
    /* the object being looped */
    '<g stroke="var(--ink)" stroke-width="2" fill="none">' +
      '<path d="M160 172 L160 132"/>' +
      '<path d="M160 132 L146 148 M160 132 L174 148 M160 142 L150 154 M160 142 L170 154" opacity=".7"/>' +
    '</g>' +
    /* the loop, dashed */
    '<circle cx="160" cy="96" r="58" fill="none" stroke="var(--rust)" stroke-width="2" stroke-dasharray="7 5"/>' +
    /* entry arrow */
    '<path d="M34 154 L96 150" stroke="var(--sky)" stroke-width="2.2"/>' +
    '<path d="M88 145 L97 150 L88 155" fill="none" stroke="var(--sky)" stroke-width="2.2"/>' +
    /* phase labels round the circle */
    '<g font-family="var(--font-mono)" font-size="10" letter-spacing="1.4">' +
      '<text x="52" y="140" fill="var(--sky)">1 APPROACH</text>' +
      '<text x="232" y="120" fill="var(--green)">2 PUNCH</text>' +
      '<text x="128" y="26" fill="var(--amber)">3 FLOAT</text>' +
      '<text x="34" y="92" fill="var(--rust)">4 CATCH</text>' +
    '</g>' +
    '<text x="238" y="136" font-family="var(--font-hand)" font-size="13" fill="var(--green)">full throttle, pull back</text>' +
    '<text x="128" y="42" font-family="var(--font-hand)" font-size="13" fill="var(--amber)">throttle OFF, upside down</text>' +
    '<text x="160" y="200" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">punch before the tree, not at it</text>' +
    '</svg>',

  /* split-s: half-roll to inverted, pull through, leave the other way and lower */
  trickSplitS: '<svg viewBox="0 0 320 210">' +
    '<path d="M14 178 L306 178" stroke="var(--ink)" stroke-width="2"/>' +
    /* entry, high, left to right */
    '<path d="M28 52 L168 52" stroke="var(--sky)" stroke-width="2.4"/>' +
    '<path d="M160 47 L169 52 L160 57" fill="none" stroke="var(--sky)" stroke-width="2.4"/>' +
    '<text x="40" y="42" font-family="var(--font-mono)" font-size="10" fill="var(--sky)" letter-spacing="1.4">1 LEVEL, HIGH</text>' +
    /* the half-roll marker */
    '<g transform="translate(196,52)">' +
      '<path d="M-13 -11 A 17 17 0 1 1 -13 11" fill="none" stroke="var(--rust)" stroke-width="2"/>' +
      '<path d="M-19 5 L-12 12 L-6 5" fill="none" stroke="var(--rust)" stroke-width="2"/>' +
      '<text x="4" y="-20" font-family="var(--font-mono)" font-size="10" fill="var(--rust)" letter-spacing="1.4">2 HALF-ROLL</text>' +
      '<text x="6" y="-6" font-family="var(--font-hand)" font-size="13" fill="var(--rust)">now inverted</text>' +
    '</g>' +
    /* the pull-through: half circle down */
    '<path d="M196 66 A 46 46 0 0 1 196 148" fill="none" stroke="var(--amber)" stroke-width="2.4" stroke-dasharray="7 5"/>' +
    '<text x="252" y="110" font-family="var(--font-mono)" font-size="10" fill="var(--amber)" letter-spacing="1.4">3 PULL</text>' +
    '<text x="252" y="126" font-family="var(--font-hand)" font-size="13" fill="var(--amber)">through the bottom</text>' +
    /* exit, low, right to left */
    '<path d="M188 148 L60 148" stroke="var(--green)" stroke-width="2.4"/>' +
    '<path d="M68 143 L59 148 L68 153" fill="none" stroke="var(--green)" stroke-width="2.4"/>' +
    '<text x="64" y="140" font-family="var(--font-mono)" font-size="10" fill="var(--green)" letter-spacing="1.4">4 OUT - OTHER WAY, LOWER</text>' +
    /* the height it costs */
    '<g stroke="var(--ink-soft)" stroke-width="1.4" fill="none">' +
      '<path d="M30 60 L30 140" stroke-dasharray="3 3"/><path d="M26 66 L30 58 L34 66 M26 134 L30 142 L34 134"/>' +
    '</g>' +
    '<text x="160" y="200" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">a U-turn that spends height. enter with height to spend.</text>' +
    '</svg>',

  /* matty flip: backwards over the object, nose on it the whole way */
  trickMatty: '<svg viewBox="0 0 320 210">' +
    '<path d="M14 172 L306 172" stroke="var(--ink)" stroke-width="2"/>' +
    /* the object */
    '<g stroke="var(--ink)" stroke-width="2" fill="none">' +
      '<path d="M160 172 L160 122"/>' +
      '<path d="M160 122 L144 140 M160 122 L176 140 M160 134 L148 148 M160 134 L172 148" opacity=".7"/>' +
    '</g>' +
    /* the backwards arc over it */
    '<path d="M62 150 Q70 60 160 52 Q250 60 258 150" fill="none" stroke="var(--rust)" stroke-width="2.2" stroke-dasharray="7 5"/>' +
    '<path d="M252 140 L258 151 L264 140" fill="none" stroke="var(--rust)" stroke-width="2.2"/>' +
    /* nose ticks along the arc, all pointing at the treetop */
    '<g stroke="var(--green)" stroke-width="2" fill="none">' +
      '<path d="M76 108 L106 116"/><path d="M132 62 L150 84"/>' +
      '<path d="M188 62 L172 84"/><path d="M244 108 L214 116"/>' +
    '</g>' +
    '<g fill="var(--green)">' +
      '<circle cx="106" cy="116" r="3"/><circle cx="150" cy="84" r="3"/>' +
      '<circle cx="172" cy="84" r="3"/><circle cx="214" cy="116" r="3"/>' +
    '</g>' +
    '<text x="160" y="30" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="var(--rust)" letter-spacing="1.6">OVER THE TOP - BACKWARDS</text>' +
    '<text x="66" y="90" font-family="var(--font-hand)" font-size="13" fill="var(--green)">nose stays</text>' +
    '<text x="66" y="105" font-family="var(--font-hand)" font-size="13" fill="var(--green)">on the tree</text>' +
    '<text x="160" y="200" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--ink-soft)">a power loop flown in reverse, eyes on the prize</text>' +
    '</svg>',

  /* crawl, walk, run: where a trick gets learned */
  trickLadder: '<svg viewBox="0 0 320 200">' +
    '<g stroke="var(--ink)" stroke-width="2.2" fill="var(--paper-2)">' +
      '<rect x="20"  y="140" width="84" height="26"/>' +
      '<rect x="118" y="102" width="84" height="64"/>' +
      '<rect x="216" y="64"  width="84" height="102"/>' +
    '</g>' +
    '<g font-family="var(--font-mono)" font-size="10.5" letter-spacing="1.4" text-anchor="middle">' +
      '<text x="62"  y="157" fill="var(--ink)">1 THE SIM</text>' +
      '<text x="160" y="119" fill="var(--ink)">2 OPEN GRASS</text>' +
      '<text x="258" y="81"  fill="var(--ink)">3 THE SPOT</text>' +
    '</g>' +
    '<g font-family="var(--font-hand)" font-size="13" fill="var(--ink-soft)" text-anchor="middle">' +
      '<text x="62"  y="176" font-size="12">crash for free</text>' +
      '<text x="160" y="136" font-size="12"><tspan x="160">three</tspan><tspan x="160" dy="13">mistakes high</tspan></text>' +
      '<text x="258" y="98" font-size="12"><tspan x="258">only once</tspan><tspan x="258" dy="13">it\'s boring</tspan></text>' +
    '</g>' +
    '<g stroke="var(--green)" stroke-width="2" fill="none">' +
      '<path d="M104 132 L118 122"/><path d="M108 122 L119 121 L114 132" opacity="0"/>' +
      '<path d="M202 94 L216 84"/>' +
    '</g>' +
    '<text x="160" y="30" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" fill="var(--ink)" letter-spacing="2.2">TEN CLEAN IN A ROW, THEN MOVE UP</text>' +
    '<text x="160" y="196" text-anchor="middle" font-family="var(--font-hand)" font-size="15" fill="var(--rust)">the sim is where you learn it</text>' +
    '</svg>'
};

/* ---------------------------------------------------------------------------
   MODULES
   --------------------------------------------------------------------------- */
var GS_MODULES = [
  /* One module per badge with a quiz. code is the lesson-id stem; badge is the
     catalogue id in config.json / badges.js. Path order since 2026-11-25:
     Flight Clearance, then the Tier 1, 2 and 3 paths.
     signoff:true  = a witnessed badge: the quiz is half of it, a mentor signs
                     the rest off (or reviews a recording); never "badge earned".
     after         = what to do once that quiz is passed (default: ask a mentor).
     tier          = display only ('cl' = Flight Clearance).
     2026-11-25: FLY (the flight drills) became the Sim Flight module with its
     quiz gs-fly-quiz, and ten modules were added for the video quizzes (BFI,
     LOS, MET, FDX, FRS, PAV, CIN, IND, RAC, EVP). Their pools came from
     brophy-fpv-videos/videos/<badge>/quiz.json. */
  { code:'SAF', badge:'safe-flight',           tier:'cl', name:'Safe Flight',           mins:10,
    blurb:'Who flies, who watches, the two calls, the seven rules, and the go / no-go call. Pass the quiz and you have the badge.' },
  { code:'SPT', badge:'spotter',               tier:'cl', name:'Spotter',               mins:5,
    blurb:'The spotter\'s job, the check before the battery goes in, and what to call. Pass the quiz and you have the badge.' },
  { code:'FLY', badge:'proficient-flight', tier:0, name:'Sim Flight', mins:22, signoff:true,
    blurb:'Sticks, angle against acro, throttle and nose-in, then the three moves the recording needs: an orbit, a Split-S and three gaps. The stick, hover and orientation drills and the trick lessons are under Resources. Line of Sight and Freestyle Flight use them too.',
    after:'Quiz passed. Now record your minute in Liftoff or Liftoff: Micro Drones on a sim, and a mentor passes the clip in the console.' },
  { code:'BAT', badge:'battery-care',          tier:0, name:'Battery Care',          mins:12,
    blurb:'The part that hurts people: voltages, the math, charging and storage, and what to do when a pack goes bad.' },
  { code:'BFI', badge:'betaflight-intro', tier:0, name:'Betaflight Intro', mins:10,
    blurb:'What Betaflight does, props off and connecting, calibrating the accelerometer, binding, the Receiver, Modes and Motors tabs, and why a drone won\'t arm. Pass the quiz and you have the badge.' },
  { code:'LOS', badge:'line-of-sight', tier:0, name:'Line of Sight', mins:8, signoff:true,
    blurb:'No goggles: a whoop in angle mode, flown by eye. The four checkride boxes, nose-in, the hover, and what to do when you lose orientation. Pass the quiz, then a mentor watches you fly.' },
  { code:'MET', badge:'tiny-whoop', tier:0, name:'Meteor 75 Pro Certification', mins:8, signoff:true,
    blurb:'The Tier 1 checkpoint: what comes before it, the four things a mentor watches, the calls, the pre-flight and the pack afterwards. Pass the quiz, then fly it for a mentor.' },
  { code:'ELC', badge:'electrical-components', tier:1, name:'Electrical Components', mins:12,
    blurb:'Six parts, how thrust and yaw happen, and how to pick a motor, ESC, prop and pack that agree with each other.' },
  { code:'RAD', badge:'radio-protocol',        tier:1, name:'Radio Protocol',        mins:16,
    blurb:'Radio is light you can\'t see; why analog turns to snow and digital falls off a cliff, Raceband, antennas, the control link, failsafe, a gym full of phones, and setting up a digital video system to record.' },
  { code:'FDX', badge:'field-repair', tier:1, name:'Field Diagnostics', mins:10,
    blurb:'Simple things first, one change at a time: no video, no link, failsafe, won\'t arm, a dead motor, a flip on takeoff, and how to explain the fault. Pass the quiz and you have the badge.' },
  { code:'FRS', badge:'freestyle-flight', tier:1, name:'Freestyle Flight', mins:8, signoff:true,
    blurb:'Punch, snap, catch: smooth lines, tiny gaps, the power loop, the Matty flip, the trippy spin and the wildcard. Pass the quiz, then fly the checkride in the sim for a mentor.' },
  { code:'PAV', badge:'pavo-flight', tier:1, name:'Pavo 20 Pro Flight', mins:8, signoff:true,
    blurb:'The Tier 2 checkpoint on a drone five times the Meteor\'s weight: the goggles, the checks before it arms, and the five things a mentor watches. Pass the quiz, then fly it for a mentor.' },
  { code:'EVT', badge:'event-ops',             tier:2, name:'Event Ops',             mins:24, signoff:true,
    blurb:'What the mentor checks before an outdoor flight - where Sky Harbor\'s Class B starts (Brophy is just outside it), B4UFLY, LAANC and TRUST - then the flight zone, the brief, the calls and the handover, then what to do when it goes wrong. Pass the quiz, then show a mentor at a real setup.' },
  { code:'CIN', badge:'cinematography', tier:2, name:'Cinematography', mins:8, signoff:true,
    blurb:'The shot list, the zone, smooth over fast, the follow, the orbit and the reveal, recording for the editor, and sending the clip as a Drive link. Pass the quiz, then shoot one at a real event.',
    after:'Quiz passed. Now shoot a clip at a real event and send its Drive link from the Pilot Path. A mentor watches it and signs it off.' },
  { code:'IND', badge:'indoor-proximity', tier:2, name:'Indoor Proximity', mins:6, signoff:true,
    blurb:'The hallway course with zero wall contact: a tight setup, smooth hands, the indoor rules and what happens after a touch. Pass the quiz, then fly it for a mentor.' },
  { code:'RAC', badge:'racing', tier:2, name:'Racing', mins:6, signoff:true,
    blurb:'Three clean laps under the posted time: race lines, wide-apex-wide, channels on the ground, the pits and race day. Pass the quiz, then race it for a mentor.' },
  { code:'FAA', badge:'faa-event-exam',        tier:2, name:'FAA Event Exam',        mins:25,
    blurb:'The in-depth FAA test before Event Pilot, deeper than TRUST: Part 107 and the remote pilot in command, line of sight in goggles, the limits, airspace, registration and Remote ID, people, the preflight, fitness, reporting, then how races and games are run. Events and races don\'t need a Part 107 certificate. Twenty-five questions; pass and you have the badge.' },
  { code:'EVP', badge:'event-pilot', tier:2, name:'Event Pilot', mins:6, signoff:true,
    blurb:'The top checkpoint: the five badges first, the Cinebot, the box, your spotter and the calls. Pass the quiz, then fly a real event with a mentor on site.',
    after:'Quiz passed. The badge itself is a real event: fly it with a spotter, and the mentor on site signs it off.' }
];

/* ---------------------------------------------------------------------------
   THE TWENTY-TWO LESSONS
   kind: 'read' | 'drill' | 'quiz'   (a read lesson may also carry a check)
   --------------------------------------------------------------------------- */
var GS_COURSE = [

/* ============================ M1 - GROUND RULES ========================== */
{
  id:'gs-saf-01', mod:'SAF', ord:10, title:"Who's flying, who's watching", mins:2, kind:'read',
  cards:[
    { h:'Two jobs, every flight', tab:'Two jobs',
      p:['Flight School is mostly about the pilot\'s job, but honestly, in the club you\'ll spot way more often than you fly. A good spotter is the reason nothing goes wrong, so learn both.'],
      facts:[
        { n:'PILOT',   l:'flies, and that\'s it' },
        { n:'SPOTTER', l:'eyes on the aircraft', c:'sky' }
      ],
      art:'threeJobs', cap:'one flies, one watches' },
    { h:'Say it out loud', tab:'The two calls',
      p:['Two calls, every flight. They\'re for your spotter (you always need one to fly) and for everyone else standing around. And nobody walks out to the drone until it\'s on the ground with the props <b>stopped</b>.'],
      steps:[
        { t:'Takeoff',  d:'as you leave the ground' },
        { t:'Landing',  d:'before you descend' }
      ],
      art:'callouts', cap:'two words, out loud',
      note:'Not sure if someone is flying? Just ask, out loud.' },
    { h:'Off or unplugged to move it', tab:'Moving it',
      p:['A powered-up quad in your hand is one switch away from spinning. So whenever you\'re carrying a drone (bench to pad, pad to case, across the room) it\'s <b>off or unplugged</b>.'],
      cols:{ tone:'dd', ha:'Always', hb:'Not an excuse',
        a:['Powered off, or the battery out','Packs in their box or bag','Props clear of fingers and straps'],
        b:['"I\'ll be quick"','"It isn\'t armed"','"It\'s only across the room"'] },
      note:'Off or unplugged, then walk.' },
    { h:'Where the people are',
      p:['If somebody walks into the flying area, you <b>land</b>. Don\'t fly around them and don\'t hover and wait to see what they do, just put it down.'],
      cols:{ tone:'dd', ha:'Always', hb:'Don\'t',
        a:['Where your spotter can see it','Within a one-minute walk','Land the moment someone wanders in'],
        b:['Fly over people','Fly over a road','Fly over 400 ft'] },
      exceptions:['The people know the drone is up and have agreed to it','A mentor has given you special permission'],
      art:'ceiling', cap:'400 ft, in sight, and out of everybody\'s way' },
    { h:'The battery lives on the ground', tab:'Battery on the ground',
      p:['Packs travel in a LiPo bag, charge on a hard surface with nothing stacked on top, and don\'t get left charging with nobody in the room.'],
      tip:'A pack that\'s been in a hard crash gets <b>watched for half an hour</b> before it goes near a charger. Damaged cells can catch fire minutes after the hit, usually right after someone has put it in a bag and walked off.',
      art:'lipoSafety', cap:'the bag is there for a reason' }
  ]
},
{
  id:'gs-asp-01', mod:'EVT', ord:3, title:'Class B, 400 ft and Sky Harbor', mins:2, kind:'read',
  cards:[
    { h:'Two ways to be legal',
      p:['Money isn\'t what decides which one you\'re, <b>purpose</b> is. A video for the club or a shot for a class project counts as Part 107, paid or not.'],
      cols:{ tone:'vs', ha:'Recreational', hb:'Part 107',
        a:['Purely for your own enjoyment','Pass the free TRUST test once','Keep proof of it on you'],
        b:['Any flight with a purpose for somebody else','A real certificate, a real exam','Even if nobody is paying'] } },
    { h:'TRUST takes twenty minutes', tab:'TRUST',
      p:['Do it before your first flight, save the PDF, and keep a copy on your phone. If someone official asks for it and you don\'t have it, that\'s pretty much the whole conversation.'],
      facts:[
        { n:'FREE', l:'online, ~20 min', c:'green' },
        { n:'0',    l:'ways to fail it (it just re-teaches you)' },
        { n:'∞', l:'never expires', c:'sky' }
      ] },
    { h:'Register the aircraft',
      p:['A 5-inch freestyle quad is well over the line and a tiny whoop is well under it.'],
      facts:[
        { n:'250 g', l:'registration threshold', c:'rust' },
        { n:'FAA',   l:'is who you register with' },
        { n:'OUTSIDE', l:'number readable without tools' }
      ],
      tip:'Not sure which side of 250 g you\'re on? Weigh it <b>with the battery in</b>. The threshold is takeoff weight, not the bare frame.' },
    { h:'The hard numbers',
      p:['In goggles you can\'t see the drone yourself, so a <b>spotter is required</b> by the FAA, not just a nice extra. That\'s the rule that makes goggle flying legal at all.'],
      facts:[
        { n:'400 ft', l:'the ceiling', c:'rust' },
        { n:'VLOS',   l:'your own eyes on it' },
        { n:'GIVE WAY', l:'to every crewed aircraft', c:'amber' }
      ],
      art:'ceiling', cap:'the shelf you fly under' },
    { h:'Look the field up every time', tab:'Look it up',
      p:['Airspace isn\'t something you memorize, it\'s something you <b>check</b>. At club flights a <b>mentor</b> does the check, but you should know what they\'re looking at. Near a big airport the ceiling can be zero feet, and zero means no, not "be careful".'],
      steps:[
        { t:'Open',  d:'B4UFLY or a LAANC app' },
        { t:'Pin',   d:'exactly where you\'re standing' },
        { t:'Read',  d:'what it says today, not last week' },
        { t:'Authorize', d:'in controlled airspace, before takeoff' }
      ],
      note:'Don\'t assume the field is clear because it was clear last week. Temporary restrictions pop up for stadium events, VIP visits and fires.' }
  ],
  check:[
    { q:'You\'re filming a promo video for the club. Nobody is paying you. Recreational, or Part 107?',
      opts:['Recreational - no money changed hands','Part 107 - the flight has a purpose for someone else','Neither, club flying is exempt','Recreational, as long as you\'re under 400 ft'],
      a:1, why:'Recreational means flying purely for your own enjoyment. The moment the flight exists to produce something for somebody else it\'s Part 107, whether or not anyone gets paid.' },
    { q:'You\'re at the field in goggles with a friend standing next to you. Who has to be watching the aircraft?',
      opts:['Nobody, the goggles are your view','You, by lifting the goggles now and then','Your friend, and it\'s a requirement','Whoever is closest to it'],
      a:2, why:'Goggles mean you can\'t maintain visual line of sight yourself, so a visual observer is required - not optional. That\'s what makes flying in goggles legal.' },
    { q:'B4UFLY shows your field inside controlled airspace with a ceiling of 0 ft. What can you do today?',
      opts:['Fly below 100 ft to be safe','Fly, but stay in sight of the car','Not fly there - there\'s no altitude available','Fly and file the paperwork afterwards'],
      a:2, why:'A 0 ft grid means no authorization is available for that square, and there\'s no low-and-careful version of it. Different field, or a different day.' }
  ]
},
{
  /* 2026-12-01 (Micah): the sorting is "just a part of the quiz" now (Go / No-Go questions in
     the SAF pool). retired: no longer listed in the course or the badge's resources; the id,
     the drill and anyone's record of it stay. */
  id:'gs-saf-03', mod:'SAF', ord:30, title:'Go / No-Go', mins:2, kind:'drill', drill:'goNoGo', retired:true,
  cards:[
    { h:'Two answers: fly, or not yet', tab:'Two piles',
      p:['NOT YET is the pile people get wrong, because it isn\'t only about broken parts. Swapping a nicked prop is "not yet". So is waiting for somebody to walk off the field, or for a gust to die down. None of these end your session, they just stop you launching this second.'],
      facts:[
        { n:'FLY',     l:'nothing to change - go' },
        { n:'NOT YET', l:'one thing changes first' }
      ],
      tip:'The real mistake isn\'t putting something in the wrong pile. It\'s <b>not sorting at all</b> and flying anyway because the pack is charged and everyone is waiting.',
      art:'goNoGo', cap:'two piles, and everything goes in one' }
  ]
},
{
  id:'gs-elc-01', mod:'ELC', ord:10, title:'The six parts', mins:2, kind:'read',
  cards:[
    { h:'Six parts, that\'s the whole aircraft', tab:'Six parts',
      p:['A racing quad has fewer parts than a bike. Learn what each one does and what it looks like when it fails and you can figure out most problems on the bench without even opening a laptop.'],
      facts:[
        { n:'FRAME',   l:'holds it, takes the crash' },
        { n:'MOTORS',  l:'four, brushless' },
        { n:'ESC',     l:'power to each motor' },
        { n:'FC',      l:'the brain', c:'sky' },
        { n:'RX',      l:'hears your radio' },
        { n:'BATTERY', l:'the dangerous one', c:'rust' }
      ],
      art:'sixParts', cap:'and the arms are meant to break first' },
    { h:'Frame and motors',
      p:['The <b>frame</b> is carbon plates that hold everything and absorb the crash. Arms snap on purpose - they\'re cheap, and they break instead of the expensive parts.',
         'Four <b>brushless motors</b>, numbered 1 to 4 by the flight controller.'],
      tip:'A motor that\'s too hot to hold right after landing has a bent shaft, a dry bearing, or a hair or bit of grass wound around it. <b>Warm is normal, too-hot-to-hold isn\'t</b>, and it only gets worse.' },
    { h:'ESCs and the flight controller', tab:'ESCs and FC',
      p:['An <b>ESC</b> per motor, or one 4-in-1 board. It turns "spin this fast" into three-phase power. When one fails it smells like burnt plastic and usually takes the motor with it.',
         'The <b>flight controller</b> is the brain: a gyro, an accelerometer, and Betaflight. It reads your sticks, reads how the aircraft is actually moving, and corrects all four motors <b>hundreds of times a second</b> to close the gap.'] },
    { h:'Receiver and battery',
      p:['The <b>receiver</b> listens for your transmitter. When it stops hearing anything, <b>failsafe</b> runs: whatever that drone is set up to do when it loses you. Most small quads are set to cut the motors and come down, because a quad that keeps flying with nobody controlling it\'s a lot worse.',
         'The <b>battery</b> is a LiPo pack. It\'s the part you replace most often and the only part that can burn your house down, so it gets its own lessons.'],
      note:'Six parts, one laptop and a set of hex drivers. That\'s honestly the entire toolkit.' }
  ]
},
{
  id:'gs-elc-02', mod:'ELC', ord:20, title:'Motors, props and thrust', mins:2, kind:'drill', drill:'motors',
  cards:[
    { h:'Diagonals spin together',
      p:['Look down at the aircraft. The two motors on <b>one diagonal</b> spin one way; the two on the other diagonal spin the opposite way.',
         'That isn\'t a detail, it\'s the reason the quad doesn\'t spin on its own. Each spinning prop tries to twist the frame the other way, and pairing them off cancels it out.'],
      art:'quadTop', cap:'motor numbers, and which way each one turns' },
    { h:'How it moves', tab:'How it moves',
      p:['<b>Climb:</b> all four faster. <b>Roll right:</b> the two on the left speed up, and it leans right. <b>Pitch forward:</b> the two at the back speed up, and it tips forward.',
         '<b>Yaw</b> is the odd one. Speed up one diagonal pair and you unbalance that cancelled-out twist - the airframe rotates the <em>opposite</em> way to those two props. That\'s why yaw feels lazier than roll: it\'s fighting drag, not making thrust.'],
      art:'mixTable', cap:'four movements, four recipes',
      note:'If your quad flips the instant it takes off, two motors are in the wrong order. Props off, then check the motor test tab in Betaflight.' }
  ]
},
{
  id:'gs-bat-01', mod:'BAT', ord:10, title:'LiPo basics', mins:2, kind:'read', extra:'voltage',
  cards:[
    { h:'S is how many cells',
      p:['Four numbers, <b>per cell</b>, are basically all of battery safety. The S number is how many cells are in series (a 4S pack is four of them), so <b>always divide by S</b> before you judge a pack.'],
      facts:[
        { n:'4.20 V', l:'full', c:'sky' },
        { n:'3.70 V', l:'nominal' },
        { n:'3.50 V', l:'land now', c:'amber' },
        { n:'3.00 V', l:'ruined below', c:'rust' }
      ],
      art:'lipo', cap:'divide by S, then read the cell' },
    { h:'Sag isn\'t damage',
      p:['Punch the throttle and the voltage drops - sometimes a whole volt per cell. Let off and it climbs back. That\'s <b>sag</b>, and it\'s normal.'],
      tip:'Judge a pack on its <b>resting</b> voltage, thirty seconds after you land. The number you see mid-punch tells you about the pack\'s C rating, not its charge.',
      note:'There\'s a slider at the end of this lesson. Punch the throttle on it and watch what happens.' },
    { h:'mAh and C',
      p:['Ask for more current than the C rating allows and the pack sags badly, gets hot, and puffs. Buying a pack with too low a C rating is the most common way people kill packs that were otherwise fine.'],
      facts:[
        { n:'mAh', l:'size of the tank' },
        { n:'C',   l:'how fast you may empty it' },
        { n:'150 A', l:'1500 mAh × 100C', c:'green' }
      ] },
    { h:'Storage charge',
      p:['A pack left <b>full</b> degrades quickly. A pack left <b>empty</b> can die outright. Not flying it for more than a couple of days? Put it at storage. Every decent charger has a storage mode and it\'s one button.'],
      facts:[
        { n:'3.80 V', l:'per cell = storage', c:'green' },
        { n:'15.2 V', l:'on a 4S' },
        { n:'22.8 V', l:'on a 6S' }
      ] },
    { h:'When it goes wrong', tab:'When it goes wrong',
      p:['A LiPo fire makes its own oxygen, so water won\'t put it out. Get people away from the smoke (it\'s genuinely toxic), keep it from spreading, and let it finish. <b>Fight the spread, not the pack.</b>'],
      cols:{ tone:'dd', ha:'Always', hb:'Never',
        a:['Retire puffed or punctured packs; watch hard-crashed ones','Charge in a bag or a metal tin','Hard surface, someone watching'],
        b:['"One more flight" on a puffed pack','Charge unattended','Carpet, beds, anything soft'] },
      art:'lipoSafety', cap:'and a puffed pack never flies again' }
  ],
  check:[
    { q:'A 4S pack reads 14.0 V resting, a minute after you land. Fly it again?',
      opts:['Yes, 14 V is above nominal','No - that\'s 3.50 V a cell, which is land-now','Only a short flight','Yes, if it\'s not warm'],
      a:1, why:'14.0 divided by 4 is 3.50 V per cell. That\'s the land-now number, and it\'s already there at rest. Another flight takes cells below 3.0 and the pack loses capacity permanently.' },
    { q:'What is the storage voltage for a 6S pack?',
      opts:['25.2 V','22.8 V','21.0 V','19.8 V'],
      a:1, why:'3.80 V per cell times six is 22.8 V. 25.2 is fully charged, and leaving a pack there for weeks is what puffs it.' },
    { q:'Mid-punch your pack reads 13.6 V. Thirty seconds after landing it reads 15.1 V. Is there a problem?',
      opts:['Yes, the pack is failing','Yes, the ESCs are drawing too much','No - that\'s normal sag, and 15.1 resting is healthy','No, but the pack needs replacing soon'],
      a:2, why:'Voltage under heavy load always dips and then recovers. 15.1 V resting on a 4S is 3.78 a cell, which is a healthy pack. Judge on resting voltage.' }
  ]
},
{
  id:'gs-bat-02', mod:'BAT', ord:20, title:'Battery math', mins:2, kind:'drill', drill:'batteryMath',
  cards:[
    { h:'The math you\'ll do forever', tab:'The math', art:'batteryMath', cap:'work it out, don\'t memorize it',
      p:['<b>How long will this fly?</b> Usable capacity is about 80% of the pack - you land with a reserve, you don\'t run it flat. Divide that by the average current and turn hours into minutes.',
         '<b>How much can it give?</b> mAh divided by 1000, times C, is the maximum amps.',
         'The numbers change every attempt, so there\'s nothing to memorize. Just work them out.'] }
  ]
},
{
  id:'gs-rad-01', mod:'RAD', ord:10, title:'Analog against digital', mins:2, kind:'read', extra:'signal',
  cards:[
    { h:'Radio is light you can\'t see', tab:'It\'s light',
      p:['Your control link, your video and the light from the sun are the same thing: <b>electromagnetic waves</b>, all moving at the speed of light. The only difference is the <b>frequency</b> - how many waves pass each second - and the wavelength that comes with it.',
         'Higher frequency means a shorter wave. Shorter waves carry more data but are stopped more easily by walls, leaves and people - which is why 5.8 GHz video breaks up behind a tree that 900 MHz control goes straight through.'],
      facts:[
        { n:'900 MHz', l:'33 cm wave - long-range control', c:'sky' },
        { n:'2.4 GHz', l:'12.5 cm - ELRS control, Wi-Fi' },
        { n:'5.8 GHz', l:'5 cm - the video link', c:'amber' },
        { n:'~500 THz', l:'visible light - the same wave, far faster', c:'rust' }
      ],
      tip:'Wavelength = speed of light / frequency. Antennas are cut to a fraction of the wavelength, which is why a 5.8 GHz antenna is tiny and a 900 MHz one isn\'t.' },
    { h:'One way, and nothing comes back', tab:'One way only',
      p:['A tiny transmitter on the aircraft throws a picture at your goggles on <b>5.8 GHz</b>. There\'s no handshake, no retry, no acknowledgement. Whatever arrives is what you fly on.',
         'Two families do this very differently, and the difference decides how you fly.'],
      art:'videoChain', cap:'no handshake. whatever arrives, you fly on.' },
    { h:'Analog fails slowly',
      p:['Analog has been the FPV standard for twenty years. The picture degrades in a straight line: clean, then grain, then heavy static, then snow with the shape of the world still faintly in it.'],
      tip:'That gradient is the point. <b>Static is a distance gauge.</b> When it starts you\'re at the edge - and you can still fly home on a picture that\'s 70% noise.' },
    { h:'Digital fails all at once', tab:'Digital: a cliff',
      p:['DJI, HDZero and Walksnail send compressed video. Sharp picture, real color, readable OSD - then a frozen frame breaking into blocks, then black.',
         '<b>There\'s no warning gradient</b>, so you fly a route you already know and watch the link-quality number instead of waiting for the picture to warn you.'],
      art:'failCurves', cap:'one slopes away. one drops off a cliff.' },
    { h:'Which to learn on',
      p:['Learn on analog. Not because it\'s better, but because it teaches you what a failing link <b>feels</b> like while you can still do something about it.'],
      cols:{ tone:'vs', ha:'Analog', hb:'Digital',
        a:['Cheap - any goggles, any aircraft','The lowest latency there is','Warns you before it fails'],
        b:['A far better picture','Locked to one brand at both ends','Perfect, perfect, gone'] },
      note:'Drag the slider on the next card and watch both fail. That contrast is the lesson.' }
  ]
},
{
  id:'gs-rad-02', mod:'RAD', ord:20, title:'Bands, channels and racing', mins:2, kind:'drill', drill:'channels',
  cards:[
    { h:'Five bands, eight channels each', tab:'Bands and channels',
      p:['Your transmitter and your goggles must be on the same channel or you see nothing at all. Forty combinations sounds like plenty. It isn\'t, because they aren\'t all far enough apart to use at the same time.'],
      facts:[
        { n:'A B E F R', l:'the five bands' },
        { n:'8',  l:'channels in each' },
        { n:'40', l:'combos - fewer than it sounds', c:'amber' }
      ] },
    { h:'Two on one channel and nobody flies', tab:'Two on one',
      p:['Two video transmitters on the same frequency don\'t take turns. Both pictures tear each other to pieces, and anyone in goggles is now flying blind.'],
      tip:'Channels get assigned <b>on the ground, out loud, before anyone arms</b>. It isn\'t politeness, somebody is about to be flying blind if you get it wrong.' },
    { h:'Raceband', tab:'Raceband',
      p:['Band <b>R</b> exists because the other bands pack their channels too close together to run several pilots at once. R spaces its channels further apart.',
         'More than two of you flying? Use R, spread out across it, and leave a gap between pilots. This drill is exactly that skill.'],
      art:'raceband', cap:'spread out, and nobody bleeds' },
    { h:'Power, and the one rule', tab:'The one rule', art:'vtxAntenna', cap:'the most common way to kill a VTX',
      p:['25 mW is the default and it\'s plenty for a field. More power buys range and costs everybody else interference.',
         '<b>Never power a video transmitter with no antenna fitted.</b> The output has nowhere to go, it reflects back into the amplifier, and you cook the transmitter in seconds. This is the single most common way people destroy a VTX.'],
      note:'Antenna first, battery second.' }
  ]
},
{
  id:'gs-rad-03', mod:'RAD', ord:30, title:'Antennas and diversity', mins:2, kind:'read', extra:'patch',
  cards:[
    { h:'Circular, and it has a handedness', tab:'Handedness', art:'polarity', cap:'match both ends or lose most of it',
      p:['FPV antennas are <b>circularly polarized</b> - the signal corkscrews rather than waving flat. That\'s what makes them shrug off reflections off the ground and buildings.',
         'A corkscrew turns one of two ways: right-hand (<b>RHCP</b>) or left-hand (<b>LHCP</b>). Both ends must match. Mix them and you throw away most of your signal before you leave the ground.'] },
    { h:'Omni and patch',
      p:['Good goggles run both at once. That\'s <b>diversity</b>: two receivers, two different antennas, and the goggles silently play whichever picture is better, frame by frame.'],
      facts:[
        { n:'OMNI',  l:'all round, not far', c:'sky' },
        { n:'PATCH', l:'far, only in its cone', c:'rust' },
        { n:'BOTH',  l:'diversity picks the winner', c:'green' }
      ],
      art:'antennas', cap:'both at once, and it picks the winner' },
    { h:'Aim the patch at the flying, not at yourself', tab:'Aim the patch',
      p:['A patch pointed straight ahead while you fly a course off to your left is doing nothing for you. Point it where the aircraft is <b>going to be</b>.'],
      note:'There\'s a live one at the end of this lesson: the aircraft flies a lap, you rotate the patch, and the link quality follows.' },
    { h:'What actually kills a link', tab:'What kills a link', art:'linkBlockers', cap:'fence, trees, and you',
      p:['The aircraft low and far away is far worse than high and far away, because the ground itself is in the path.'],
      cols:{ tone:'dd', ha:'The fixes', hb:'The walls at 5.8 GHz',
        a:['Turn your body out of the path','Go up - height is free range','Keep the flying inside the patch\'s cone'],
        b:['You, standing in the way','Chain-link fence, cars, buildings','Wet trees, and the ground itself'] },
      note:'If the picture is breaking up, before anything else: turn your body, and go up.' }
  ],
  check:[
    { q:'Your video transmitter has an RHCP antenna and you fit LHCP on the goggles. What happens?',
      opts:['Nothing, polarization only matters for range records','You lose most of the signal and the range collapses','The picture inverts','It works but the color is wrong'],
      a:1, why:'Mismatched handedness throws away most of the signal, usually enough to turn a whole field of range into a couple hundred feet. Match both ends.' },
    { q:'You\'re flying a course entirely off to your left, and you have a patch antenna. Where do you aim it?',
      opts:['Straight ahead, so the cone is centered','At the course, off to your left','Straight up, for the widest coverage','It doesn\'t matter, diversity handles it'],
      a:1, why:'A patch only helps inside its cone. Point it at where the aircraft will be. Diversity means the omni covers everything else, not that aiming is pointless.' },
    { q:'Video is much worse 300 ft out low over the grass than 300 ft out up high. Why?',
      opts:['The transmitter is weaker near the ground','Cold air near the ground absorbs 5.8 GHz','The ground and whatever is on it\'s in the signal path','Ground effect from the props interferes'],
      a:2, why:'Same distance, different path. Low down, the earth and everything standing on it\'s between you and the aircraft. Height is the cheapest range upgrade there is.' }
  ]
},
{
  id:'gs-fly-01', mod:'FLY', ord:10, title:'Four channels, two sticks', mins:2, kind:'drill', drill:'sticks',
  cards:[
    { h:'Mode 2',
      p:['<b>Left stick:</b> up and down is <b>throttle</b>, left and right is <b>yaw</b> - spinning in place.',
         '<b>Right stick:</b> up and down is <b>pitch</b> - tipping forward and back to move forward and back. Left and right is <b>roll</b> - leaning to a side.',
         'Throttle is the only one that doesn\'t spring back to the middle, because it\'s the only one you want to stay where you put it.'],
      art:'sticksMode2', cap:'mode 2. throttle stays put; everything else springs back.' },
    { h:'Now prove it',
      p:['The drill names a movement and you make it. If a radio is plugged in it reads your real gimbals, and if not it takes the keyboard.',
         'This also <b>checks your mapping</b>. If the app asks for throttle up and sees yaw, something is wired wrong on your radio, and it\'s way better to find that here than in the air.'] }
  ]
},
{
  id:'gs-fly-02', mod:'FLY', ord:20, title:'Acro mode against angle mode', mins:2, kind:'drill', drill:'rateAngle',
  cards:[
    { h:'One toggle, two aircraft', tab:'Two modes',
      p:['The stick asks for an <b>angle</b>, or for a <b>speed</b>. That\'s the whole difference, and it decides how the quad behaves when you let go.'],
      cols:{ tone:'vs', ha:'Angle (self-level)', hb:'Acro',
        a:['Stick asks for a lean angle','Let go and it levels itself','Hard limit - can\'t flip or go inverted','Forgiving. Where everyone starts'],
        b:['Stick asks for a rotation speed','Let go and it stays where you left it','Every flip, roll and dive lives here','Harder for two weeks, then it\'s all you want'] },
      art:'rateAngle', cap:'an angle, or a speed' },
    { h:'Feel the difference',
      p:['Same aircraft, one toggle. Hold it level in angle mode - let go and it recovers by itself. Now switch to acro and try again.',
         'Reading about it won\'t teach you this, but twenty seconds of each will.'] }
  ]
},
{
  id:'gs-fly-03', mod:'FLY', ord:30, title:'Hover Trainer', mins:2, kind:'drill', drill:'hover',
  cards:[
    { h:'The whole skill is small corrections', tab:'Small corrections', art:'hoverBox', cap:'hold the box, not a number',
      p:['A hover isn\'t something you set once, it\'s something you keep. The quad is always falling out of it and you\'re always putting it back, with inputs too small for anyone watching to see.'],
      steps:[
        { t:'Altitude', d:'hold a band, throttle alone' },
        { t:'The box',  d:'now with wind pushing you' },
        { t:'Acro mode', d:'nothing levels itself any more' }
      ],
      note:'Small and early beats big and late.' }
  ]
},
{
  id:'gs-fly-04', mod:'FLY', ord:40, title:'Throttle discipline', mins:2, kind:'drill', drill:'throttle',
  cards:[
    { h:'Stop using throttle like a switch', tab:'The sawtooth',
      p:['The beginner signature is full throttle, nothing, full throttle - a rising and falling sawtooth that never settles. It burns the pack, it makes the aircraft unpredictable, and it\'s exhausting to watch.',
         'This drill follows a moving target, and it scores you on <b>two</b> things: how close you stay, and how smooth you were getting there. You can track the target perfectly and still score badly by being violent about it.'],
      art:'throttleTrace', cap:'same altitude. completely different pilot.' }
  ]
},
{
  id:'gs-los-01', mod:'FLY', ord:50, title:'Which way is left?', mins:2, kind:'drill', drill:'orient',
  cards:[
    { h:'The aircraft doesn\'t know where you\'re', tab:'Its left, not yours',
      p:['Roll right means "lean toward your own right side" - the <b>aircraft\'s</b> right, not yours.',
         'Nose pointing away from you, the two agree and everything feels natural. Nose pointing <b>at</b> you and they\'re opposite: every roll input is reversed, and so is pitch.'],
      art:'noseIn', cap:'same stick. opposite result.' },
    { h:'Learn it, don\'t calculate it', tab:'Learn it',
      p:['There\'s a trick that works for a while: imagine you\'re sitting in it and rotate yourself. It works, slowly, and slowly isn\'t much use at 40 mph.',
         'What actually works is doing it a few hundred times until there\'s nothing to work out. Ten rounds of this drill every session and it stops being a calculation.'] }
  ]
},
{
  id:'gs-los-02', mod:'FLY', ord:60, title:'Gate Run', mins:2, kind:'drill', drill:'gates',
  cards:[
    { h:'A course that won\'t let you cheat', tab:'The course', art:'gateCourse', cap:'gate 6 has the nose back at you',
      p:['Six gates, laid out so you can\'t fly the whole lap nose-away. Some you take side-on. At least one you take with the nose pointed straight back at yourself.',
         'Gates count in order and from the correct side. Clipping one costs you. So does taking forever.'],
      note:'If you get confused: center the sticks, hold altitude, and yaw until it makes sense again. That\'s the next lesson, and you\'ll want it here.' }
  ]
},
{
  id:'gs-los-03', mod:'FLY', ord:70, title:'Lost orientation recovery', mins:2, kind:'drill', drill:'recover',
  cards:[
    { h:'It happens to everybody',
      p:['Not "if you\'re bad at this". Everybody, usually when the quad is far away and small and you glanced down for a second.',
         'Being confused isn\'t the dangerous part. The dangerous part is what people do next, which is jam a stick and hope.'] },
    { h:'Four steps, in this order', tab:'The four steps',
      p:['Skipping one is how it goes wrong. The order is the trick: you stop the bleeding before you try to work anything out.'],
      steps:[
        { t:'Level', d:'center pitch and roll. stop making it worse' },
        { t:'Hold',  d:'throttle for a slow climb - altitude is thinking time' },
        { t:'Yaw',   d:'slowly, until the nose points away and the controls make sense' },
        { t:'Go',    d:'only now do you move' }
      ] },
    { h:'And if it doesn\'t come back', tab:'If it stays lost',
      p:['Throttle down, over grass, now. A controlled descent into grass costs you props and some dignity. Guessing costs you the aircraft, or somebody\'s window.'],
      tip:'Landing early has never cost anyone a drone.' },
    { h:'If the video cuts',
      p:['Don\'t rip the goggles off, you\'ll lose every reference you had. <b>Level, ease the throttle down, let it land itself.</b>'],
      tip:'On analog, if the picture flickers back for a moment, fly <b>toward yourself</b>: that\'s the direction the signal gets better, and it\'s the only clue you have.',
      note:'Now do it. You get dropped in disoriented and you run the four steps in order.' }
  ]
},
{
  id:'gs-trk-01', mod:'FLY', ord:80, title:'Your first flip and roll', mins:2, kind:'read',
  cards:[
    { h:'Every trick is the same three beats', tab:'Three beats',
      p:['A <b>roll</b> spins you around the nose (right stick, left-right). A <b>flip</b> tumbles you over the top (right stick, up-down). Same trick, different stick - and both are acro mode only.'],
      steps:[
        { t:'Punch', d:'a burst of throttle to buy height' },
        { t:'Snap',  d:'stick hard over, throttle LOW while inverted' },
        { t:'Catch', d:'level out, throttle back on before it sinks' }
      ],
      facts:[
        { n:'★', l:'difficulty', c:'green' },
        { n:'ACRO', l:'mode required' },
        { n:'3+', l:'mistakes of height', c:'amber' }
      ],
      art:'trickFlip', cap:'punch. snap. catch.' },
    { h:'Why the throttle comes off', tab:'Throttle off',
      p:['Halfway round, the props point at the sky. Any thrust you\'re making while inverted is thrust <b>toward the ground</b> - which is why a flip flown at constant throttle finishes lower than it started, hard.'],
      tip:'Think of it as a shape: throttle <b>up</b> into the trick, <b>off</b> through the rotation, <b>on</b> again at the catch. The rotation itself is free - the sticks do that part.' },
    { h:'Where to learn it', tab:'Sim first',
      p:['The sim crashes for free. Take the trick to open grass once the sim version is boring, and take it near an object only once the grass version is boring.'],
      cols:{ tone:'dd', ha:'The ladder', hb:'Not the ladder',
        a:['Ten clean in a row in the sim','Then open grass, three mistakes high','Then, eventually, the real spot'],
        b:['First try outdoors "to see"','Low, because it looks cooler low','Anywhere near people'] },
      art:'trickLadder', cap:'ten in a row, then move up' },
    { h:'Watch it done', tab:'Watch',
      p:['Four minutes, and you\'ll see the throttle shape from the pilot\'s own screen, which no diagram quite shows.'],
      videos:[
        { yt:'YPjSWXFgHEQ', t:'How To: Flips', by:'headmazta', len:'4:19',
          cap:'the whole mechanic, straight from the OSD' },
        { yt:'0EqJ9C8KuTQ', t:'10 FPV Freestyle Tricks - Learn These First', by:'Joshua Bardwell', len:'29:03', alt:true,
          cap:'<b>want more?</b> the ten-trick roadmap this module is built around' }
      ] }
  ]
},
{
  id:'gs-trk-02', mod:'FLY', ord:90, title:'The Split-S', mins:2, kind:'read',
  cards:[
    { h:'A U-turn that spends height', tab:'The move',
      p:['Half-roll to inverted, pull through a half loop, and leave the other way - lower, faster, and without the wide flat turn everyone can see from the ground.'],
      steps:[
        { t:'Check', d:'air below you - this trick spends height' },
        { t:'Roll',  d:'half-roll to inverted, throttle low' },
        { t:'Pull',  d:'pitch through the bottom of the loop' },
        { t:'Out',   d:'throttle on, flying the way you came' }
      ],
      facts:[
        { n:'★★', l:'difficulty', c:'amber' },
        { n:'HEIGHT', l:'is the entry fee', c:'rust' },
        { n:'180°', l:'turn, for free' }
      ],
      art:'trickSplitS', cap:'enter high. leave low, the other way.' },
    { h:'Where it goes wrong', tab:'The traps',
      p:['Both classic failures are the same failure: starting a downward half-loop without the height to finish it.'],
      cols:{ tone:'dd', ha:'Make it safe', hb:'The two killers',
        a:['Enter with double the height you think you need','Roll fully inverted before you pull','Throttle stays low until the nose is through'],
        b:['Pulling before the roll is finished - it corkscrews','Entering low - the loop needs all of it','Panic throttle while nose-down: full speed into the ground'] },
      tip:'If it feels wrong at the top, <b>keep pulling</b>. Half-finished is nose-down and finished is level, so the way out is through.' },
    { h:'Watch it done', tab:'Watch',
      p:['Three minutes on the perfect shape, then the full beginner lesson if you want the sim-along version.'],
      videos:[
        { yt:'gepPp2OyXUQ', t:'How To Perfect Split-S', by:'headmazta', len:'3:00',
          cap:'the shape, the throttle, the exit' },
        { yt:'pL7sj1h3SRs', t:'Learn to Fly FPV - Lesson 10 - Flips and Split-S', by:'Joshua Bardwell', len:'10:16', alt:true,
          cap:'<b>want more?</b> flips and the split-S taught together, step by step' }
      ] }
  ]
},
{
  id:'gs-trk-03', mod:'FLY', ord:100, title:'The Power Loop', mins:2, kind:'read',
  cards:[
    { h:'Four beats round the clock', tab:'The move',
      p:['The signature FPV trick: a full loop, usually over something, with the world coming back the right way up exactly where you left it.'],
      steps:[
        { t:'Approach', d:'level, modest speed, at the thing' },
        { t:'Punch',    d:'full throttle and pull back - before it, not at it' },
        { t:'Float',    d:'throttle OFF over the top, upside down' },
        { t:'Catch',    d:'throttle on as the nose comes down the far side' }
      ],
      facts:[
        { n:'★★★', l:'difficulty', c:'rust' },
        { n:'SPLIT-S', l:'learn that first' },
        { n:'AIR', l:'loop nothing, at first', c:'green' }
      ],
      art:'trickPowerLoop', cap:'punch before the tree, not at it' },
    { h:'Where it goes wrong', tab:'The traps',
      p:['The float is the hard beat. Throttle over the top balloons you away from the loop; cutting the pull flattens it into a climb that never comes back round.'],
      cols:{ tone:'dd', ha:'Make it safe', hb:'What bites',
        a:['Air loops first - no object at all','Keep the pull constant all the way round','Commit: a slow half-loop is worse than a fast full one'],
        b:['Throttle while inverted - you balloon off the top','Easing off the pull mid-loop','Looping an object you can\'t clear on a bad day'] },
      tip:'If it dies over the top, <b>finish the rotation with the pull and catch late</b>. Don\'t roll out of a half-done loop - that\'s how you meet the object sideways.' },
    { h:'Watch it done', tab:'Watch',
      p:['Eight minutes on the four sections (approach, punch, float, catch) with track drills you can copy in Liftoff.'],
      videos:[
        { yt:'LTl0780qgCE', t:'How To Powerloop, An In-Depth Look', by:'FPV Academy', len:'7:59',
          cap:'the four beats, plus a Liftoff practice track' },
        { yt:'j-fJIPVe3fs', t:'Learn to Fly FPV - Lesson 15 - Beginner Power Loops', by:'Joshua Bardwell', len:'20:57', alt:true,
          cap:'<b>want more?</b> the full lesson, including how to bail out safely' }
      ] }
  ]
},
{
  id:'gs-trk-04', mod:'FLY', ord:110, title:'The Matty Flip', mins:2, kind:'read',
  cards:[
    { h:'A power loop, flown backwards', tab:'The move',
      p:['Named for Matty Stuntz. Dive at the gap, pitch <b>back</b> and punch, and loop over the top in reverse - with the camera holding the object the whole way round. It films better than anything else you\'ll learn this year.'],
      steps:[
        { t:'Dive',  d:'nose down at the object, gentle speed' },
        { t:'Punch', d:'full throttle, pitch BACK' },
        { t:'Hold',  d:'the nose stays on the object as you go over' },
        { t:'Catch', d:'level and throttle on the far side' }
      ],
      facts:[
        { n:'★★★', l:'difficulty', c:'rust' },
        { n:'LOOP', l:'learn the power loop first' },
        { n:'2016', l:'the year it got its name' }
      ],
      art:'trickMatty', cap:'eyes on the prize, all the way over' },
    { h:'Watch it done', tab:'Watch',
      p:['First video: the pilot it\'s named after, teaching his own trick.'],
      videos:[
        { yt:'Twcj_8k_-vk', t:'Mattyflip with MattyStuntz - Trick Series', by:'Rotor Riot', len:'5:30',
          cap:'from the pilot it\'s named after' },
        { yt:'mZVjPSQHm9Y', t:'How To: Matty Flip', by:'headmazta', len:'3:58', alt:true,
          cap:'<b>short version</b> - the sticks and nothing else' }
      ],
      tip:'Every trick in this module is in Liftoff and FPV.SkyDive on the club sims. Read it, watch it, then go crash where it\'s free.' }
  ]
},
{
  id:'gs-saf-02', mod:'SAF', ord:20, title:'The Brophy FPV rules sheet', mins:2, kind:'read',
  cards:[
    { h:'The seven flight rules', tab:'The sheet',
      p:['This is the same sheet that\'s on the wall next to the sims in the club room. Safe Flight is the badge that says you know it and you follow it whenever you\'re flying with the Brophy FPV Club.'],
      steps:[
        { t:'Permission before every campus flight', d:'the Brophy Drone Certification first, then the school\'s flight request form on the website\'s Flight Clearance page - filed at least 24 hours ahead, answered with a yes. A badge by itself isn\'t permission' },
        { t:'Spotter for every goggle flight', d:'eyes on the aircraft the whole battery - that\'s the law, not a club habit' },
        { t:'Don\'t fly over people',       d:'unless they know the drone is up and have agreed to it - and never between you and the aircraft' },
        { t:'Call TAKEOFF and LANDING',    d:'out loud, every flight, for your spotter and everyone near you' },
        { t:'Off or unplugged to move it', d:'a drone being carried is powered off or has its battery out - and packs live in their box or bag' },
        { t:'Inspect before, report after', d:'check the drone, props, frame, battery and video link before you fly; every crash or incident goes to a mentor at once, even with no visible damage' },
        { t:'"LAND" means land',           d:'from your spotter, a mentor or a faculty member - now, no questions until the props stop' }
      ],
      art:'rulesSheet', cap:'the sheet on the wall' },
    { h:'Who may fly what', tab:'Who flies what',
      p:['This applies to <b>everyone</b> who flies a drone on Brophy property: club member or not, FPV or a DJI, your own drone or the club\'s. First you need the <b>Brophy Drone Certification</b> (the five parts on Flight Clearance), then a yes from the school for each flight. The one exception is the club Meteor for your <b>Meteor 75 Pro Certification</b>: you fly that checkride with TRUST, Safe Flight and the Pilot Agreement, because passing it puts the Meteor in your portfolio. It still needs a yes. For the <b>club drones</b> there\'s one more layer, the badges and tiers. They\'re how the club answers <b>who can fly which club drone</b>, and that gets checked before gear comes out of the case. Tiers 1, 2 and 3 each open with a <b>checkpoint</b>: a flight a mentor watches once all of its <b>prerequisite</b> badges are ticked. Pass it and you\'re on that tier.'],
      cols:{ tone:'vs', ha:'You may', hb:'Once',
        a:['Fly any sim, any day','Ask to fly your own drone at Brophy (any drone, club member or not)','Fly the club Meteor 75 for your Meteor 75 Pro Certification','Fly the club Meteor 75','Fly the club Pavo 20 Pro for your Pavo checkpoint','Fly the club Pavo 20 Pro, or any larger club drone','Fly at a school event or a race'],
        b:['You\'re signed up (on the kiosk or the website)','You hold the Brophy Drone Certification and that drone is in your portfolio, with a flight video a mentor approved','You hold FAA TRUST, Safe Flight and the signed Pilot Agreement, and its five Tier 0 badges are ticked - a mentor watches','You passed the Meteor 75 Pro Certification: you\'re Tier 1, and the Meteor goes in your Drone Portfolio','Its six prerequisites are ticked - a mentor watches','You passed the Pavo 20 Pro Flight: you\'re Tier 2','Your five Event Pilot prerequisites are ticked - with a spotter and a mentor'] },
      tip:'Not sure what tier you\'re on? A mentor can look you up in about ten seconds. And every one of those real flights, your drone or the club\'s, still needs a yes from the school first.' },
    { h:'Permission to fly', tab:'Permission',
      p:['Passing a checkpoint says you <b>can</b> fly. It doesn\'t say you <b>may</b>. First you need the <b>Brophy Drone Certification</b> (FAA TRUST, Safe Flight, Spotter, the Pilot Agreement, and a drone in your portfolio). The one exception is your Meteor 75 Pro Certification checkride, flown with TRUST, Safe Flight and the Pilot Agreement, because passing it fills your portfolio. Then every flight on campus, whoop, Pavo, anything with props, goes on the school\'s flight request form first (<b>Flight Clearance</b> on the website) and only happens after the school says yes.'],
      steps:[
        { t:'File it 24 hours ahead',        d:'at least a full day before you fly, or it won\'t get approved in time' },
        { t:'Say exactly what you\'ll do',   d:'when, where on campus, which aircraft, who spots' },
        { t:'The school says yes or no',        d:'by email, and no answer means no. You fly what you filed: that time, that place, that drone' },
        { t:'Name your spotter on the form', d:'your own drone: anyone who keeps eyes on it the whole flight. A club drone: a mentor is there for the whole session' },
        { t:'Meetings and events are filed by a mentor', d:'the mentor fills the form for the club and tells everyone who needs to know' }
      ],
      note:'The simulators never need a form. Changing the plan - a different day, place or drone - is a new request.',
      art:'askFirst', cap:'ask first, every time' },
    { h:'Fine, and not fine', tab:'Edge cases',
      p:['Most rule breaks are shortcuts, not rebellion. These are the ones that actually come up.'],
      cols:{ tone:'dd', ha:'Fine', hb:'Not fine',
        a:['Calling TAKEOFF, then a hover check on the pad','A pass over a friend who knows you\'re up and said yes','Reporting a bump that left no visible damage','A quick battery on the field, approved yesterday on the form for today'],
        b:['Carrying a powered-up quad across the room','Taking off without calling it','Flying in goggles with nobody watching the aircraft','"Just one battery" with no request filed, or before the yes came back'] },
      note:'Not sure whether something is allowed? Ask a mentor first.' }
  ]
},
{
  id:'gs-saf-quiz', mod:'SAF', ord:90, title:'Safe Flight quiz', mins:4, kind:'quiz', pool:'SAF',
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works', art:'checkride', cap:'ten questions, eighty to pass',
      p:['Ten questions from the Safe Flight pool (the rules, the calls, permission to fly and the go / no-go), reshuffled every time. <b>80 to pass</b> earns the badge on the spot, no sign-off needed. Unlimited retakes, and your best score is kept.'] }
  ]
},
/* ============================ SPOTTER (2026-10-10) ======================
   Quiz AND a mentor's sign-off: the quiz is the knowledge, the real flight
   spotted for a mentor is the badge. The mentor checks airspace law; the
   spotter checks the field. */
{
  id:'gs-spt-01', mod:'SPT', ord:10, title:'The spotter\'s job', mins:1, kind:'read',
  cards:[
    { h:'Your eyes are the pilot\'s eyes', tab:'The job',
      p:['In goggles the pilot only sees what the camera sees. You watch the <b>drone itself</b>, the whole battery, and say what the pilot can\'t see. Honestly you\'ll spot way more often than you fly.'],
      facts:[
        { n:'EYES',  l:'on the aircraft, the whole battery', c:'sky' },
        { n:'VOICE', l:'call it before it matters' },
        { n:'HAND',  l:'on the pilot\'s shoulder, if they want it' }
      ],
      art:'threeJobs', cap:'one flies, one watches' },
    { h:'Before the battery goes in', tab:'The check',
      p:['Thirty seconds of looking around saves the flight. You check the <b>field</b>, and a mentor checks that flying here is allowed today.'],
      steps:[
        { t:'Ask',   d:'a mentor: are we OK to fly here today?' },
        { t:'Look',  d:'people, pets, cars, trees, wires' },
        { t:'Agree', d:'where the pad is, and which way is "away"' },
        { t:'Check', d:'props tight, battery strapped, goggles on the right channel' }
      ],
      note:'You don\'t need to know airspace law to spot. The mentors know the FAA rules and handle that part.' }
  ]
},
{
  id:'gs-spt-02', mod:'SPT', ord:20, title:'What to call', mins:1, kind:'read',
  cards:[
    { h:'The two calls', tab:'The two calls',
      p:['The pilot says them; you listen for them and repeat them if anyone nearby didn\'t hear. Nobody walks out to the aircraft until it\'s on the ground with the props stopped.'],
      steps:[
        { t:'Takeoff',  d:'as it leaves the ground' },
        { t:'Landing',  d:'before it descends' }
      ],
      art:'callouts', cap:'two words. hear both of them.' },
    { h:'What you call out', tab:'Your calls',
      p:['Short words, loud and early. "Person left" beats a full sentence.'],
      steps:[
        { t:'"PERSON"', d:'someone is walking in - the pilot lands' },
        { t:'"CAR" / "DOG" / "BIRD"', d:'anything moving toward the flight' },
        { t:'"HIGH" / "FAR"', d:'it\'s drifting out of your sight or up toward 400 ft' },
        { t:'"LAND"',   d:'anything you don\'t like - you never need a reason' }
      ],
      tip:'If you lose sight of the aircraft, say so at once: "I lost it." The pilot climbs or comes back toward you until you have it again.' },
    { h:'When to say LAND', tab:'LAND',
      cols:{ tone:'dd', ha:'Keep flying', hb:'Say LAND',
        a:['Someone watching from well outside the area','A bird far off and flying away','The aircraft in sight, near the pad'],
        b:['Someone walking into the flying area','You lost sight of the aircraft','You need to leave - a pilot never flies without a spotter'] },
      note:'Saying LAND is never wrong. A flight can always go again, a person can\'t be un-hit.' }
  ]
},
{
  id:'gs-spt-quiz', mod:'SPT', ord:90, title:'Spotter quiz', mins:3, kind:'quiz', pool:'SPT',
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works', art:'checkride', cap:'ten questions, eighty to pass',
      p:['Ten questions on the job, the check and the calls, reshuffled every time. <b>80 to pass</b> earns the badge, no sign-off needed. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-bat-03', mod:'BAT', ord:30, title:'Charging, storage and disposal', mins:2, kind:'read',
  cards:[
    { h:'Charge at 1C, balanced, watched', tab:'Charging',
      p:['The charge current is the pack capacity in amps: a <b>1300 mAh</b> pack charges at <b>1.3 A</b>, a 300 mAh whoop pack at 0.3 A. Always on the balance lead, so the charger can hold every cell within a few millivolts of the others.'],
      facts:[
        { n:'1C', l:'charge rate: mAh ÷ 1000 = amps' },
        { n:'4.20 V', l:'full, per cell', c:'green' },
        { n:'BAL', l:'balance lead in, every time', c:'sky' },
        { n:'EYES', l:'never unattended', c:'rust' }
      ],
      art:'lipoSafety', cap:'hard surface, bag, somebody in the room' },
    { h:'Storage is 3.8 volts', tab:'Storage',
      p:['A pack left full for a week is a pack that\'s dying. Within a day or so of flying, packs go to <b>storage voltage, 3.80-3.85 V per cell</b>. Most chargers have a Storage mode that charges or discharges to get there.'],
      cols:{ tone:'dd', ha:'Do', hb:'Don\'t',
        a:['Storage charge within a day','Keep packs in the LiPo bag, labeled','Store at room temperature'],
        b:['Leave packs full "for next week"','Leave packs flat (below 3.5 V) for days','Keep packs in a hot car or a backpack in the sun'] },
      tip:'Write the date on the tape when a pack goes into storage. A pack nobody has touched in three months gets checked before it flies.' },
    { h:'When a pack is finished', tab:'Disposal',
      p:['A pack is retired when it\'s puffed, has a cell that won\'t balance, has been in a hard crash twice, or sags so much it can\'t finish a flight. Retired packs don\'t go in the bin.'],
      steps:[
        { t:'Mark it',        d:'tape across the connector, "DEAD" in marker' },
        { t:'Discharge it',   d:'fully, with the charger\'s discharge mode or a resistive load, outside the building' },
        { t:'Hand it in',     d:'to a mentor - the club takes them to a battery drop-off together' }
      ],
      note:'Don\'t puncture, crush or burn a pack to "make it safe". Discharge it, tape it, hand it in.' }
  ]
},
{
  id:'gs-bat-04', mod:'BAT', ord:40, title:'When a pack goes bad', mins:2, kind:'read',
  cards:[
    { h:'Puffed means retired', tab:'Puffing',
      p:['Gas inside the cell pushes the pouch out. A puffed pack isn\'t "a bit tired". The chemistry has started breaking down and it can go from warm to on fire with no warning, so it doesn\'t get charged again.'],
      facts:[
        { n:'PUFF', l:'any swelling at all = retire', c:'rust' },
        { n:'HOT', l:'too hot to hold after a flight = watch it', c:'amber' },
        { n:'SMELL', l:'sweet chemical smell = get it outside now', c:'rust' }
      ],
      art:'lipo', cap:'flat pouch good, pillow bad' },
    { h:'After a crash', tab:'Crashes',
      p:['Impact damage is invisible from outside and can take minutes to turn into heat. A pack that has been in a hard crash gets <b>watched for thirty minutes</b> - somewhere it can\'t hurt anything, like a tin or the ground outside - before anybody charges it or packs it in a bag.'],
      tip:'Thirty minutes is longer than it feels. Note the time and fly a different pack.' },
    { h:'If it catches fire', tab:'Fire',
      p:['A LiPo fire is hot, fast and makes its own oxygen - it can\'t be smothered. You don\'t fight it, you <b>contain</b> it and let it burn out.'],
      steps:[
        { t:'People back',   d:'everyone away, upwind of the smoke' },
        { t:'Don\'t touch it', d:'if it\'s already in the bag or the tin, leave it there' },
        { t:'Cool, don\'t smother', d:'a bucket of water or sand from arm\'s length is fine; a blanket isn\'t' },
        { t:'Let it finish', d:'then nothing goes near it for an hour' },
        { t:'Tell a mentor', d:'and write the incident report' }
      ],
      note:'This is why packs charge on concrete, in a bag, with someone in the room. The procedure only works if the fire starts somewhere boring.' }
  ]
},
{
  id:'gs-bat-quiz', mod:'BAT', ord:90, title:'Battery Care quiz', mins:4, kind:'quiz', pool:'BAT',
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works', art:'checkride', cap:'ten questions, eighty to pass',
      p:['Voltages, charge rates, storage, crashes and fire. <b>80 to pass</b> earns Battery Care on the spot. Unlimited retakes, best score kept.'] }
  ]
},
{
  id:'gs-elc-03', mod:'ELC', ord:30, title:'Matching motor, ESC, prop and battery', mins:2, kind:'read',
  cards:[
    { h:'Four numbers that have to agree', tab:'The four',
      p:['A drone flies well when the <b>motor</b>, the <b>prop</b>, the <b>battery</b> and the <b>ESC</b> were chosen for each other. Get one wrong and the symptom is heat, sag, or a motor that can\'t do what the prop asks of it.'],
      facts:[
        { n:'2207', l:'motor: 22 mm wide, 7 mm tall stator' },
        { n:'KV', l:'rpm per volt, unloaded', c:'sky' },
        { n:'5×4.3', l:'prop: diameter × pitch, inches', c:'amber' },
        { n:'45 A', l:'ESC: continuous amps per motor', c:'green' }
      ],
      art:'sixParts', cap:'the stator size is the motor\'s size' },
    { h:'KV against cell count', tab:'KV',
      p:['Motor speed is <b>KV × volts</b>. More cells means more volts, so the same KV spins faster on 6S than on 4S. That\'s why a 6S build uses a <b>lower</b> KV motor than a 4S build of the same size - the goal is the same prop speed either way.'],
      cols:{ tone:'vs', ha:'4S 5-inch', hb:'6S 5-inch',
        a:['2207 · 2400-2750 KV','16.8 V full','higher current, thicker wires'],
        b:['2207 · 1700-1950 KV','25.2 V full','lower current, cooler ESC'] },
      tip:'Lower KV on more cells is the efficient direction. High KV on high voltage is how you cook a motor in one flight.' },
    { h:'ESC amps and C rating', tab:'Current',
      p:['Every part in the current path has a limit. The ESC rating is per motor; the battery rating is for the whole pack. <b>Current = capacity × C</b>: a 1300 mAh 100C pack can supply 130 A, more than four 30 A motors will ever draw together.'],
      steps:[
        { t:'Find the motor\'s max amps', d:'on its data sheet, for your prop and cells' },
        { t:'ESC must exceed it',          d:'with margin - 45 A ESC for a 35 A motor' },
        { t:'Pack must cover all four',    d:'capacity × C ≥ 4 × motor amps, with margin' }
      ],
      note:'C ratings on cheap packs are optimistic. If a pack gets hot in a two-minute flight, treat its real C as half the label.' }
  ]
},
{
  id:'gs-elc-04', mod:'ELC', ord:40, title:'Why a 3-inch and a 5-inch differ', mins:2, kind:'read',
  cards:[
    { h:'Same parts list, different numbers', tab:'Three sizes',
      p:['Every quad in the club has the same six parts. What changes with size is how much air each prop moves per turn - and so how big, how fast and how hungry everything else has to be.'],
      cols:{ tone:'vs', ha:'Meteor 75 · whoop', hb:'5-inch freestyle',
        a:['0802 motor · ~20 000 KV · 1S','40 mm prop, ducted','5 A all-in-one board','300 mAh · flies 4 min','under 30 g'],
        b:['2207 motor · ~1800 KV · 6S','127 mm prop, 3 blades','45-60 A ESC','1300 mAh · flies 4 min','600 g+'] },
      art:'quadTop', cap:'the prop decides the rest' },
    { h:'The cinewhoop in the middle', tab:'Cinewhoop',
      p:['The Pavo 20 Pro and the larger cinewhoops at Brophy sit between the two: ducted props, built to carry a camera smoothly rather than to race. Ducts protect people and props; they also cost efficiency, which is why cinewhoops fly short.'],
      tip:'When you\'re picking parts for a frame, start from the prop size. It fixes the motor size, which fixes the current, which fixes the ESC and the battery.' }
  ]
},
{
  id:'gs-elc-quiz', mod:'ELC', ord:90, title:'Electrical Components quiz', mins:4, kind:'quiz', pool:'ELC',
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works', art:'checkride', cap:'ten questions, eighty to pass',
      p:['Parts, thrust, KV, current and which numbers go with which frame. <b>80 to pass</b> earns the badge. Unlimited retakes, best score kept.'] }
  ]
},
{
  id:'gs-rad-04', mod:'RAD', ord:40, title:'Control links: ELRS, Crossfire, binding, failsafe', mins:2, kind:'read',
  cards:[
    { h:'Two radios on every quad', tab:'Two links',
      p:['Video comes <b>down</b> from the aircraft on 5.8 GHz. Control goes <b>up</b> on a different band: <b>2.4 GHz</b> or <b>900 MHz</b>. They are separate systems with separate antennas, and losing one doesn\'t mean losing the other.'],
      facts:[
        { n:'2.4 GHz', l:'ELRS 2.4: fast, small antennas, the club default', c:'sky' },
        { n:'900 MHz', l:'ELRS 900 / Crossfire: slower, goes further and through trees', c:'amber' },
        { n:'5.8 GHz', l:'video, down only', c:'green' }
      ],
      art:'videoChain', cap:'control up, video down' },
    { h:'ELRS in one card', tab:'ELRS',
      p:['ExpressLRS is open source and runs on nearly every club radio and receiver. Three settings matter: the <b>packet rate</b> (how many times a second your sticks are sent), the <b>bind phrase</b> (which receivers answer to your radio), and <b>telemetry</b> (the aircraft reporting back - link quality, battery).'],
      cols:{ tone:'vs', ha:'Higher packet rate', hb:'Lower packet rate',
        a:['250-500 Hz','less latency','shorter range, more sensitive to interference'],
        b:['50-100 Hz','more range','fine for cinewhoops and long shots'] },
      tip:'The club bind phrase is the same on every club receiver, so keep one club radio and one club quad on at a time unless a mentor has given a pair its own phrase. Flashing a new receiver with it\'s part of the Betaflight badge.' },
    { h:'Failsafe is the thing you set before you need it', tab:'Failsafe',
      p:['When the receiver stops hearing the radio, the flight controller runs the <b>failsafe</b> - and what that does <b>depends on how that drone is set up</b>. Small quads with no GPS are usually set to drop (motors off); others may be set to land or, with GPS, to fly home. Know what the one in your hands does.'],
      steps:[
        { t:'Check it', d:'Betaflight Failsafe tab: what is this drone set to do, and how fast?' },
        { t:'Test it',  d:'props OFF, arm, switch the radio off - it should do what it\'s set to' },
        { t:'Ask',      d:'not sure what a quad does? Ask a mentor before you fly it' }
      ],
      note:'Every drone can be different, so don\'t assume a quad behaves like the last one you flew.' }
  ]
},
{
  id:'gs-rad-05', mod:'RAD', ord:50, title:'Interference at an event', mins:2, kind:'read',
  cards:[
    { h:'A gym full of phones', tab:'Crowds',
      p:['2.4 GHz is also Wi-Fi and Bluetooth. A stadium or gym with a thousand phones is the noisiest place a 2.4 GHz link will ever fly. Range that was easy at the field drops, and the link quality number on your OSD is the warning.'],
      facts:[
        { n:'LQ', l:'link quality: below 70 %, turn back', c:'amber' },
        { n:'RSSI', l:'signal strength: falls with distance and bodies', c:'sky' },
        { n:'900', l:'MHz link for big outdoor events', c:'green' }
      ],
      art:'linkBlockers', cap:'people are mostly water, and water eats 2.4 GHz' },
    { h:'Two pilots, one room', tab:'Sharing the air',
      p:['Control links on different bind phrases share fine - ELRS hops channels. Club radios share one phrase, so keep one club radio and one club quad on at a time unless a mentor has given a pair its own phrase. <b>Video doesn\'t</b>. Two pilots on the same 5.8 GHz channel see each other\'s feed, and digital systems need a channel each too. Before anyone powers up at an event, the spotter runs the channel list.'],
      steps:[
        { t:'Agree channels before power-up', d:'Raceband, one per pilot, written on the board' },
        { t:'Power up one at a time',          d:'and confirm the picture is yours' },
        { t:'Watch LQ, not just the picture',  d:'video can look fine while control is about to go' }
      ],
      tip:'If your link quality falls at an event, fly back toward yourself and land. Nobody will remember the shot you didn\'t get, but everyone will remember the quad in the crowd.' }
  ]
},
{
  id:'gs-rad-06', mod:'RAD', ord:60, title:'Digital video: goggles, recording and D-log', mins:2, kind:'read',
  cards:[
    { h:'Bind once, fly all day', tab:'Binding',
      p:['A digital video unit (the O4 on the Meteor and the Pavo) pairs to one set of goggles like a phone to headphones. Power the quad, put the goggles in pairing mode, press the bind button on the air unit, wait for the picture. It stays bound until you bind something else - so if your picture is gone, ask who flew the goggles last.'],
      steps:[
        { t:'Props off, battery in',           d:'binding is a bench job' },
        { t:'Goggles: link / pair',            d:'from the goggles menu' },
        { t:'Air unit: hold the bind button',  d:'until the LED blinks' },
        { t:'Picture, then OSD',               d:'no OSD means the flight controller isn\'t talking to the unit' }
      ],
      tip:'Two pilots in one room each need their own goggles and their own air unit. Digital doesn\'t share a channel the way analog does.' },
    { h:'Recording for the editor', tab:'Recording',
      p:['The air unit records to its own card. Set the resolution and frame rate <b>before</b> the shoot, not at the field: 4K at 60 for footage that will be slowed down, 1080 at 120 for racing. <b>D-log</b> records a flat, gray-looking picture that holds more light and shadow so the editor can grade it; normal mode looks finished straight away and can\'t be pushed as far.'],
      facts:[
        { n:'D-LOG', l:'flat profile, grade it later - for Best of Brophy', c:'green' },
        { n:'NORMAL', l:'looks done now - for quick clips and the kiosk reel', c:'sky' },
        { n:'ND', l:'a sunglasses filter for the lens: slower shutter, smoother motion outdoors', c:'amber' }
      ],
      cols:{ tone:'vs', ha:'Bright day outside', hb:'Gym or indoors',
        a:['ND8 or ND16 on the lens','D-log if it\'ll be graded','Shutter about twice the frame rate'],
        b:['No ND','Normal unless the editor asks','Watch for flicker under LED lights'] } }
  ]
},
{
  id:'gs-rad-quiz', mod:'RAD', ord:90, title:'Radio Protocol quiz', mins:4, kind:'quiz', pool:'RAD',
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works', art:'checkride', cap:'ten questions, eighty to pass',
      p:['Analog against digital, channels, antennas, control links, failsafe, and setting up a digital video system. <b>80 to pass</b> earns the badge. Unlimited retakes, best score kept.'] }
  ]
},
{
  id:'gs-asp-02', mod:'EVT', ord:6, title:'B4UFLY, LAANC and TRUST', mins:2, kind:'read',
  cards:[
    { h:'Three letters you need', tab:'The three',
      p:['Recreational flying in the United States comes with three things every club pilot carries: a <b>TRUST</b> certificate, a <b>B4UFLY</b> check of where you\'re standing, and - inside controlled airspace - a <b>LAANC</b> authorization before take-off.'],
      facts:[
        { n:'TRUST', l:'free online test, can\'t be failed, print the certificate', c:'green' },
        { n:'B4UFLY', l:'the map that says what airspace you\'re in', c:'sky' },
        { n:'LAANC', l:'near-instant permission to fly in controlled airspace, up to the grid ceiling', c:'amber' }
      ],
      art:'ceiling', cap:'400 ft is the ceiling in uncontrolled air. near an airport it can be 0.' },
    { h:'Brophy is just outside Sky Harbor', tab:'Our airspace',
      p:['Phoenix Sky Harbor is Class B. On B4UFLY its surface area is the <b>orange grid</b>, and its edge runs a few blocks south of campus. Brophy itself is <b>outside</b> it, in uncontrolled airspace: the ceiling is the normal <b>400 ft</b> and no LAANC authorization is needed. Cross into the orange grid and the rules change - there the grid ceiling applies and you need LAANC. Indoors (the gym, the IC) the FAA rules don\'t apply.'],
      tip:'Check anyway. The edge is close, and temporary flight restrictions show up for games and VIP visits. At club flights a mentor does this check.' },
    { h:'Registration and Remote ID', tab:'Paperwork',
      p:['Anything over <b>250 g</b> takes off must be registered (five dollars, three years) and broadcast Remote ID. The Meteor 75 and the Pavo 20 are under 250 g and need neither. Any larger drone at Brophy that\'s over 250 g is registered by the club.'],
      cols:{ tone:'vs', ha:'Under 250 g', hb:'Over 250 g',
        a:['No registration','No Remote ID','TRUST still required'],
        b:['Registered, number on the frame','Remote ID module or built in','TRUST still required'] } }
  ]
},
{
  id:'gs-emg-01', mod:'EVT', ord:40, title:'Failsafe: set it, test it', mins:2, kind:'read',
  cards:[
    { h:'Know what your drone does', tab:'Set',
      p:['Failsafe is what the aircraft does the moment it stops hearing you. It\'s <b>set per drone</b> in Betaflight, so the procedure and the timing can differ from one quad to the next. Before an event, find out what each quad you\'ll fly is set to.'],
      facts:[
        { n:'DROP',   l:'motors off, it falls where it is', c:'rust' },
        { n:'LAND',   l:'a slow descent on its own' },
        { n:'RESCUE', l:'GPS drones fly back toward home', c:'sky' }
      ] },
    { h:'Test it on the bench, props off', tab:'Test',
      p:['A failsafe nobody has tested is a guess. The test is thirty seconds and part of every Betaflight badge sign-off.'],
      steps:[
        { t:'Props off, battery in',  d:'on the bench, nowhere near the pad' },
        { t:'Arm',                     d:'motors idle' },
        { t:'Switch the radio off',    d:'and watch' },
        { t:'It does what it\'s set to', d:'and the OSD says FAILSAFE' },
        { t:'Radio back on',           d:'the quad must stay disarmed until you re-arm' }
      ],
      note:'If it doesn\'t do what it\'s set to, the quad doesn\'t fly until it\'s fixed. "It\'s probably fine" isn\'t a failsafe.' }
  ]
},
{
  id:'gs-emg-02', mod:'EVT', ord:50, title:'Flyaway and lost video', mins:2, kind:'read',
  cards:[
    { h:'Video gone, control still there', tab:'Lost video',
      p:['The most common emergency. Your goggles go black or to snow, but the aircraft is still listening. You\'re now a line-of-sight pilot whose spotter can see the quad and you can\'t.'],
      steps:[
        { t:'Throttle to a hover, say "VIDEO OUT"', d:'the spotter takes over the calls' },
        { t:'Spotter calls the position',           d:'"thirty feet out, head height, nose left"' },
        { t:'Climb a little, turn toward yourself', d:'analog video usually comes back as you get closer' },
        { t:'Still nothing? Land where it is',      d:'a slow descent on the spotter\'s calls, or disarm over grass' }
      ],
      art:'recoverSteps', cap:'hover. call. come home. land.' },
    { h:'Control gone', tab:'Flyaway',
      p:['A real flyaway - the aircraft not responding at all - is rare with a tested failsafe, because the failsafe has already taken over. If it\'s still flying, it\'s still hearing <i>something</i>.'],
      cols:{ tone:'dd', ha:'Do', hb:'Don\'t',
        a:['Switch the radio off and on - a reconnect often fixes it','Watch where it goes and note the time','Say it out loud so everyone looks up'],
        b:['Run after it in goggles','Assume it\'ll come back on its own','Keep it quiet to avoid embarrassment'] },
      tip:'The lost-video drill in Flight prep is this lesson with a stick in your hand. Do it until the hover is automatic.' }
  ]
},
{
  id:'gs-emg-03', mod:'EVT', ord:60, title:'LiPo fire and injury', mins:2, kind:'read',
  cards:[
    { h:'Fire: contain, don\'t fight', tab:'Fire',
      p:['Battery Care covers the chemistry. Here is the drill, because in the moment you won\'t have time to remember the chemistry.'],
      steps:[
        { t:'"FIRE" - everyone back', d:'upwind, thirty feet back, nobody films from up close' },
        { t:'Leave it in the bag or tin', d:'that\'s what they\'re for' },
        { t:'Water or sand from arm\'s length', d:'to cool the area, not to smother' },
        { t:'Let it burn out, then an hour', d:'before anybody touches it' },
        { t:'Report it',              d:'same day' }
      ],
      art:'lipoSafety', cap:'the bag is the plan' },
    { h:'Injury: the flight is over', tab:'Injury',
      p:['A prop cut is the club\'s most likely injury. It bleeds a lot and looks worse than it is - but the flight ends, and the person comes first.'],
      steps:[
        { t:'Disarm everything',   d:'every quad on the ground, radios down' },
        { t:'Pressure on the cut', d:'clean cloth, hold it, elevate' },
        { t:'Get an adult',        d:'the moderator, a coach, the nurse - whoever is closest' },
        { t:'Then the report',     d:'what happened, which quad, who saw it' }
      ],
      note:'A spotter who calls "LAND" for a person walking in prevents more injuries than any first-aid kit.' }
  ]
},
{
  id:'gs-emg-04', mod:'EVT', ord:70, title:'The incident report', mins:2, kind:'read',
  cards:[
    { h:'Written the same day, every time', tab:'Report',
      p:['Crash with damage, injury, a fire, a flyaway, a complaint from anyone: all of them get a written report the same day. Tell the <b>mentor on site</b>, and the mentor files it. It isn\'t a punishment, it\'s how the club learns and how we keep permission to fly on campus.'],
      steps:[
        { t:'When and where',   d:'date, time, place' },
        { t:'Who',              d:'pilot, spotter, anyone involved or hurt' },
        { t:'What',             d:'in order, plainly, no blame' },
        { t:'Damage',           d:'to people, to gear, to anything else' },
        { t:'Photos',           d:'the aircraft, the place, the pack if it was the pack' },
        { t:'What would have prevented it', d:'one honest sentence' }
      ],
      tip:'A report that says "I clipped the bleachers and cracked a prop" is worth more to the club than a year of perfect flights, so tell the mentor.' }
  ]
},
{
  id:'gs-emg-05', mod:'EVT', ord:80, title:'Scenario drill', mins:2, kind:'read',
  cards:[
    { h:'Three scenarios, pick the response', tab:'Drill',
      p:['Read each one as if it\'s happening. Then answer the three checks below - they\'re the drill.'],
      cols:{ tone:'vs', ha:'Scenario', hb:'First move',
        a:['Goggles go to snow 20 m out','Smoke from the charging table','A student walks onto the pad mid-flight'],
        b:['Hover, say VIDEO OUT, spotter calls','FIRE, everyone back, leave it in the bag','LAND - now, not after the gap'] } }
  ],
  check:[
    { q:'Video drops to black 50 ft out. The spotter can see the quad. What do you do first?',
      opts:['Pull the goggles off and look for it','Hover and say VIDEO OUT','Disarm immediately','Full throttle up to get signal back'],
      a:1, why:'Hover and hand the calls to the spotter. Disarming 50 ft out is a crash, and climbing blind near people is worse.' },
    { q:'A pack in the LiPo bag starts smoking. Best action?',
      opts:['Open the bag and pull the pack out to the floor','Throw a jacket over the bag','Move people back and leave it in the bag','Carry the bag outside'],
      a:2, why:'The bag is the containment. Opening it, covering it or carrying it all put a person next to a fire that\'s about to flare.' },
    { q:'After a crash that broke a prop and dented a wall, what gets written?',
      opts:['Nothing, no one was hurt','A note in the group chat','An incident report, same day, through the mentor on site','A report only if the wall owner complains'],
      a:2, why:'A crash with damage is an incident, whatever got damaged. Tell the mentor on site, who files the report the same day, plainly, with photos.' }
  ]
},
{
  id:'gs-evt-01', mod:'EVT', ord:10, title:'The flight zone', mins:2, kind:'read',
  cards:[
    { h:'Draw the box before the battery goes in', tab:'The box',
      p:['At a game, a dance or a rally the club doesn\'t just fly "around". It flies inside a <b>zone</b> that was agreed, marked and briefed before anyone powered up, and nobody is in the zone unless they\'re crew or have agreed to be in the shot.'],
      facts:[
        { n:'LINE', l:'a rope, cones or tape between crew and crowd', c:'rust' },
        { n:'25 ft', l:'minimum from the line to any flight path', c:'amber' },
        { n:'PAD', l:'one take-off spot, marked, facing away from people', c:'sky' },
        { n:'OUT', l:'an abort direction that\'s always empty', c:'green' }
      ],
      art:'ceiling', cap:'crew inside, crowd outside, nothing above the crowd' },
    { h:'Who stands where', tab:'Positions',
      p:['The pilot stands where the spotter can touch their shoulder. The spotter stands where they can see the whole zone and the crowd line. Batteries, chargers and spare quads live on a table <b>behind</b> the pilot, never in the zone.'],
      cols:{ tone:'dd', ha:'In the zone', hb:'Never in the zone',
        a:['The aircraft','A marked pad','Gates or props for the shot'],
        b:['Spectators, even "just one"','The charging table','A second pilot\'s quad, powered'] },
      tip:'If the organizer wants the drone closer to the crowd than the line allows, ask the mentor on site. If the answer is no, the shot changes.' }
  ]
},
{
  id:'gs-evt-02', mod:'EVT', ord:20, title:'Briefing bystanders', mins:2, kind:'read',
  cards:[
    { h:'Thirty seconds, out loud', tab:'The brief',
      p:['Before the first flight, the spotter briefs whoever is near the line: organizers, the nearest spectators, the photographer. It\'s short, friendly and specific.'],
      steps:[
        { t:'"We are flying a drone in this box for the next ten minutes"', d:'point at the line' },
        { t:'"Please stay behind the tape"', d:'and don\'t walk toward it, even for a photo' },
        { t:'"If I say LAND, we\'re landing"', d:'nothing is wrong, it\'s just the rule' },
        { t:'"Questions? Ask me, not the pilot"', d:'the pilot is in goggles and can\'t hear you' }
      ],
      art:'threeJobs', cap:'the spotter talks. the pilot flies.' },
    { h:'People who don\'t listen', tab:'When it goes wrong',
      p:['Someone will step over the line - a kid, a photographer, a coach with a question. The response is the same one from Safe Flight: the pilot <b>lands</b>, the spotter walks the person back, and the flight resumes when the zone is clear.'],
      note:'Don\'t argue with someone inside the zone while the drone is up. Land first, everything else can wait four seconds.' }
  ]
},
{
  id:'gs-evt-03', mod:'EVT', ord:30, title:'Pilot and spotter call-outs', mins:2, kind:'read',
  cards:[
    { h:'The same two calls, louder', tab:'Calls',
      p:['TAKEOFF and LANDING - the two calls from Safe Flight - at an event, said loudly enough for the crew table to hear over a crowd. Plus the calls the crew owns.'],
      steps:[
        { t:'"CLEAR"',      d:'spotter: the zone is empty, you may arm' },
        { t:'"PERSON"',     d:'spotter: someone is near or over the line - pilot holds or lands' },
        { t:'"LAND LAND LAND"', d:'anyone: the flight ends now, no questions' },
        { t:'"BATTERY"',    d:'pilot: thirty seconds left, coming home' }
      ],
      art:'callouts', cap:'words, not hand signals - the pilot can\'t see you' },
    { h:'The handover', tab:'Handover',
      p:['Two pilots sharing a zone swap on the ground, never in the air. LANDING from the first, props stopped, pack out, CLEAR from the spotter, then TAKEOFF from the second. One aircraft in the zone at a time unless the event was planned as a race with its own gates and marshals.'],
      tip:'Practice the calls at the field until they\'re boring. At a rally there\'ll be a thousand people and a PA system, and the only thing that cuts through that\'s habit.' }
  ]
},
{
  id:'gs-evt-quiz', mod:'EVT', ord:90, title:'Event Ops quiz', mins:4, kind:'quiz', pool:'EVT',
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works', art:'checkride', cap:'ten questions, eighty to pass',
      p:['The airspace check, the zone, the brief, the calls and the handover, plus failsafe, flyaway, fire and the incident report. <b>80 to pass</b>, then a mentor watches you set up and run a real flight zone to sign the badge off. Unlimited retakes, best score kept.'] }
  ]
},
/* ============================ FAA EVENT EXAM (2026-10-26, reworked 2026-10-27) ===
   Micah: an in-depth FAA test before Event Pilot. 2026-10-27: the focus is
   the FAA's drone rules in general, as they apply to what the club does -
   not stadiums. Knowledge badge on the Tier 2 path, so the Event Pilot
   checkpoint needs it. 2026-12-01 (Micah): "event's and races don't need a
   part 107 ... it's just a more in depth 25 question quiz": no event needs a
   Part 107 certificate, and the quiz is twenty-five questions (qn). Part 107
   stays in the lessons as the FAA's full rulebook.
   Facts: 14 CFR Part 107 (107.7, .9, .12, .15, .17, .19, .23, .25, .27, .29,
   .31, .33, .35, .37, .39, .49, .51, .65, .145), the Remote ID and
   registration rules, AMA FPV racing recommendations (540-E). */
{
  id:'gs-faa-01', mod:'FAA', ord:10, title:'Part 107: who\'s in command', mins:3, kind:'read',
  cards:[
    { h:'Two sets of FAA rules', tab:'Part 107',
      p:['Flying for fun uses the FAA\'s recreational rules and TRUST. <b>Part 107</b> is the FAA\'s full rulebook for small drones, flown by a pilot with a Remote Pilot Certificate. Club events and races don\'t need a Part 107 certificate. This exam uses Part 107 to go deeper into the FAA\'s rules than TRUST does.'],
      cols:{ tone:'vs', ha:'Recreational (TRUST)', hb:'Part 107',
        a:['Purely for your own enjoyment','TRUST certificate','A club safety code'],
        b:['Commercial flying','A Remote Pilot Certificate in charge','Every rule in this course'] } },
    { h:'The remote pilot in command', tab:'The RPIC',
      p:['Every Part 107 flight has one <b>remote pilot in command</b> (RPIC) with a <b>Remote Pilot Certificate</b>. The RPIC is responsible for the whole flight and has the final say on it.'],
      facts:[
        { n:'16+', l:'minimum age for the certificate', c:'sky' },
        { n:'TEST', l:'the FAA knowledge test, at a testing center' },
        { n:'24 mo', l:'free online recurrent training, every 24 calendar months', c:'amber' },
        { n:'ON YOU', l:'show it to the FAA or police when asked', c:'rust' }
      ] },
    { h:'Flying without a certificate', tab:'Supervised',
      p:['Someone without a certificate may be on the sticks only under the <b>direct supervision</b> of a certificated RPIC who can <b>immediately take control</b>. Standing nearby isn\'t enough: the RPIC needs a way to take over, right now.'],
      steps:[
        { t:'Name the RPIC', d:'before the flight, with their certificate' },
        { t:'Takeover',  d:'agreed and tested: how the RPIC takes control at once' },
        { t:'Approved', d:'Mr. Burr\'s form, 24 h ahead, answered yes' }
      ],
      note:'If nobody can say who the RPIC is, it doesn\'t fly.' },
    { h:'Eyes on the aircraft', tab:'Line of sight',
      p:['Part 107 needs the aircraft in <b>visual line of sight</b> the whole flight, seen with plain eyes (glasses are fine, binoculars and a video feed aren\'t). In goggles you can\'t see it, so a <b>visual observer</b> stands beside you, watches the aircraft and talks to you.'],
      cols:{ tone:'dd', ha:'Counts', hb:'Doesn\'t count',
        a:['A spotter beside you, eyes on the quad','The RPIC watching it directly','Glasses or contacts'],
        b:['A friend watching the goggle feed','The OSD or a phone screen','Binoculars'] },
      tip:'One pilot, one aircraft. Part 107 doesn\'t let anyone fly two at once.' },
    { h:'Indoors is different', tab:'Indoors',
      p:['The FAA\'s rules cover the airspace outside. A flight <b>fully inside a building</b>, like the hallway course or the IC, isn\'t under them. Step outside, even into a netted course, and every rule here applies.'] }
  ]
},
{
  id:'gs-faa-02', mod:'FAA', ord:20, title:'The limits, the airspace and the aircraft', mins:3, kind:'read',
  cards:[
    { h:'The hard limits', tab:'Limits',
      p:['These hold on every Part 107 flight. The club flies well inside them.'],
      facts:[
        { n:'400 ft', l:'above the ground, the ceiling', c:'rust' },
        { n:'100 mph', l:'top groundspeed' },
        { n:'3 SM', l:'visibility from where you stand', c:'sky' },
        { n:'500 / 2,000', l:'feet below and sideways from clouds', c:'amber' }
      ],
      art:'ceiling', cap:'the shelf you fly under' },
    { h:'Airspace: check it every time', tab:'Airspace',
      p:['Brophy sits just outside Sky Harbor\'s Class B. Controlled airspace needs an <b>authorization</b> (LAANC, through an app, often in seconds) before takeoff. <b>Temporary Flight Restrictions</b> pop up for fires, police scenes, VIP visits and big sporting events, and no certificate gets you into one.'],
      steps:[
        { t:'Morning of', d:'check the spot in B4UFLY or a LAANC app' },
        { t:'On site',    d:'check again before the first flight' },
        { t:'Controlled', d:'LAANC authorization, at or under its altitude' },
        { t:'TFR',        d:'don\'t fly inside it' }
      ] },
    { h:'The aircraft', tab:'Aircraft',
      p:['Under Part 107 <b>every</b> drone is registered, whatever it weighs, the Meteor included. The registration number goes on the outside, and the drone broadcasts <b>Remote ID</b> (built in, or a broadcast module).'],
      facts:[
        { n:'ALL', l:'registered under Part 107, any weight', c:'rust' },
        { n:'OUTSIDE', l:'the number, readable' },
        { n:'RID', l:'Remote ID broadcasting', c:'sky' },
        { n:'< 55 lb', l:'Part 107\'s limit for the aircraft', c:'green' }
      ] },
    { h:'Give way, and night', tab:'Night',
      p:['Give way to <b>every</b> crewed aircraft, always: if a helicopter shows up, land and stay landed. Night and twilight flying is allowed with <b>anti-collision lights visible for 3 statute miles</b>, which is why the Cinebot\'s LEDs are on and checked before a night game.'],
      facts:[
        { n:'GIVE WAY', l:'to every crewed aircraft', c:'amber' },
        { n:'3 SM', l:'anti-collision lights at night', c:'sky' },
        { n:'LAND', l:'when police, fire or a medical helicopter arrives', c:'rust' }
      ] }
  ]
},
{
  id:'gs-faa-03', mod:'FAA', ord:30, title:'People, preflight and reporting', mins:3, kind:'read',
  cards:[
    { h:'Not over people', tab:'People',
      p:['Part 107 allows flight over people only in narrow categories set by weight, exposed props and Remote ID, and flying over a crowd is stricter still. The club\'s default is <b>no flight over people</b>. The exceptions are crew, or people who agreed if the drone fits one of those categories, and the mentor on site decides. The AMA\'s race setbacks keep spectators 25 ft back.'],
      cols:{ tone:'dd', ha:'OK', hb:'Never',
        a:['Over the empty, agreed zone','Beside the crowd line, outside the setback','Near crew who know it\'s up'],
        b:['Over the stands or any crowd','Over moving cars or a filling parking lot','Between the crowd and the field'] },
      tip:'Part 107 also limits flying over moving vehicles and flying from one. The club does neither.' },
    { h:'The preflight is a rule', tab:'Preflight',
      p:['Part 107 makes the RPIC check the <b>area</b>, <b>brief everyone</b> involved and check the <b>aircraft</b> before flight. That\'s the zone walk, the brief and the tech check, written into federal rules.'],
      steps:[
        { t:'The area',   d:'people, obstacles, weather, the airspace' },
        { t:'The brief',  d:'crew and bystanders know the plan and the calls' },
        { t:'The link',   d:'control and video working, failsafe tested props-off' },
        { t:'The aircraft', d:'props, battery strap, enough charge for the flight' }
      ],
      art:'callouts', cap:'brief the crew before anything arms' },
    { h:'Fit to fly', tab:'Fitness',
      p:['Part 107 bars flying with a condition that would affect safe flight, and alcohol within <b>8 hours</b> or at <b>0.04</b> or above. Careless or reckless flying, or dropping anything that could hurt someone, is also against the rules.'],
      cols:{ tone:'dd', ha:'Fly', hb:'Don\'t fly',
        a:['Rested, fed, feeling normal','You know this drone\'s failsafe','Time to do it properly'],
        b:['On medicine that makes you drowsy','Sick, or too tired to drive','Rushed, or pushed into it'] } },
    { h:'When something goes wrong', tab:'Reporting',
      p:['The RPIC reports to the FAA <b>within 10 days</b> if a flight causes a serious injury or someone loses consciousness, or damages property (not the drone) costing more than <b>$500</b>. Every time, tell the mentor on site the same day, and the mentor files the club\'s incident report.'],
      facts:[
        { n:'10 days', l:'to report to the FAA', c:'rust' },
        { n:'$500', l:'property damage that must be reported', c:'amber' },
        { n:'SAME DAY', l:'the club\'s incident report', c:'sky' }
      ] }
  ]
},
{
  id:'gs-faa-04', mod:'FAA', ord:40, title:'Race day and game day', mins:3, kind:'read',
  cards:[
    { h:'How a race is run', tab:'Race day',
      p:['Races everywhere run on the same habits. Learn them once and any race day makes sense.'],
      steps:[
        { t:'Race director', d:'one person runs the course; their call is final' },
        { t:'Frequencies',   d:'a channel per pilot, written down before anyone powers up' },
        { t:'Pilot area',    d:'pilots fly from behind the net, a spotter beside each one' },
        { t:'Arm',           d:'on the start pad only; disarm before you touch it' },
        { t:'Crash',         d:'disarm at once; nobody walks out until the director calls the course cold' }
      ],
      art:'callouts', cap:'one voice runs the course' },
    { h:'Pits and tech check', tab:'Pits',
      p:['Before a quad flies at any event it passes a <b>tech check</b>: failsafe tested props-off, props tight and undamaged, battery strapped, the right video channel and power. In the pits props come off whenever it\'s plugged in, and video transmitters stay off or on the lowest power, so they can\'t knock out someone flying.'],
      facts:[
        { n:'25 mW', l:'a typical race video power limit', c:'sky' },
        { n:'PROPS', l:'off on the bench', c:'rust' },
        { n:'TECH', l:'every quad, every event', c:'green' }
      ] },
    { h:'Flying a game', tab:'Game day',
      p:['At a game the drone is a guest. The athletic director decides when and where it flies, and an official\'s word ends a flight on the spot.'],
      cols:{ tone:'dd', ha:'Do', hb:'Don\'t',
        a:['Agree flying windows with the AD: pre-game, halftime, after the final whistle','Stay over the agreed, empty area','Land the moment an official or the AD asks'],
        b:['Fly over the field during live play','Fly over the stands or between the crowd and the field','Chase a player for a shot'] } },
    { h:'Sportsmanship', tab:'Sportsmanship',
      steps:[
        { t:'Your channel only', d:'never power up on someone else\'s' },
        { t:'Fair lines',       d:'don\'t block another pilot on purpose' },
        { t:'Call your crash',  d:'loudly, so the director knows' },
        { t:'Take the ruling',  d:'argue later, calmly, with the director' },
        { t:'Help reset',       d:'gates, cones and the course belong to everyone' }
      ],
      tip:'The fastest way to get the club invited back is to be the easiest crew at the event to work with.' }
  ]
},
{
  id:'gs-faa-quiz', mod:'FAA', ord:90, title:'FAA Event Exam', mins:10, kind:'quiz', pool:'FAA', qn:25,
  cards:[
    { h:'Twenty-five questions. Twenty to pass.', tab:'How it works',
      p:['Twenty-five questions from the FAA Event pool, reshuffled every time: Part 107 and the RPIC, line of sight, the limits, airspace, the aircraft, people, the preflight, fitness, reporting, race day and game day. <b>80 to pass</b> earns the badge, and the Event Pilot checkpoint needs it. Unlimited retakes, best score kept.'] }
  ]
},
/* ======================= THE VIDEO QUIZZES (2026-11-25) =================
   One quiz lesson per badge video, pools from brophy-fpv-videos/videos/
   <badge>/quiz.json. Ten questions, 80 to pass. On a witnessed badge
   (signoff module) passing records the score only: the checkride, the
   recording or the mentor's sign-off still earns the badge. */
{
  id:'gs-bfi-quiz', mod:'BFI', ord:90, title:'Betaflight Intro quiz', mins:4, kind:'quiz', pool:'BFI', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Betaflight Intro pool, reshuffled every time. <b>80 to pass</b> earns the badge on the spot, no sign-off needed. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-fly-quiz', mod:'FLY', ord:120, title:'Sim Flight quiz', mins:4, kind:'quiz', pool:'FLY', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Sim Flight pool, reshuffled every time. <b>80 to pass</b>, then record your minute in Liftoff or Liftoff: Micro Drones on a sim and a mentor passes the clip. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-los-quiz', mod:'LOS', ord:90, title:'Line of Sight quiz', mins:4, kind:'quiz', pool:'LOS', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Line of Sight pool, reshuffled every time. <b>80 to pass</b>. The badge itself comes from a mentor watching your checkride. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-met-quiz', mod:'MET', ord:90, title:'Meteor 75 Pro Certification quiz', mins:4, kind:'quiz', pool:'MET', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Meteor 75 Pro Certification pool, reshuffled every time. <b>80 to pass</b>. The badge itself comes from a mentor watching your checkride. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-fdx-quiz', mod:'FDX', ord:90, title:'Field Diagnostics quiz', mins:4, kind:'quiz', pool:'FDX', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Field Diagnostics pool, reshuffled every time. <b>80 to pass</b> earns the badge on the spot, no sign-off needed. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-frs-quiz', mod:'FRS', ord:90, title:'Freestyle Flight quiz', mins:4, kind:'quiz', pool:'FRS', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Freestyle Flight pool, reshuffled every time. <b>80 to pass</b>. The badge itself comes from a mentor watching your checkride. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-pav-quiz', mod:'PAV', ord:90, title:'Pavo 20 Pro Flight quiz', mins:4, kind:'quiz', pool:'PAV', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Pavo 20 Pro Flight pool, reshuffled every time. <b>80 to pass</b>. The badge itself comes from a mentor watching your checkride. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-cin-quiz', mod:'CIN', ord:90, title:'Cinematography quiz', mins:4, kind:'quiz', pool:'CIN', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Cinematography pool, reshuffled every time. <b>80 to pass</b>, then shoot a clip at a real event and send its Drive link. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-ind-quiz', mod:'IND', ord:90, title:'Indoor Proximity quiz', mins:4, kind:'quiz', pool:'IND', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Indoor Proximity pool, reshuffled every time. <b>80 to pass</b>. The badge itself comes from a mentor watching your checkride. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-rac-quiz', mod:'RAC', ord:90, title:'Racing quiz', mins:4, kind:'quiz', pool:'RAC', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Racing pool, reshuffled every time. <b>80 to pass</b>. The badge itself comes from a mentor watching your checkride. Unlimited retakes, and your best score is kept.'] }
  ]
},
{
  id:'gs-evp-quiz', mod:'EVP', ord:90, title:'Event Pilot quiz', mins:4, kind:'quiz', pool:'EVP', qn:10,
  cards:[
    { h:'Ten questions. Eight to pass.', tab:'How it works',
      p:['Ten questions from the Event Pilot pool, reshuffled every time. <b>80 to pass</b>, then fly a school event with a spotter and a mentor signs it off. Unlimited retakes, and your best score is kept.'] }
  ]
}
];

/* ---------------------------------------------------------------------------
   CHECKRIDE POOL
   Sixteen are drawn per attempt, weighted so every module is represented.
   'mod' is used for that weighting - keep it accurate when adding questions.
   --------------------------------------------------------------------------- */
var GS_QUIZ = [
/* --- SAF / BAT / airspace (EVT since 2026-10-07) - from the old M1 --- */
{ mod:'RAD', q:'Your goggles show no picture from the quad you just powered up. Most likely cause?',
  opts:['The battery is low','The air unit is bound to a different set of goggles','The props are on backwards','The quad is too far away'], a:1,
  why:'Digital units stay bound to the last goggles that paired with them. On a shared fleet, "no picture on the bench" is almost always somebody else\'s binding.' },
{ mod:'RAD', q:'You\'re shooting a clip for Best of Brophy that the editor will color-grade. Which recording setting?',
  opts:['Normal, so it looks finished','D-log, the flat profile','The lowest resolution to save card space','It doesn\'t matter, grading fixes anything'], a:1,
  why:'D-log keeps more light and shadow for the grade. Normal looks done straight away but can\'t be pushed as far.' },
{ mod:'RAD', q:'Outdoors on a bright day the footage looks jittery and over-sharp. What goes on the lens?',
  opts:['A wider lens','An ND filter','Nothing, raise the frame rate','A polarizer only'], a:1,
  why:'An ND filter is sunglasses for the camera: it lets the shutter slow down so motion blurs naturally.' },
{ mod:'RAD', q:'What do a radio control link and visible light have in common?',
  opts:['Nothing - radio is a kind of sound','Both are electromagnetic waves moving at the speed of light','Both need air to travel through','Both are stopped by glass'], a:1,
  why:'Radio, the video link and light are all electromagnetic waves. Only the frequency, and so the wavelength, is different.' },
{ mod:'RAD', q:'Why does 5.8 GHz video break up behind a tree when 900 MHz control doesn\'t?',
  opts:['5.8 GHz is limited to less power by law','Its shorter wavelength is soaked up more easily by leaves and water','Trees only block digital video','900 MHz bends around everything'], a:1,
  why:'Higher frequency means a shorter wave: more data, but leaves, walls and people stop it. Lower frequencies get through.' },
{ mod:'SAF', q:'Somebody walks into the flying area while you\'re up. What do you do?',
  opts:['Fly around them and keep going','Hover in place until they leave','Land','Climb above them'], a:2,
  why:'You land. Flying around a person keeps a moving aircraft near them, and hovering just makes the decision later.' },
{ mod:'SAF', q:'When may somebody walk downrange?',
  opts:['When the aircraft looks like it has landed','Once it\'s on the ground and the props have stopped','When the pilot takes their goggles off','As soon as it touches the ground'], a:1,
  why:'Down, props stopped, then walk. Props are still turning for a while after touchdown, and anything you infer from a distance is a guess.' },
{ mod:'SAF', q:'Your pre-flight check finds a cracked prop on a club drone. What do you do?',
  opts:['Fly it gently','Report it to a mentor before you fly','Fly it, then mention it at check-in','Swap it yourself and say nothing'], a:1,
  why:'Inspect before you fly and report any defect to a mentor first. Starting the flight says the gear was fine - after that, the damage is yours.' },
/* --- permission to fly (2026-10-16: the school's condition on the grant) --- */
{ mod:'SAF', q:'You passed your Meteor 75 Pro Certification yesterday. May you fly the Meteor on the field after school today?',
  opts:['Yes - the badge is your permission','Only if a mentor is standing next to you','Only if you\'re certified, filed the school\'s flight request form 24 hours ahead and got a yes','Yes, anything under 250 g is fine'], a:2,
  why:'A checkpoint says you can fly. Permission for each campus flight comes from the school\'s flight request form on Flight Clearance, filed a day ahead by a certified pilot and answered with a yes.' },
{ mod:'SAF', q:'How far ahead must a flight request on the school\'s form be filed?',
  opts:['Right before you arm','The same morning','At least 24 hours before the flight','A week before'], a:2,
  why:'24 hours, so the school can answer before you fly.' },
{ mod:'SAF', q:'You hold the Brophy Drone Certification and the school approved a flight of YOUR OWN drone. Who spots?',
  opts:['Nobody - certified pilots fly alone','Anyone you name on the form who keeps eyes on the aircraft the whole flight','Only a mentor','The faculty member who approved it, in person'], a:1,
  why:'Your own drone: any spotter, named on the form, eyes on the aircraft the whole battery. A club drone is different: a mentor is present for the whole session.' },
{ mod:'SAF', q:'Your request was approved for the whoop on the lower field at 3:30. It\'s pouring. Can you fly the hallway at 3:30 instead?',
  opts:['Yes, the time is the same','Yes, a whoop is a whoop','No - that\'s a new request','Yes, if your spotter agrees'], a:2,
  why:'Approval is for the flight as filed: time, place and aircraft. A different place is a new request, and 24 hours is 24 hours.' },
{ mod:'EVT', q:'Your aircraft weighs 620 g with the battery in. What does the FAA need?',
  opts:['Nothing, it\'s under 1 kg','It registered, with the number visible outside','A Part 107 certificate regardless of purpose','A LAANC authorization for every flight'], a:1,
  why:'250 g and up gets registered, with the registration marked on the outside where you can read it without tools.' },
{ mod:'BAT', q:'A pack was in a hard crash ten minutes ago and looks fine. What now?',
  opts:['Charge it, it looks fine','Fly it again to use it up','Watch it for half an hour before it goes near a charger','Straight in the household bin'], a:2,
  why:'Crash damage inside a cell can start a fire minutes later. It gets watched for half an hour, somewhere it can\'t hurt anything, before it goes anywhere near a charger.' },
{ mod:'EVT', q:'A crewed helicopter comes low over the field. What is the priority?',
  opts:['Hold position so it can see you','Land or descend immediately and give way','Climb to be more visible','Continue, they must give way to you'], a:1,
  why:'You always give way to crewed aircraft, immediately. They very likely can\'t see you and could not dodge if they did.' },
{ mod:'BAT', q:'A 6S pack reads 25.2 V. What state is it in?',
  opts:['Storage charge','Fully charged','Land-now','Over-discharged'], a:1,
  why:'25.2 divided by 6 is 4.20 V per cell, which is full. Storage would be 22.8 V.' },
{ mod:'BAT', q:'A 3S pack reads 10.5 V at rest. What now?',
  opts:['Normal, fly it','Land-now territory - charge it, don\'t fly it','Perfect storage charge','It\'s ruined, bin it'], a:1,
  why:'10.5 over 3 is 3.50 V a cell - the land-now number. Not ruined, but it doesn\'t fly again before charging.' },
{ mod:'BAT', q:'How much current can a 1300 mAh 75C pack deliver?',
  opts:['about 9.75 A','about 97.5 A','about 975 A','about 75 A'], a:1,
  why:'1300 divided by 1000 is 1.3 Ah, times 75C is 97.5 A.' },
{ mod:'ELC', q:'You want to roll to the right. Which motors speed up?',
  opts:['The two on the right','The two on the left','The two at the back','One diagonal pair'], a:1,
  why:'More thrust on the left tips the aircraft to the right. Same logic as pitch, rotated ninety degrees.' },
{ mod:'ELC', q:'Why do diagonal props spin in the same direction as each other?',
  opts:['So the motors wear evenly','So the twisting forces cancel and it doesn\'t spin on its own','So all four props can be identical','To reduce noise'], a:1,
  why:'Each spinning prop tries to twist the airframe the opposite way. Pairing them off cancels it, and deliberately unbalancing it\'s how yaw works.' },
{ mod:'ELC', q:'A motor is too hot to hold right after landing. Most likely?',
  opts:['Normal for brushless motors','A bent shaft, a dry bearing, or something wound round it','The battery C rating is too high','The ESC is undersized for the pack'], a:1,
  why:'Warm is normal, too-hot-to-hold isn\'t. It means something is binding, and it\'ll get worse.' },
{ mod:'RAD', q:'The receiver stops hearing the transmitter. What happens?',
  opts:['Nothing, it keeps its last input','Failsafe runs - whatever that drone is set up to do','It always flies home','It switches to angle mode'], a:1,
  why:'Failsafe is set per drone. Know what the one you\'re flying does before you take off.' },
{ mod:'ELC', q:'Which part is designed to break in a crash?',
  opts:['The frame arms','The flight controller','The motors','The ESCs'], a:0,
  why:'Arms snap on purpose. They are the cheapest part on the aircraft and they break instead of the expensive ones.' },
{ mod:'RAD', q:'Your goggles show heavy static that clears as you fly back toward yourself. Which system, and what does it tell you?',
  opts:['Digital, and the link is about to cut','Analog, and you\'re at the edge of range - turn back','Digital, and the antenna is mismatched','Analog, and the VTX is failing'], a:1,
  why:'That gradual grain-to-snow slide is analog. It\'s a distance gauge, and it\'s telling you this is as far as you go.' },
{ mod:'RAD', q:'A digital link goes from a perfect picture to a frozen block of pixels to black. What is the lesson?',
  opts:['The goggles are faulty','Digital gives almost no warning, so watch link quality instead','Digital has more range than analog','You should raise the VTX power'], a:1,
  why:'Compressed video is fine until it\'s not. With no gradient to read, the number in the OSD is your only early warning.' },
{ mod:'RAD', q:'Two pilots power up on the same 5.8 GHz channel. What do they see?',
  opts:['They take turns, both pictures flicker','Both pictures tear each other apart and neither can fly','The stronger transmitter wins cleanly','Nothing changes if they\'re far apart'], a:1,
  why:'Video transmitters don\'t share a frequency. Both feeds are destroyed, and anyone in goggles is blind.' },
{ mod:'RAD', q:'Why does Raceband exist?',
  opts:['It\'s legal in more countries','Its channels are spaced further apart, so more pilots can fly at once','It has lower latency','It carries more power'], a:1,
  why:'The other bands pack channels too close together to run several aircraft simultaneously. R spreads them out.' },
{ mod:'RAD', q:'What must never happen to a video transmitter?',
  opts:['Being run at 25 mW','Being powered up with no antenna fitted','Being used on Raceband','Being mounted near the flight controller'], a:1,
  why:'With no antenna the output reflects back into the amplifier and cooks it within seconds. Antenna first, battery second.' },
{ mod:'RAD', q:'Your VTX antenna is RHCP. What goes on the goggles?',
  opts:['LHCP, so they complement each other','RHCP - handedness must match','Either, it makes no difference','A linear antenna'], a:1,
  why:'Mismatched handedness throws away most of the signal before you even take off.' },
{ mod:'RAD', q:'What does a diversity receiver actually do?',
  opts:['Doubles the transmit power','Runs two receivers with different antennas and plays whichever picture is better','Receives two channels at once','Splits the video to two pairs of goggles'], a:1,
  why:'Two receivers, usually an omni and a patch, and the goggles switch between them frame by frame.' },
{ mod:'RAD', q:'Same distance, but the aircraft is low over grass instead of high up, and the video is much worse. Why?',
  opts:['Ground effect from the props','The ground and everything on it\'s in the signal path','Cold air absorbs 5.8 GHz','The VTX heats up near the ground'], a:1,
  why:'Height is the cheapest range upgrade there is, because it clears the path.' },
{ mod:'FLY', q:'In Mode 2, what is the left stick left and right?',
  opts:['Roll','Yaw','Pitch','Trim'], a:1,
  why:'Left stick: throttle up and down, yaw left and right. Roll is the right stick.' },
{ mod:'FLY', q:'Which channel does NOT spring back to center?',
  opts:['Roll','Pitch','Yaw','Throttle'], a:3,
  why:'Throttle stays where you put it, because that\'s the one setting you want held.' },
{ mod:'FLY', q:'You center the sticks in acro mode while banked over. What happens?',
  opts:['It levels itself','It stops rotating but stays banked over','It continues rolling','It drops to angle mode'], a:1,
  why:'In acro mode the stick commands rotation speed. Center means "stop rotating", not "return to level".' },
{ mod:'FLY', q:'You center the sticks in angle mode while banked over. What happens?',
  opts:['It stays banked','It returns to level by itself','It keeps rolling','It descends'], a:1,
  why:'In angle mode the stick asks for a lean angle. Zero stick means zero lean, so it levels.' },
{ mod:'FLY', q:'Which mode can fly inverted?',
  opts:['Angle','Acro','Both','Neither'], a:1,
  why:'Angle mode has a hard lean limit, so it can\'t go past it. Every flip and roll in FPV is acro mode.' },
{ mod:'FLY', q:'What is the sign of a beginner on the throttle?',
  opts:['Holding a constant mid-throttle','Large, late, on-off corrections','Using the throttle trim','Flying in angle mode'], a:1,
  why:'Full-nothing-full is the beginner sawtooth. Good throttle work is small, early and continuous.' },
{ mod:'FLY', q:'Best way to hold a hover?',
  opts:['Set the throttle exactly right and leave it','Constant small corrections, made early','Large corrections when it drifts far enough to see','Switch to angle mode and let go'], a:1,
  why:'A hover is kept, not set. The aircraft is always leaving it and you\'re always putting it back.' },
{ mod:'FLY', q:'The aircraft is 100 ft out with the nose pointed at you. You push the right stick left. Which way does it go?',
  opts:['To your left','To your right','Straight toward you','It yaws left'], a:1,
  why:'Nose-in reverses roll. Its left is your right, so it tracks to your right.' },
{ mod:'FLY', q:'Nose pointing away from you. Push the right stick left. Which way?',
  opts:['To your left','To your right','Toward you','Away from you'], a:0,
  why:'Nose away is the easy case: the aircraft and you agree, so left is left.' },
{ mod:'FLY', q:'Why practice nose-in deliberately instead of avoiding it?',
  opts:['It looks better','It\'s the only way it stops being a calculation','It uses less battery','It\'s required for Part 107'], a:1,
  why:'The trick of imagining yourself in the aircraft works, slowly. Slowly is no use at speed. Repetition is what makes it instant.' },
{ mod:'SAF', q:'You clip a wall with a club drone. Nothing looks broken. What now?',
  opts:['Keep flying, no harm done','Report it to a mentor at once, even with no visible damage','Mention it if someone asks','Check it over yourself after the session'], a:1,
  why:'Every crash, damage or incident goes to a mentor at once, even with no visible damage. Hidden cracks and bent shafts show up on the next flight.' },
{ mod:'SAF', q:'Who may fly a drone on Brophy property?',
  opts:['Anyone with their own drone','Club members only','Anyone who holds the Brophy Drone Certification and has a yes from the school for that flight','Anyone with a TRUST certificate'], a:2,
  why:'Club member or not, club drone or your own: the certification first, then a request for each flight, filed at least 24 hours ahead and answered with a yes. The one exception is the Meteor 75 Pro Certification checkride, flown with TRUST, Safe Flight and the Pilot Agreement and a mentor watching, because passing it fills your Drone Portfolio. It still needs a yes.' },
{ mod:'SAF', q:'Your aircraft is about to leave the ground. What do you say?',
  opts:['Nothing - the spotter can see it','"TAKEOFF", out loud','A thumbs-up','"CLEAR"'], a:1,
  why:'Four calls, every flight: ARMING before you flip the arm switch, TAKEOFF as you leave the ground, LANDING before you descend, DISARMED when the motors are off. Out loud, for your spotter and everyone near you.' },
{ mod:'SAF', q:'A pilot has ticked every prerequisite for the Meteor 75 Pro Certification and holds FAA TRUST, Safe Flight and the signed Pilot Agreement. What may they fly?',
  opts:['Anything in the club case','The Meteor 75, for their checkpoint flight with a mentor','The Pavo 20 Pro at an event','Nothing until an officer signs a form'], a:1,
  why:'Those open the checkpoint: a first real Meteor flight with a mentor watching, filed on the school\'s flight request form a day ahead like any campus flight. Pass it and you\'re Tier 1, and the Meteor goes in your Drone Portfolio; the Pavo checkpoint opens Tier 2.' },
{ mod:'SAF', q:'Your spotter says "LAND" while you\'re halfway through a line. You:',
  opts:['Finish the line, then land','Ask why over the noise','Land now','Hover and wait for a mentor to confirm'], a:2,
  why:'"LAND" means land - from your spotter, a mentor or a faculty member. Now. The reason comes after the props stop.' },
{ mod:'SAF', q:'How do you carry a quad from the bench to the pad?',
  opts:['Armed, at idle','Battery in, powered up','Powered off, or the battery out','Props off'], a:2,
  why:'Off or unplugged to move it. A powered-up quad with a battery in is one switch away from spinning.' },
{ mod:'SAF', q:'Flying in goggles with no spotter is:',
  opts:['Fine if the area is clear','Fine for short flights','Not allowed - a visual observer is required','Fine indoors'], a:2,
  why:'Goggles mean you can\'t see the aircraft. A spotter watching it\'s a legal requirement and a club rule.' },
{ mod:'SAF', q:'Where do batteries live while people are flying?',
  opts:['In a pocket, so they stay warm','On the charging table, charging','In their box or bag','Plugged into the spare quad, ready'], a:2,
  why:'Packs live in their box or bag. Charging happens with someone watching, on a hard surface.' },
{ mod:'SAF', q:'What is the highest the club flies?',
  opts:['As high as the video holds','400 ft','1000 ft','Wherever the spotter can still hear you'], a:1,
  why:'Nothing above 400 ft, and always where your spotter can see it.' },
{ mod:'SAF', q:'When may you fly over people?',
  opts:['Never, no exceptions','When they have given consent, or a mentor has given you special permission','When you\'re higher than 50 ft','When you\'re flying fast'], a:1,
  why:'Don\'t fly over people. The exceptions are people who know the drone is up and have agreed to it, or special permission from a mentor.' },
{ mod:'SAF', q:'You aren\'t sure whether something is allowed. What is the rule?',
  opts:['If nobody says no, it\'s fine','Ask first','Try it once and see','Check the website later'], a:1,
  why:'Not being sure is your answer. Ask a mentor before you do it.' },
/* --- Go / No-Go (2026-12-01, Micah: the sorting drill is "just a part of the quiz"): the
   drill's scenarios (gs-panels.js SCENARIOS, lesson gs-saf-03) as questions. FLY = nothing
   needs to change; NOT YET = one thing changes first. --- */
{ mod:'SAF', q:'Before a flight you find a pack in the bag visibly swollen, the wrap tight and domed. You:',
  opts:['Fly it, since it\'s fully charged','Swap to a good pack, and that one never flies again','Fly one short battery on it, then retire it','Balance-charge it, then fly it'], a:1,
  why:'Not yet: swap the pack, then go. A puffed cell has already vented gas inside itself.' },
{ mod:'SAF', q:'You\'re about to fly a whoop outside, and the flags on the field are moving in a steady breeze. You:',
  opts:['Fly, but stay low','Wait for it to drop, or ask a mentor if it\'s fine for what you\'re flying','Fly, a breeze is good practice','Fly with the wind behind you'], a:1,
  why:'A steady breeze is not yet for a whoop. Wait for it to drop, or ask a mentor.' },
{ mod:'SAF', q:'Two pilots are flying on Raceband R1 and R5. You\'re set to R8. Fly, or not yet?',
  opts:['Fly: your nearest neighbor is 111 MHz away','Not yet: three pilots can never share the air','Not yet: switch to R5 to match them','Not yet: wait until one of them lands'], a:0,
  why:'R8 is 5917 MHz, R5 is 5806 and R1 is 5658. Your nearest neighbor is 111 MHz away, which is plenty. Go.' },
{ mod:'SAF', q:'Your pack is charged, the props are clean, your spotter is ready and the area is clear. You:',
  opts:['Call TAKEOFF and go','Check everything again first','Wait for a mentor to say go','Fly the sim first'], a:0,
  why:'Nothing needs to change. Part of the pre-flight is being able to say "this is fine" and mean it.' },
{ mod:'SAF', q:'One of your props has a small nick out of the trailing edge. You:',
  opts:['Fly, a small nick doesn\'t matter','Swap the prop, then fly','Fly gently and swap it afterwards','Sand the nick smooth, then fly'], a:1,
  why:'Two minutes to swap it, rather than fly a vibration into your gyro. Then go.' },
{ mod:'SAF', q:'Before takeoff, somebody starts walking a dog across the flying area. You:',
  opts:['Take off and fly around them','Wait until they\'re out of the area, then go','Take off and climb above them','Take off, they\'ll be gone in a minute'], a:1,
  why:'You don\'t fly over people, and you don\'t launch while someone is in the area.' },
{ mod:'SAF', q:'Another pilot has just landed and is walking out to collect their quad. You:',
  opts:['Take off, you\'re on a different channel','Wait until they\'re back, then go','Take off and stay on the other side','Take off low and slow'], a:1,
  why:'Nobody flies while somebody is out there.' },
{ mod:'SAF', q:'An aircraft you don\'t recognize is circling low over the field. You:',
  opts:['Fly, but stay under 100 ft','Wait on the ground until it has gone','Fly up for a closer look','Fly, it can see you'], a:1,
  why:'Crewed aircraft always get the air.' },
{ mod:'SAF', q:'Your goggles have fogged and you can see about half the picture. You:',
  opts:['Fly, half is enough to hover','Wipe them, then go','Fly slowly until they clear','Lift them and fly by eye'], a:1,
  why:'Flying on half a picture is how people fly into whatever was in the other half.' },
/* ---- Spotter (2026-10-10) ---- */
{ mod:'SPT', q:'Your pilot is in goggles. What are you watching?',
  opts:['The video feed over their shoulder','The aircraft itself, the whole battery','Your phone, for the timer','The pilot\'s hands'], a:1,
  why:'The pilot sees the camera; you watch the aircraft itself, the whole battery.' },
{ mod:'SPT', q:'Somebody starts walking into the flying area. What do you call?',
  opts:['Nothing, the pilot can see them','"PERSON" - and the pilot lands','"Watch out" once they\'re close','You walk over and talk to them first'], a:1,
  why:'Call it early and short: "PERSON". The pilot lands; the flight goes again once the area is clear.' },
{ mod:'SPT', q:'You lose sight of the aircraft behind a tree. What now?',
  opts:['Say nothing and hope it comes back','Say "I lost it" at once','Walk toward the tree','Tell the pilot after they land'], a:1,
  why:'Say it at once. The pilot climbs or comes back toward you until you can see it again.' },
{ mod:'SPT', q:'Who checks that flying at this spot is allowed today?',
  opts:['The spotter, with an airspace app','A mentor - they know the FAA rules','Nobody, the club field is always fine','The pilot, from the goggles'], a:1,
  why:'A mentor checks the rules for the spot. You check the field: people, pets, cars, trees, wires.' },
{ mod:'SPT', q:'Which of these is part of the spotter\'s check before the battery goes in?',
  opts:['Agreeing where the pad is and which way is "away"','Flashing the firmware','Charging the next pack','Picking the music for the video'], a:0,
  why:'Ask a mentor, look around, agree the pad and "away", check props, strap and goggles.' },
{ mod:'SPT', q:'When may somebody walk out to pick up the aircraft?',
  opts:['When it looks like it has landed','Once it\'s on the ground and the props have stopped','When the pilot stands up','When the props slow down'], a:1,
  why:'Nobody walks out until it\'s down with the props stopped. Props keep turning for a moment after touchdown.' },
{ mod:'SPT', q:'You don\'t like something - you aren\'t even sure what. Can you call LAND?',
  opts:['Only with a good reason','Yes - you never need a reason','Only a mentor can call LAND','Only if the battery is low'], a:1,
  why:'Saying LAND is never wrong. A flight can always go again.' },
{ mod:'SPT', q:'You need to leave in the middle of a flight. What happens?',
  opts:['The pilot keeps flying until the battery runs out','The pilot lands - nobody flies goggles without a spotter','You leave quietly','You hand your phone to the pilot'], a:1,
  why:'A goggle flight needs a spotter. If you go, the pilot lands - unless someone else takes over the job.' },
{ mod:'SPT', q:'The aircraft is drifting up and away, getting hard to see. What do you call?',
  opts:['"HIGH" or "FAR"','"PERSON"','"LANDING"','Nothing yet'], a:0,
  why:'Call "HIGH" or "FAR" before it leaves your sight or gets near 400 ft.' },
{ mod:'SPT', q:'What does a good call sound like?',
  opts:['A full sentence, so nothing is missed','Short, loud and early: "Person left"','A hand signal','A quiet word so you don\'t distract the pilot'], a:1,
  why:'Short words, loud and early. The pilot can\'t see you, so words, not hand signals.' },
{ mod:'BAT', q:'What is the 1C charge current for a 1300 mAh pack?',
  opts:['13 A','1.3 A','0.13 A','130 A'], a:1,
  why:'Capacity in amp-hours is the 1C rate: 1300 mAh = 1.3 Ah = 1.3 A.' },
{ mod:'BAT', q:'A pack you won\'t fly for a week should be left at:',
  opts:['4.20 V per cell, full','3.80-3.85 V per cell, storage','3.50 V per cell, landing voltage','Whatever it landed at'], a:1,
  why:'Storage voltage, within a day of flying. Full or flat for days is how packs die early.' },
{ mod:'BAT', q:'Why does the balance lead go in for every charge?',
  opts:['It charges faster','So the charger can keep every cell at the same voltage','It\'s only needed the first time','So the charger can read the capacity'], a:1,
  why:'Cells drift apart. The balance lead lets the charger hold them within millivolts of each other; a cell left behind is a cell that will fail.' },
{ mod:'BAT', q:'A pack is slightly puffed but still holds a charge. What now?',
  opts:['Fly it gently','Store it at storage voltage and watch it','Retire it: tape, discharge, hand in','Charge it at half rate'], a:2,
  why:'Any swelling means the chemistry is breaking down. It never gets charged again.' },
{ mod:'BAT', q:'A LiPo on the charging table catches fire. First move?',
  opts:['Pick up the bag and run outside','Throw a jacket over it','Everyone back, upwind','Pour water directly on the pack from close up'], a:2,
  why:'People back first. Then cool from arm\'s length if you can. Never carry a burning pack and never smother it - it makes its own oxygen.' },
{ mod:'BAT', q:'How is a dead pack disposed of?',
  opts:['In the bin, taped','Fully discharged, taped, handed to a mentor','Burned outside','Left in the LiPo bag indefinitely'], a:1,
  why:'Discharge fully, tape the connector, hand it in for the battery drop-off. Not in the bin, and never punctured.' },
{ mod:'ELC', q:'What do the numbers in a "2207" motor mean?',
  opts:['22 mm stator width, 7 mm stator height','2200 KV, 7 poles','22 A, 7 V','2.2 inch prop, 7 pitch'], a:0,
  why:'Stator width and height in millimeters. Bigger stator, bigger prop.' },
{ mod:'ELC', q:'A 6S build of a 5-inch frame uses, compared with a 4S build:',
  opts:['Higher KV motors','Lower KV motors','The same KV, a bigger ESC','Smaller props'], a:1,
  why:'Motor speed is KV × volts. More cells means more volts, so the same prop speed needs lower KV.' },
{ mod:'ELC', q:'A motor can draw 35 A at full throttle. Which ESC?',
  opts:['30 A, it\'ll rarely be full throttle','35 A exactly','45 A or more','Any ESC - the battery limits current'], a:2,
  why:'The ESC rating must exceed the motor\'s real draw with margin. An ESC at its limit cooks.' },
{ mod:'ELC', q:'Which pack can supply four motors drawing 30 A each?',
  opts:['1300 mAh 50C','850 mAh 100C','1300 mAh 100C','450 mAh 75C'], a:2,
  why:'Four × 30 A = 120 A. 1300 mAh × 100C = 130 A, with a little margin. 1300 × 50C is 65 A; 850 × 100C is 85 A; 450 × 75C is 34 A.' },
{ mod:'ELC', q:'What decides the motor size for a new frame?',
  opts:['The battery you own','The prop size the frame takes','The flight controller','The camera weight'], a:1,
  why:'Start from the prop. It fixes the motor size, which fixes the current, which fixes the ESC and the pack.' },
{ mod:'ELC', q:'Why does the Meteor 75 use a 1S battery and 20 000 KV motors?',
  opts:['1S is safer indoors','A 40 mm prop needs very high rpm, and 1S keeps the quad under 30 g','Higher KV is always better','Because whoops can\'t use ESCs'], a:1,
  why:'A tiny prop moves little air per turn, so it needs rpm; one cell at 4.2 V with 20 000 KV gets there, and the pack weighs 8 g.' },
{ mod:'RAD', q:'Which band carries control on the club\'s ELRS radios?',
  opts:['5.8 GHz','2.4 GHz','900 MHz only','1.3 GHz'], a:1,
  why:'Club receivers are ELRS 2.4 GHz. Video is on 5.8 GHz. 900 MHz is the long-range option for big outdoor events.' },
{ mod:'RAD', q:'What does raising the ELRS packet rate from 100 Hz to 500 Hz do?',
  opts:['More range, more latency','Less latency, less range','No change in flight, only in telemetry','Lets two radios share one receiver'], a:1,
  why:'More packets a second means your sticks arrive sooner, but each packet has less power behind it, so range and interference margin drop.' },
{ mod:'RAD', q:'What is the bind phrase for?',
  opts:['Encrypting the video feed','Deciding which receivers answer to your radio','Setting the channel for the VTX','Naming the quad on the OSD'], a:1,
  why:'A receiver flashed with your bind phrase binds to your radio automatically. The club uses one phrase on every club receiver.' },
{ mod:'RAD', q:'How do you test failsafe?',
  opts:['Fly far away until it triggers','Props off, arm, switch the radio off, watch what it does','Unplug the receiver in flight','Read the Betaflight tab and trust it'], a:1,
  why:'On the bench, props off, radio off. It should do what its failsafe is set to, and the OSD should say FAILSAFE.' },
{ mod:'RAD', q:'Your link quality drops to 55 % flying near the crowd at the rally. You:',
  opts:['Keep going, the picture looks fine','Fly back toward yourself and land','Switch to a higher packet rate in flight','Climb for a better signal'], a:1,
  why:'LQ is the early warning. Come home while you still have control; the picture is the last thing to go, not the first.' },
{ mod:'EVT', q:'Which of these must every club pilot complete before flying a real drone?',
  opts:['Part 107','TRUST','A LAANC authorization','Drone registration'], a:1,
  why:'TRUST is the free recreational test, required of every recreational flyer. Part 107 is the commercial license; LAANC and registration depend on where and what you fly.' },
{ mod:'EVT', q:'What is LAANC?',
  opts:['A drone registration number','Near-instant authorization to fly in controlled airspace up to the grid ceiling','The app that shows airspace','A no-fly zone'], a:1,
  why:'LAANC is the system that grants recreational and 107 pilots authorization in controlled airspace, through apps like Aloft and AirHub.' },
{ mod:'EVT', q:'What is the outdoor ceiling at Brophy?',
  opts:['0 ft - campus is inside Sky Harbor\'s Class B','400 ft - campus is just outside Sky Harbor\'s Class B','100 ft, by school rule','There\'s no ceiling'], a:1,
  why:'Brophy is just outside the orange Class B grid on B4UFLY, in uncontrolled airspace: 400 ft, no LAANC needed. A few blocks south, inside the grid, the grid ceiling applies - so it still gets checked.' },
{ mod:'EVT', q:'Do FAA airspace rules apply to the rally race in the gym?',
  opts:['Yes, the FAA covers every building','No - indoors isn\'t FAA airspace','Only above 100 ft','Only if the doors are open'], a:1,
  why:'Enclosed spaces aren\'t airspace. The club rules still apply in full.' },
{ mod:'EVT', q:'Goggles go black 60 ft out. Spotter can see the quad. First move?',
  opts:['Disarm','Hover and say VIDEO OUT','Climb to full height','Pull the goggles off and look'], a:1,
  why:'Hover, hand the calls to the spotter, come home on their calls. Disarming 60 ft out is a crash.' },
{ mod:'EVT', q:'The quad stops responding but is still flying. What do you try first?',
  opts:['Run after it','Switch the radio off and on','Shout at the spotter to catch it','Nothing - wait for failsafe'], a:1,
  why:'A radio power cycle forces a reconnect and fixes most "not responding" cases. Say it out loud so everyone looks up.' },
{ mod:'EVT', q:'A pack in the LiPo bag is smoking. Best response?',
  opts:['Open the bag to check','Carry the bag outside','Everyone back, leave it in the bag, cool from arm\'s length','Smother it with a towel'], a:2,
  why:'The bag is the containment. Opening, carrying or covering it puts a person next to a fire that\'s about to flare.' },
{ mod:'EVT', q:'A spectator gets a prop cut. Order of actions?',
  opts:['Report, then first aid','Disarm everything, pressure on the cut, get an adult, then the report','Keep flying, the spotter handles it','Photograph it first'], a:1,
  why:'Every quad on the ground, person first, adult next, paperwork last - but the same day.' },
{ mod:'EVT', q:'Which of these needs an incident report?',
  opts:['A crash that broke a prop and dented a wall','A clean landing after lost video','A pack that reached storage voltage','A spotter calling PERSON'], a:0,
  why:'A crash with damage, any injury, any fire, a flyaway or a complaint: a written report the same day, filed by the mentor on site.' },
{ mod:'EVT', q:'Where does the incident report go?',
  opts:['The group chat','The mentor on site, the same day: the mentor files it','The kiosk','Nowhere, unless someone asks'], a:1,
  why:'Tell the mentor on site the same day, and the mentor files the written report. It\'s how the club keeps its permission to fly on campus.' },
{ mod:'EVT', q:'After a pack fire has burned out, when may someone touch what is left?',
  opts:['As soon as the flames stop','After it has cooled for an hour','After it has been doused','Immediately, with gloves'], a:1,
  why:'Cells next to the one that burned can still go. An hour, untouched.' },
{ mod:'EVT', q:'The failsafe test: props off, armed, radio switched off - and the quad doesn\'t do what its failsafe is set to. The quad:',
  opts:['Flies, but only line of sight','Flies if the pilot is careful','Doesn\'t fly until it\'s fixed','Flies at the field but not at events'], a:2,
  why:'No failsafe, no flight. There isn\'t a careful enough.' },
{ mod:'EVT', q:'What separates the crew from the crowd at an event?',
  opts:['The spotter\'s voice','A rope, cones or tape line','Nothing - the pilot keeps distance','The organizer'], a:1,
  why:'A physical line that people can see. The flight path stays at least 25 feet inside it.' },
{ mod:'EVT', q:'The organizer asks for the drone to pass right over the front row. You:',
  opts:['Do it once, slowly','Do it with a spotter','Not by default: only over crew or people who agreed, and the mentor on site decides - otherwise change the shot','Do it at the end'], a:2,
  why:'Not over people by default. The exceptions are crew, or people who have agreed, and the mentor on site decides. A front row that hasn\'t agreed is a no, so the shot changes.' },
{ mod:'EVT', q:'Where does the charging table go?',
  opts:['In the flight zone, near the pad','Behind the pilot, outside the zone','At the crowd line so spectators can see','Wherever there\'s a socket'], a:1,
  why:'Behind the pilot, outside the zone. Nothing powered but the aircraft inside the box.' },
{ mod:'EVT', q:'Who gives the brief to the people near the line?',
  opts:['The pilot','The spotter','The organizer','Nobody - the tape is enough'], a:1,
  why:'The spotter talks; the pilot is in goggles and can\'t hear questions. Thirty seconds, out loud, before the first flight.' },
{ mod:'EVT', q:'A photographer steps over the tape for a better angle mid-flight. The pilot:',
  opts:['Keeps flying away from them','Lands','Asks the spotter to decide','Hovers until they leave'], a:1,
  why:'Land. The spotter walks the person back. The flight resumes when the zone is clear.' },
{ mod:'EVT', q:'What does "CLEAR" from the spotter mean?',
  opts:['The battery is charged','The zone is empty, the pilot may arm','The flight is over','The video is clear'], a:1,
  why:'CLEAR is the spotter\'s permission to arm. Without it the pilot waits.' },
{ mod:'EVT', q:'Who may call "LAND LAND LAND"?',
  opts:['Only the moderator','Only the spotter','Anyone','Only the pilot'], a:2,
  why:'Anyone who sees a problem ends the flight. No questions until the props stop.' },
{ mod:'EVT', q:'Two pilots share a zone. How do they swap?',
  opts:['Second pilot takes off as the first lands','First lands, props stopped, packs out, CLEAR, then the second takes off','Both fly, one high one low','The spotter decides in the air'], a:1,
  why:'One aircraft in the zone at a time. Swap on the ground, through the calls.' },
{ mod:'EVT', q:'Before power-up at an event with three pilots, what is agreed first?',
  opts:['Who flies longest','Video channels, one per pilot, written down','Who holds the goggles','The music'], a:1,
  why:'Control links share; video doesn\'t. Channels agreed and written before anyone powers up.' },
{ mod:'EVT', q:'What does the pilot call with thirty seconds of battery left?',
  opts:['LANDING','BATTERY','PERSON','CLEAR'], a:1,
  why:'BATTERY tells the spotter the quad is coming home now, before the LANDING call.' }
,
/* --- FAA Event Exam (2026-10-26, reworked 2026-10-27 around Part 107): twenty-five drawn per attempt
   since 2026-12-01, when the event-flights-are-Part-107 questions were rewritten (events don't need it) --- */
{ mod:'FAA', q:'Do you need a Part 107 certificate to fly at a club event or race?',
  opts:['Yes, for every event flight','No, club events and races don\'t need one','Only for races','Only after dark'], a:1,
  why:'Club events and races don\'t need a Part 107 certificate. This exam still covers Part 107, the FAA\'s full rulebook for small drones.' },
{ mod:'FAA', q:'A clip for the school\'s Instagram, nobody paid. Which rules?',
  opts:['Recreational, there\'s no money','Part 107','None, it\'s a school','TRUST only'], a:1,
  why:'Purpose decides, not money. A flight for the school isn\'t purely for fun.' },
{ mod:'FAA', q:'What does the remote pilot in command (RPIC) need?',
  opts:['A TRUST certificate','A Remote Pilot Certificate from the FAA knowledge test, age 16 or over','A parent\'s permission slip','AMA membership'], a:1,
  why:'The certificate is the license. The RPIC is responsible for the whole flight and has the final say.' },
{ mod:'FAA', q:'How often does a certificated pilot do the recurrent training?',
  opts:['Never, it lasts forever','Every 24 calendar months, free online','Every year at a testing center','Only after an accident'], a:1,
  why:'The recurrent training keeps the certificate current: every 24 calendar months.' },
{ mod:'FAA', q:'A pilot without a certificate wants to fly a Part 107 flight. When can they?',
  opts:['Never','Under the direct supervision of a certificated RPIC who can immediately take control','If an RPIC is somewhere nearby','If they\'ve passed TRUST'], a:1,
  why:'Direct supervision, and the RPIC has to be able to take over right away. Nearby isn\'t enough.' },
{ mod:'FAA', q:'An FAA inspector or a police officer asks for your certificate. You:',
  opts:['Refuse, it\'s private','Show it - you\'re required to have it on you and show it when asked','Say you\'ll email it next week','Land and leave'], a:1,
  why:'The RPIC carries the certificate and shows it on request.' },
{ mod:'FAA', q:'Who has the final say on whether a Part 107 flight goes ahead?',
  opts:['The fastest pilot','The RPIC','The crowd','Whoever owns the drone'], a:1,
  why:'The RPIC is directly responsible for the flight and has final authority over it.' },
{ mod:'FAA', q:'You fly in goggles under Part 107. Who keeps the aircraft in line of sight?',
  opts:['Nobody, under 100 ft','A visual observer beside you, eyes on the aircraft, talking to you','A friend watching the goggle feed','The OSD'], a:1,
  why:'Someone has to see the aircraft itself. A video feed isn\'t line of sight.' },
{ mod:'FAA', q:'Which of these counts as visual line of sight?',
  opts:['Watching through binoculars','Watching the feed on a phone','Seeing it with your own eyes, glasses on','Following it on the OSD map'], a:2,
  why:'Plain eyes, glasses and contacts allowed. Binoculars and screens don\'t count.' },
{ mod:'FAA', q:'Can one pilot fly two drones at once under Part 107?',
  opts:['Yes, if both are small','No - one person, one aircraft at a time','Yes, with a spotter','Yes, indoors only'], a:1,
  why:'Nobody may fly, or act as RPIC or observer for, more than one aircraft at a time.' },
{ mod:'FAA', q:'The hallway course, fully inside the building. Do the FAA\'s rules apply?',
  opts:['Yes, all of Part 107','No - flights fully inside a building aren\'t under them, the club\'s rules still are','Only the 400 ft limit','Only Remote ID'], a:1,
  why:'The FAA rules cover the airspace outside. Step outside, even into a net, and they all apply.' },
{ mod:'FAA', q:'What\'s the Part 107 ceiling in open airspace?',
  opts:['200 ft','400 ft above the ground','1,000 ft','No limit with a spotter'], a:1,
  why:'400 ft above ground level. The club flies far below it.' },
{ mod:'FAA', q:'Part 107\'s top groundspeed is:',
  opts:['50 mph','100 mph','150 mph','No limit'], a:1,
  why:'100 mph (87 knots). A race quad can beat it, which is one reason event courses are tight.' },
{ mod:'FAA', q:'What visibility does Part 107 need from where you stand?',
  opts:['1 statute mile','3 statute miles','5 statute miles','Whatever you can see'], a:1,
  why:'3 statute miles, and you stay 500 ft below and 2,000 ft sideways from clouds.' },
{ mod:'FAA', q:'Before flying in controlled airspace, you need:',
  opts:['Nothing under 100 ft','An authorization, such as LAANC through an app','A phone call to the tower afterwards','A louder spotter'], a:1,
  why:'Authorization comes before takeoff, and you stay at or under the altitude it grants.' },
{ mod:'FAA', q:'B4UFLY shows a TFR over your field. You hold a Part 107 certificate. You:',
  opts:['Fly, the certificate overrides it','Fly under 200 ft','Don\'t fly inside it','Fly with the camera off'], a:2,
  why:'A Temporary Flight Restriction applies to everyone. No certificate gets you in.' },
{ mod:'FAA', q:'When do you check the airspace for an event?',
  opts:['Once, when the club first flew there','The morning of, and again on site before the first flight','Only if it\'s near an airport','After the flight'], a:1,
  why:'TFRs appear on short notice. Check every time, not last week.' },
{ mod:'FAA', q:'Under Part 107, which drones must be registered?',
  opts:['Only those over 250 g','Every one, whatever it weighs','Only the club\'s','Only ones with cameras'], a:1,
  why:'The 250 g line is for fun flying. Under Part 107 the Meteor gets registered too.' },
{ mod:'FAA', q:'A registered drone at an event also needs:',
  opts:['Nothing else','Its registration number on the outside and Remote ID broadcasting','A name sticker only','A paper logbook taped to it'], a:1,
  why:'Number on the outside, and Remote ID built in or from a broadcast module.' },
{ mod:'FAA', q:'A medical helicopter comes in to land next to your flight. You:',
  opts:['Keep filming, it\'s great footage','Land at once and stay landed','Climb out of its way','Hover still until it leaves'], a:1,
  why:'Give way to every crewed aircraft. Near emergency response, land and stay down.' },
{ mod:'FAA', q:'A night game under Part 107. What does the drone need?',
  opts:['Nothing extra','Anti-collision lights visible for 3 statute miles','A white headlight','A spotter with a flashlight'], a:1,
  why:'Anti-collision lighting visible for 3 statute miles, at night and in twilight.' },
{ mod:'FAA', q:'The best shot at a rally passes over the front row of the stands for two seconds. You:',
  opts:['Take it, two seconds is nothing','Take it lower so it\'s quieter','Change the shot - by default nothing flies over people','Ask the front row to duck'], a:2,
  why:'Part 107 allows it only in narrow categories. The club\'s default is no flight over people; the exceptions are crew, or people who agreed if the drone fits a category, and the mentor on site decides. The front row is neither, so the shot changes.' },
{ mod:'FAA', q:'The parking lot is filling up before kickoff. A shot over it?',
  opts:['Great establishing shot, take it','No - Part 107 limits flying over moving vehicles, and the club stays off the lot','Fine if you fly higher','Fine with a spotter'], a:1,
  why:'Moving cars aren\'t in the zone, and a drone over them can cause a crash.' },
{ mod:'FAA', q:'Part 107\'s preflight duty for the RPIC includes:',
  opts:['Only charging the battery','Checking the area, briefing everyone involved and checking the aircraft and its link','Posting on social media','Nothing, it\'s optional'], a:1,
  why:'The zone walk, the brief and the tech check are federal rules, not just club habits.' },
{ mod:'FAA', q:'Fit to fly - which one is a no-go?',
  opts:['You ate lunch an hour ago','You took allergy medicine that makes you drowsy','You flew the sim this morning','You\'re wearing a jacket'], a:1,
  why:'Part 107 bars flying with any condition that affects safe flight. Check yourself like you check the drone.' },
{ mod:'FAA', q:'A Part 107 flight breaks a parent\'s car mirror, $650 to fix. Nobody is hurt. What happens?',
  opts:['Nothing, nobody was hurt','The RPIC reports it to the FAA within 10 days, and the club report goes in the same day','Only the parent needs to know','Report it within a year'], a:1,
  why:'Property damage over $500, or a serious injury, is reported to the FAA within 10 days.' },
{ mod:'FAA', q:'On race day, who has the final call on the course?',
  opts:['The fastest pilot','The race director','Whoever is spotting','The crowd'], a:1,
  why:'One voice runs the course. Take the ruling, argue later and calmly.' },
{ mod:'FAA', q:'In the pits, your quad\'s video transmitter should be:',
  opts:['On at full power to check the picture','Off, or on the lowest power, so it can\'t knock out someone flying','On any free-looking channel','On with the antenna removed'], a:1,
  why:'A video transmitter in the pits can wipe out a racing pilot\'s picture. And never power one without its antenna.' },
{ mod:'FAA', q:'A quad crashes on the course mid-heat. What happens?',
  opts:['Its pilot runs out to grab it','The pilot disarms at once; nobody walks out until the director calls the course cold','Wait ten seconds, then go','The others keep racing while someone fetches it'], a:1,
  why:'Disarm first. The course is still hot while other quads are flying.' },
{ mod:'FAA', q:'At a football game, when may the drone fly over the field?',
  opts:['During live play, for the best shots','Only in windows agreed with the athletic director - pre-game, halftime, after the final whistle - over an empty area','Whenever the crowd cheers','Any time, it\'s our school'], a:1,
  why:'The AD decides when and where. Never over the field during live play.' },
{ mod:'FAA', q:'A referee waves at you to bring the drone down. You:',
  opts:['Finish the shot first','Land now and talk afterwards','Check with the AD first','Climb out of the way'], a:1,
  why:'An official\'s word ends a flight on the spot. The drone is a guest.' },
/* --- 2026-11-25: the video quizzes (brophy-fpv-videos/videos/<badge>/quiz.json).
   Sim Flight's pool (FLY) is ten of the old flight-prep questions plus the
   three below; the five old FLY questions on losing orientation left the pool,
   because Line of Sight's own pool (LOS) asks the same things. --- */
{ mod:'BFI', q:'What is Betaflight?',
  opts:['Flight controller software: reads sticks and sensors, sets the motors','Goggles software that records the video feed and shows it on screen','Radio firmware that turns your stick moves into a signal for the drone','A simulator on the kiosk for practising before you fly a real drone'], a:0,
  why:'Betaflight runs on the flight controller. It takes your sticks from the receiver, checks the gyro thousands of times a second, and sets all four motors to close the gap. Betaflight Configurator is the computer app you change its settings with.' },
{ mod:'BFI', q:'You\'re about to plug a drone into a computer to use Betaflight. How should it be set up?',
  opts:['Props on, battery in, USB plugged in','Props off, battery in, USB plugged in','Props off, battery out, USB only','Props on, battery out, USB only'], a:2,
  why:'When you plug in: props off, battery out, USB only. The battery goes in only for the motor test in the Motors tab, and the props stay off even then: a prop on a bench finds fingers.' },
{ mod:'BFI', q:'You plug the drone in, but no port shows up in Betaflight Configurator. Most likely cause?',
  opts:['A charge-only USB cable with no data wires','The battery is out, so the board has no power','The radio is off, so the board isn\'t awake yet','The drone has to be armed before it can connect'], a:0,
  why:'Battery out is exactly right on the bench, and the radio and arming have nothing to do with connecting. A charge-only cable has no data wires, so swap it.' },
{ mod:'BFI', q:'In the Setup tab you tip the drone nose down and the 3D model tips nose up. What do you do?',
  opts:['Fly it anyway: the 3D model is only a rough preview','Recalibrate the accelerometer on a flat table, then fly','Swap the props around until the model tips the right way','Don\'t fly it: the orientation is wrong, so tell a mentor'], a:3,
  why:'The model copies the real drone. If it moves the wrong way, the board orientation is set wrong, and that drone doesn\'t fly until a mentor fixes it.' },
{ mod:'BFI', q:'How should the drone sit when you press Calibrate Accelerometer?',
  opts:['Held level in your hand, as still as you can','Flat and still on a level table, hands off','Propped at the angle it leans at in fast flight','Tilted in each direction while it calibrates'], a:1,
  why:'Whatever position it\'s in when you press the button becomes level. A hand or a slope saves a tilt.' },
{ mod:'BFI', q:'The accelerometer was calibrated on a slope. What will you notice?',
  opts:['Its motors spin the wrong way, so it flips on takeoff','It drifts in angle mode, and the goggles horizon is crooked','It loses its bind and has to pair with the radio again','The Receiver tab bars move when you push the wrong stick'], a:1,
  why:'Angle mode and the goggles horizon both use the accelerometer to find level, so the slope became level: it drifts all flight in angle mode and the horizon sits crooked.' },
{ mod:'BFI', q:'A club Meteor won\'t pair with a club radio. What does the plug-unplug method do?',
  opts:['Puts the receiver in bind mode so it can pair with the radio','Resets Betaflight to factory defaults so it can start over','Recalibrates the gyro and accelerometer so it stops drifting','Tests the failsafe by cutting the radio link three times'], a:0,
  why:'Power the receiver up three times in a row, quickly, and leave it on the third time: the receiver light changes to show bind mode. Start bind on the radio and wait for a solid light.' },
{ mod:'BFI', q:'In the Receiver tab you push the roll stick right and the pitch bar moves. What does that mean?',
  opts:['That\'s normal, because roll and pitch share one bar on most radios','The accelerometer needs calibrating again on a flat table first','The channels are mapped wrong: no flying until a mentor fixes it','The radio\'s battery is low, so its channels are drifting around'], a:2,
  why:'Each stick should move only its own bar. The wrong bar moving means the channels are mapped wrong, and the drone doesn\'t fly until a mentor fixes it.' },
{ mod:'BFI', q:'In the Modes tab, how do you prove the arm switch is set up?',
  opts:['Flip it and watch the marker slide into the arm range','Push the throttle up and listen for the motors to beep','Spin a motor in the Motors tab and see if it responds','Flip it and check for a green light on the receiver'], a:0,
  why:'The marker shows where the switch is right now. When it\'s inside the arm range, the range lights up. On the bench it lights red, not green, because it won\'t arm while the Configurator is connected.' },
{ mod:'BFI', q:'Angle mode is switched off. How does Betaflight fly?',
  opts:['It levels itself as soon as you let go of the sticks','It refuses to take off until angle mode is back on','In acro mode: let go and it holds its angle','It holds its height and position like a camera drone'], a:2,
  why:'Angle mode levels itself when you let go. With angle off, Betaflight flies in acro mode, and it holds whatever angle you left it at.' },
{ mod:'BFI', q:'What must be true before you raise a slider in the Motors tab?',
  opts:['Props on, battery in, so you can see which way they spin','Props off, battery out: USB alone powers the motors','Props off, battery in, and the props-removed switch on','Props off, battery in, and the arm switch flipped on'], a:2,
  why:'The Motors tab spins motors without arming. Props stay off. USB alone can\'t spin the motors, so the battery goes in, and the props-removed switch confirms the props are off.' },
{ mod:'BFI', q:'In Betaflight\'s motor numbering, where is motor 1?',
  opts:['Front left','Front right','Rear left','Rear right'], a:3,
  why:'Motor 1 rear right, 2 front right, 3 rear left, 4 front left. Each one should spin in the direction the Motors tab diagram shows.' },
{ mod:'BFI', q:'You flip the arm switch and nothing happens. Where does Betaflight tell you why?',
  opts:['The list of arming disable flags in the Setup tab','The motor sliders and warnings in the Motors tab','The channel bars and values in the Receiver tab','The receiver LED, which blinks a code for each fault'], a:0,
  why:'The Setup tab lists every reason it\'s refusing to arm. Fix each one, disconnect the Configurator, flip the arm switch off, then arm.' },
{ mod:'BFI', q:'The arming disable flags show RXLOSS. What do you check?',
  opts:['That the radio is on and bound to this drone','That the throttle stick is all the way down','That the drone is sitting flat and level','That the Configurator is disconnected first'], a:0,
  why:'RXLOSS means the flight controller can\'t hear the radio: it\'s off, or it isn\'t bound. Throttle, tilt and the Configurator each have their own flag.' },
{ mod:'BFI', q:'You moved the arm range in the Modes tab, clicked over to another tab, and now the change is gone. Why?',
  opts:['The battery was out, so the board couldn\'t store it','You didn\'t press Save before you left the tab','Changes only stick after you press Disconnect','The arm switch was on, so the board ignored it'], a:1,
  why:'Only calibration saves itself. Everything else counts only after you press Save at the bottom of the tab. If the board reboots, let it reconnect.' },
{ mod:'BFI', q:'In the Receiver tab you push the roll stick right. Only the roll bar moves, but it shrinks. What does that mean?',
  opts:['That\'s fine: only the roll bar moved, so the setup is right','The roll channel is reversed: no flying until a mentor fixes it','Normal: on most radios a bar shrinks when you push right','The accelerometer is off, so recalibrate it on a flat table'], a:1,
  why:'Every stick, pushed up or right, should grow its bar. A bar that moves the wrong way means that channel is reversed, and the drone would roll the opposite way to your stick. It doesn\'t fly until a mentor fixes it.' },
{ mod:'FLY', q:'Your Sim Flight recording is one minute, in one flight. What has to be in it?',
  opts:['An orbit around a gate, a Split-S, and three gaps without a crash','A flip, a roll, and a landing on the pad','Twenty seconds of steady hover in angle mode','Three clean race laps under the posted time'], a:0,
  why:'That is the Sim Flight standard: a clean orbit around a gate, a Split-S, and three gaps without a crash, all in the one recorded flight, in acro mode. The flying has to be smooth and natural: jerky flying won\'t earn the badge.' },
{ mod:'FLY', q:'How do you fly a Split-S?',
  opts:['Pull up into a half loop, then half-roll upright at the top and fly on, higher than you started','Half-roll to inverted with the throttle low, pull through a half loop, then throttle on, flying back the way you came','Yaw a slow 180 degrees in place at the same height, then pitch forward and fly back','Hold full throttle and pull back through a full loop until you are level where you started'], a:1,
  why:'A U-turn that spends height: roll inverted, pull through the bottom, throttle on. Enter with double the height you think you need, and if it feels wrong at the top, keep pulling.' },
{ mod:'FLY', q:'How is the Sim Flight badge earned?',
  opts:['It unlocks by itself once the kiosk logs five hours of sim time','The kiosk scores your recorded flight and awards the badge when you pass','You record one minute on the kiosk, and a mentor approves the clip in the club console','A mentor watches you fly the club Meteor 75 Pro in person'], a:2,
  why:'Pick Liftoff or Liftoff: Micro Drones on a sim, press Record in the menu at the bottom of the screen and fly one minute. The sim uploads the clip and a mentor approves it in the club console. About five hours of practice is suggested, not required, and hours alone never earn it.' },
{ mod:'LOS', q:'What does the Line of Sight badge ask you to fly?',
  opts:['A whoop in goggles, with a spotter watching it','A recorded sim lap in acro mode, at the kiosk','The Pavo 20 Pro in goggles, with a mentor beside you','A whoop in angle mode, no goggles, watched by eye'], a:3,
  why:'Line of Sight means no goggles: a whoop like the club\'s Meteor, in angle mode, flown by eye.' },
{ mod:'LOS', q:'Why does the club teach line-of-sight flying?',
  opts:['So you can still land if the video cuts','So you never need a spotter beside you','The FAA bans goggles for brand-new pilots','It makes your recorded footage smoother'], a:0,
  why:'If the video cuts, a whoop you can see is one you can still land. You still fly with a spotter, every flight.' },
{ mod:'LOS', q:'Which four boxes make up the Line of Sight checkride?',
  opts:['Head-height takeoff, 20-second steady hover, lap around a tree, smooth landing','Controlled takeoff, figure-eight through two gates, an orbit, landing on the pad','An orbit around a gate, a Split-S, three gaps in a row, then a landing','Takeoff, a 20-second hover in acro mode, a flip and a roll, landing'], a:0,
  why:'Takeoff to head height, a 20-second steady hover, a lap around a tree, a smooth landing. The figure-eight and orbit belong to the Meteor 75 Pro Certification, and angle mode can\'t flip.' },
{ mod:'LOS', q:'How is the Line of Sight checkride judged?',
  opts:['A mentor approves a one-minute clip you record at the kiosk','A mentor, in person: all four in one flight, two attempts a day','A mentor, in person: one box per flight, over several days','A mentor, in person: as many tries as you have batteries'], a:1,
  why:'A mentor who holds the badge watches in person. All four boxes in one flight, two attempts per day. The recorded clip is how Sim Flight is proved, not this badge.' },
{ mod:'LOS', q:'In angle mode, you let go of the right stick while the whoop is leaning. What happens?',
  opts:['It stays leaning','It keeps rolling','It levels itself','It drops straight down'], a:2,
  why:'In angle mode the stick asks for a lean angle. Let go and that\'s zero lean, so it levels itself. It can\'t flip.' },
{ mod:'LOS', q:'You\'re new to line of sight. Which way do you keep the nose pointed at first?',
  opts:['Away from you, so left is left','Toward you, so you can see the camera','Side-on, so you can judge the distance','It doesn\'t matter in angle mode'], a:0,
  why:'Nose away, the whoop\'s left and your left agree. Start there.' },
{ mod:'LOS', q:'The whoop is in front of you with its nose pointed at you. You push the right stick left. Which way does it go?',
  opts:['To your left','To your right','Straight toward you','It spins to the left'], a:1,
  why:'Roll means the whoop\'s left, not yours. Nose at you, its left is your right, and pitch is reversed too.' },
{ mod:'LOS', q:'You\'re flying and someone walks into the flying area. What do you do?',
  opts:['Fly around them','Land it straight away','Hover and wait for them','Climb above their heads'], a:1,
  why:'If someone walks in, you land. Don\'t fly around them or hover and wait, and don\'t fly over people unless they know the drone is up and have agreed to it.' },
{ mod:'LOS', q:'What is the best way to hold the 20-second hover?',
  opts:['Set the throttle once and leave it','Big corrections once you can see it drift','Constant small corrections, made early','Let go of the sticks and let angle mode hold it'], a:2,
  why:'A hover isn\'t set, it\'s kept. The whoop keeps drifting and you keep nudging it back: small and early beats big and late.' },
{ mod:'LOS', q:'Your hover bounces up and down: full throttle, nothing, full throttle. What is that?',
  opts:['A normal hover in angle mode','Throttle used like a switch','A sign the pack is full','Wind coming off the tree'], a:1,
  why:'That\'s the beginner sawtooth: throttle used like a switch. It burns the pack and makes the whoop unpredictable. Small, early corrections fix it.' },
{ mod:'LOS', q:'You\'ve lost orientation. What are the four recovery steps, in order?',
  opts:['Yaw, level, hold, go','Hold, yaw, level, go','Level, hold, yaw, go','Go, level, yaw, hold'], a:2,
  why:'LEVEL: center pitch and roll. HOLD: a little throttle for a slow climb, because height is thinking time. YAW slowly until the nose points away. Then GO.' },
{ mod:'LOS', q:'You can\'t get your orientation back and the whoop is drifting. Best option?',
  opts:['Keep guessing until it looks right','Full throttle to climb out of trouble','Yaw hard until it snaps into place','Throttle down, over grass, now'], a:3,
  why:'Grass costs props; guessing costs the whoop. Landing early has never cost anyone a drone.' },
{ mod:'LOS', q:'Later, flying in goggles, your video cuts out completely. What do you do?',
  opts:['Pull the goggles off and land by eye','Hold your last stick input and wait','Level, ease throttle down, let it land','Full throttle to climb until it\'s back'], a:2,
  why:'Don\'t rip the goggles off: you\'d lose every reference. Level, ease the throttle down, let it land.' },
{ mod:'LOS', q:'How must you watch the whoop for it to count as line of sight?',
  opts:['Through binoculars, for a closer look','With your own eyes, glasses or not','On a phone screen showing its video','Through a friend\'s goggle feed'], a:1,
  why:'Line of sight means your own eyes on the aircraft. Glasses and contacts are fine; binoculars and any screen or feed don\'t count.' },
{ mod:'LOS', q:'You passed Line of Sight. What does that give you?',
  opts:['Permission to fly the club Meteor whenever any field is free','A Tier 0 badge; campus flights still need a yes on the form','Tier 1 straight away, so you skip the Meteor checkpoint','The right to fly a whoop in goggles without a spotter'], a:1,
  why:'It\'s a Tier 0 badge, one step toward the Meteor 75 Pro Certification, the checkpoint into Tier 1. Passing says you can fly; it never says you may. Every campus flight still needs a yes on the school\'s form, filed at least 24 hours ahead.' },
{ mod:'MET', q:'What does passing the Meteor 75 Pro Certification give you?',
  opts:['Tier 2, and the club Pavo 20 Pro','Tier 1, and the club Meteor in your Drone Portfolio','Permission to fly the Meteor on campus whenever you like','The Event Pilot badge'], a:1,
  why:'It\'s the checkpoint from Tier 0 into Tier 1, and passing adds the club Meteor to your Drone Portfolio, the last part of your Brophy Drone Certification. Permission to fly is a separate yes, every time.' },
{ mod:'MET', q:'Besides Flight Clearance, which five badges come before the Meteor 75 Pro Certification?',
  opts:['Soldering, Betaflight, Electrical Components, Radio Protocol, Freestyle Flight','Safe Flight, Spotter, Racing, Building, Battery Care','Sim Flight, Battery Care, Building, Betaflight Intro, Line of Sight','FAA TRUST, Safe Flight, Pilot Agreement, Drone Portfolio, Sim Flight'], a:2,
  why:'The five Tier 0 badges: Sim Flight, Battery Care, Building, Betaflight Intro and Line of Sight. Soldering, Betaflight, Electrical Components, Radio Protocol and Freestyle Flight are Tier 1 badges on the road to the Pavo checkpoint.' },
{ mod:'MET', q:'Which Flight Clearance parts must you hold before your checkride flight?',
  opts:['FAA TRUST, Safe Flight, and the signed Pilot Agreement','None, because Flight Clearance only starts once you reach Tier 1','A Part 107 Remote Pilot certificate from the FAA','Only FAA TRUST, since Safe Flight and the Agreement come with Tier 1'], a:0,
  why:'TRUST, Safe Flight and the Pilot Agreement (signed by you and a parent) come first, with the five Tier 0 badges ticked. Passing the flight adds the club Meteor to your Drone Portfolio, the last part of your Brophy Drone Certification. Spotter, the other part, isn\'t needed for this flight.' },
{ mod:'MET', q:'Which four items make up the Meteor checkride?',
  opts:['Stick basics, a clean orbit around a gate, a Split-S, and three gaps without a crash','A takeoff to head height, a 20-second steady hover, a lap around a tree, and a smooth landing','Three tiny gaps, a powerloop, a Matty flip, and a wildcard move the mentor picks','A controlled takeoff, a figure-eight through two gates, an orbit, a pad landing with no wall contact'], a:3,
  why:'Takeoff, figure-eight through two gates, orbit, and a landing on the pad with no wall contact. The other lists come from the Sim Flight, Line of Sight and Freestyle Flight checkrides.' },
{ mod:'MET', q:'Who judges the Meteor checkride?',
  opts:['The kiosk, from a one-minute recording','A mentor, in person, watching you fly','An officer, from a photo you submit','Nobody - you tick the boxes yourself on Pilot Path'], a:1,
  why:'Real-drone checkrides are judged in person by a mentor. Recording a minute on the kiosk is how Sim Flight is proved, not this one.' },
{ mod:'MET', q:'Your orbit doesn\'t meet the standard today. What happens next?',
  opts:['You fly just the orbit again on a fresh pack, while the mentor is still there','You fly all four items again in one flight: your second attempt that day, or another day','You try again as many times as you like until the orbit is clean','The other three items count, and you only owe the orbit on your next visit'], a:1,
  why:'Everything goes in one flight, and there are two attempts per day.' },
{ mod:'MET', q:'You fly the checkride in goggles. Who has to keep eyes on the Meteor itself?',
  opts:['A spotter beside you, the whole battery','Nobody - the goggles show where it is','You, by lifting the goggles now and then','The mentor, only for the landing'], a:0,
  why:'In goggles you can\'t see the drone yourself, so a spotter watches it the whole battery. On a club drone a mentor is also there all session.' },
{ mod:'MET', q:'What does the pre-flight inspection cover?',
  opts:['The drone, props, frame, battery and video link','Only the battery voltage - a mentor checks the rest','The PID tuning and the rates','Nothing - club drones are checked at the kiosk'], a:0,
  why:'Inspect before you fly: drone, props, frame, battery and video link.' },
{ mod:'MET', q:'Your pre-flight finds a cracked prop on the club Meteor. What do you do?',
  opts:['Fly the checkride, then report it after you land','Fly gently, since it\'s only a whoop','Tape over the crack and fly','Report it to a mentor before you fly'], a:3,
  why:'A defect on a club drone goes to a mentor before anyone flies it. It\'s a NOT YET, not something to fly through.' },
{ mod:'MET', q:'Which four calls do you make out loud, in order?',
  opts:['CLEAR, GO, BATTERY, DOWN','ARMING, TAKEOFF, LANDING, DISARMED','READY, TAKEOFF, LAND, OFF','CLEAR PROPS, TAKEOFF, LANDING, POWER OFF'], a:1,
  why:'ARMING just before you arm, TAKEOFF as you leave the ground, LANDING before you descend, DISARMED once the motors stop.' },
{ mod:'MET', q:'Mid-checkride the Meteor is out of control and heading for a wall. Best move?',
  opts:['Disarm - a whoop falling is fine','Pull the goggles off to find it','Full throttle to climb over the wall','Keep flying and try to save the figure-eight'], a:0,
  why:'On a whoop, disarming is the safe move. A whoop dropping to the floor is fine; one flying into a wall or a person isn\'t.' },
{ mod:'MET', q:'How do you judge the Meteor\'s pack after you land?',
  opts:['By the lowest voltage the goggles showed you during your hardest punch','By how warm it feels when you pull it out of the strap','By the radio\'s low-battery beep, which tells you the pack\'s state','On its resting voltage, about thirty seconds after landing'], a:3,
  why:'Voltage sags under load and climbs back, so after you land the real number is the resting one, about thirty seconds later. In the air, 3.5 V is land now, and on the 1S Meteor that reading is already per cell.' },
{ mod:'MET', q:'The Meteor hit the floor hard and its pack looks fine. What now?',
  opts:['Charge it right away on the club charger to check that it still takes a full charge','Put it straight back in the LiPo bag, since the bag is built to hold a fire','Watch it for thirty minutes in a tin or outside before charging or bagging it','Fly it again with a gentle hover to see if it holds up'], a:2,
  why:'Crash damage inside a cell is invisible and can take minutes to turn into heat. Watch it for thirty minutes and fly a different pack.' },
{ mod:'MET', q:'You won\'t fly that pack again for a few days. What happens to it?',
  opts:['Charge it full tonight so it\'s ready, and keep it in the LiPo bag','Fly it down below 3 V a cell first, since an empty pack is the safest to store','Leave it as it is in your backpack until the next session','Within a day, a storage charge to 3.80-3.85 V per cell'], a:3,
  why:'Full packs degrade and flat ones can die. Storage is 3.80 to 3.85 V a cell, and on the 1S Meteor that\'s the pack voltage.' },
{ mod:'MET', q:'You passed the Meteor 75 Pro Certification yesterday. May you fly the club Meteor on campus today?',
  opts:['Yes - you\'re Tier 1 now, so the club Meteor is in your Drone Portfolio','Only with a yes on the school\'s flight request form, filed at least 24 hours ahead','Yes, if a friend with the Spotter badge watches it for the whole battery','Yes, because passing the checkpoint is your permission, as long as you stay under 400 ft'], a:1,
  why:'Passing, and the Brophy Drone Certification it completes, say you can fly, never that you may. Every campus flight needs a yes on the school\'s flight request form (linked on the club website\'s Fly page), filed at least 24 hours ahead. No answer means no. Your checkride needed one too.' },
{ mod:'FDX', q:'A drone isn\'t working right. What do you check before you open a laptop?',
  opts:['Motor order and direction','Battery, props, binding and switch positions','The motor windings, with the drone taken apart','The video channel your friends are on'], a:1,
  why:'The simple things come first: battery charged, plug pins clean and tight, fully in and strapped; props tight, undamaged and on the right motors; the radio on and bound; arm switch off and throttle down. Motor order and direction is a real check, but a later one, done with a laptop.' },
{ mod:'FDX', q:'You think there are two possible causes. How do you work through them?',
  opts:['Change both at once to save time','Swap the whole drone for another one','Reflash Betaflight and start over','One change, test, then the next'], a:3,
  why:'One change at a time, with a test after each, so you know which change fixed it. Change two things at once and you can\'t say which one was the cause.' },
{ mod:'FDX', q:'Which of these bench jobs needs the battery in?',
  opts:['The failsafe test','Connecting to Betaflight Configurator','Calibrating the accelerometer','Looking over the frame for cracks'], a:0,
  why:'Plugged into a laptop it\'s battery out, USB only, unless you\'re spinning motors. Video binding and the failsafe test need the battery too, and props stay off for every bench test. The other three need no battery: USB alone, or nothing plugged in.' },
{ mod:'FDX', q:'You\'re about to plug in a battery to bind the video, and the antenna isn\'t on the video transmitter. What do you do?',
  opts:['Plug in, bind quickly, then fit the antenna','Turn the video power up so it binds faster','Fit the antenna before the battery goes in','Nothing: antennas only matter in flight'], a:2,
  why:'Antenna first, battery second. Powered with no antenna, a video transmitter cooks itself in seconds.' },
{ mod:'FDX', q:'A club drone\'s video worked yesterday. Today your goggles show nothing from it. Most likely cause?',
  opts:['The props are on the wrong motors','The air unit is now bound to someone else\'s goggles','The accelerometer needs calibrating in Betaflight','The throttle isn\'t all the way down at power up'], a:1,
  why:'A digital air unit stays bound to the last goggles it paired with, probably someone else\'s. Rebind it on the bench, props off and battery in: goggles to pair, then hold the air unit\'s bind button.' },
{ mod:'FDX', q:'You get a clear picture in the goggles but none of the on-screen numbers. What does that point to?',
  opts:['The air unit is bound to someone else\'s goggles','The camera plug isn\'t seated all the way','A failed ESC on one motor','The flight controller isn\'t talking to the air unit'], a:3,
  why:'The on-screen numbers, the OSD, come from the flight controller. A clear picture rules out the binding and the camera; no OSD means the flight controller and the air unit aren\'t talking.' },
{ mod:'FDX', q:'The receiver light blinks slowly and the drone ignores the sticks. What\'s going on?',
  opts:['It can\'t hear a radio','It\'s linked and working normally','The arm switch was on at power up','The video is on the wrong channel'], a:0,
  why:'Solid means linked; a slow blink means it can\'t hear a radio. Check the radio is on. Club receivers share the club bind phrase, so they usually link by themselves. If not, rebind: plug the USB in three times, unplugging in between, and leave it in; start bind on the radio and wait for a solid light.' },
{ mod:'FDX', q:'Failsafe bench test: you switch the radio off, the OSD says FAILSAFE, and you switch the radio back on. What should the drone do?',
  opts:['Start its motors again by itself','Fly back toward home on GPS','Stay disarmed until re-armed','Land on its own'], a:2,
  why:'Radio back on, it must stay disarmed until you re-arm. Drop, land or fly home is what it does while the radio is lost. If any step of the test fails, it doesn\'t fly until it\'s fixed.' },
{ mod:'FDX', q:'It won\'t arm, and the Setup tab shows the ARMSWITCH flag. What\'s the fix?',
  opts:['Charge the battery to full','Rebind the receiver to the radio','Recalibrate the accelerometer on a flat bench','Flip it off, clear the other flags, then arm'], a:3,
  why:'ARMSWITCH is set whenever the arm switch is on while something else blocks arming, power up included. It clears only when the switch goes off. So leave it off while you clear the other flags; MSP clears when you unplug the Configurator.' },
{ mod:'FDX', q:'The drone won\'t arm, and the arming disable flags list MSP. What does that flag mean?',
  opts:['The receiver lost its binding','The Configurator is connected','Two motors are in the wrong order','The throttle isn\'t all the way down'], a:1,
  why:'MSP always shows while the Configurator is connected, and Betaflight blocks arming then, on purpose. It clears when you unplug, so fix the other flags, then unplug and arm. That\'s why the failsafe test is done unplugged from the laptop.' },
{ mod:'FDX', q:'At power up, three motors beep and one stays silent. What do you check first?',
  opts:['Its plug or wires, then its screws','Motor order and spin in the Motors tab','The arm switch position','The accelerometer calibration'], a:0,
  why:'Every motor beeps at power up. A silent one, or one that won\'t spin: check its plug, or its wires and solder joints on a board with soldered motors, then its screws. A screw that\'s too long touches the windings inside the motor.' },
{ mod:'FDX', q:'Right after landing, one motor is too hot to hold and the other three are only warm. What do you look for?',
  opts:['Nothing: hot motors are normal after a hard flight','A low battery making that motor work harder','Bent shaft, dry bearing, or hair or grass','Motor order wrong in the Motors tab'], a:2,
  why:'Warm is normal. Too hot to hold means a bent shaft, a dry bearing, or hair or grass wrapped around the motor.' },
{ mod:'FDX', q:'You smell burnt plastic from the drone after a flight. Most likely cause?',
  opts:['A failed ESC','Normal wear on new motors','The receiver lost its link','Motors that are warm after a long flight'], a:0,
  why:'Battery out first. A burnt plastic smell is most likely a failed ESC, and it usually takes its motor with it. That repair goes to a mentor. Warm motors are normal, and a lost receiver link sets off failsafe, not a smell. A sweet chemical smell is the pack: get it outside.' },
{ mod:'FDX', q:'The props are on the right motors, but the quad still flips over the instant it lifts off. What do you check next?',
  opts:['The video channel in the goggles','The failsafe setting in the Failsafe tab','The receiver light and the bind phrase','Motor order and spin in the Motors tab'], a:3,
  why:'With the props on the right motors, a flip on takeoff points to motors in the wrong order or one spinning the wrong way. Props off, check each motor\'s number and spin in the Motors tab, then check each prop still matches its motor\'s spin. Still flips? If the Setup tab model doesn\'t tip with the drone, the board\'s orientation is wrong: tell a mentor.' },
{ mod:'FDX', q:'You found and fixed a fault. How do you explain it?',
  opts:['List every step you tried, start to finish','Name the part you swapped','Symptom, cause and fix, in one sentence','Say it\'s fixed and probably fine now'], a:2,
  why:'For example: no picture, other goggles, paired again. Probably fine isn\'t a diagnosis.' },
{ mod:'FRS', q:'Each requirement box on the Freestyle Flight badge has a how-to video. What is the club tip for using it?',
  opts:['Copy the camera\'s path exactly, frame by frame, at full speed','Watch at half speed and copy the sticks, not the camera','Watch it once at full speed, then try it outdoors','Skip it: the sim teaches you the stick moves by itself'], a:1,
  why:'Half speed lets you see the stick inputs. The camera shows the result; the sticks are what you copy.' },
{ mod:'FRS', q:'On the Freestyle Flight checkride, what is the wildcard?',
  opts:['Any trick you choose, as long as it is new to you','A repeat of whichever box you flew worst','A path or move a mentor picks at random','A speed run through the three tiny gaps'], a:2,
  why:'The sixth box is a wildcard: a path or move a mentor picks at random, flown in the same sim flight as the other five boxes.' },
{ mod:'FRS', q:'Why does the throttle come off while you are upside down in a flip?',
  opts:['Upside down, any thrust pushes you toward the ground','It saves battery so there is enough left for the catch','The motors lose their grip on the air while upside down','Less throttle makes the flip rotate faster and tighter'], a:0,
  why:'Inverted, the props point at the sky, so any thrust drives you down. That is why the throttle is low through the snap and back on at the catch.' },
{ mod:'FRS', q:'In what order should you learn the loops?',
  opts:['Split-S, then power loop, then Matty flip','Matty flip, then power loop, then Split-S','Power loop, then Split-S, then Matty flip','Any order: they don\'t build on each other'], a:0,
  why:'Each builds on the one before: learn the Split-S before the power loop, and the power loop before the Matty flip.' },
{ mod:'FRS', q:'What is a Split-S?',
  opts:['A climbing turn that gains height','A U-turn that spends height','A full loop over an object','A flat turn on yaw alone'], a:1,
  why:'Half-roll upside down with the throttle low, pull through a half loop, then throttle on, flying back the way you came. Enter with double the height you think you need, finish the roll before you pull, and no throttle while nose-down.' },
{ mod:'FRS', q:'Flying a power loop over a tree, when do you punch and pull back?',
  opts:['Right as you reach the tree','Once you are past the tree','Before the tree, not at it','Only when you are directly over it'], a:2,
  why:'A power loop is a full loop, usually over something. Come in level at a modest speed, then punch full throttle and pull back before the object, not at it.' },
{ mod:'FRS', q:'Your power loop dies over the top. What do you do?',
  opts:['Roll out to upright straight away, then climb','Finish the rotation with the pull and catch late','Add full throttle while upside down to climb out','Center the sticks and wait for it to level out'], a:1,
  why:'Keep the pull going and catch late. Rolling out of a half-done loop is how you meet the object sideways. Keep the pull constant all the way round, and loop empty air first.' },
{ mod:'FRS', q:'What is a Matty flip?',
  opts:['A Split-S with a full roll added at the bottom','An orbit flown upside down around a pole or tree','A power loop flown backwards, nose held on the object','Two quick flips in a row, full throttle the whole way'], a:2,
  why:'Dive gently at the object, punch full throttle while pitching back, hold the nose on the object over the top, and catch level on the far side.' },
{ mod:'FRS', q:'What is a trippy spin?',
  opts:['A power loop flown backwards','A flat yaw spin in a hover','Three rolls in a row','An orbit flown upside down'], a:3,
  why:'An orbit flown upside down: roll inverted beside a pole and circle it while the world spins. Start high, because you sink while inverted, and roll upright and catch while you still have height.' },
{ mod:'FRS', q:'Flying an orbit, how do you keep the camera on the object?',
  opts:['Yaw toward the object only, keeping roll and pitch centered','Roll one way and yaw the other, plus a little forward pitch','Roll and yaw the same way, both held at full stick all round','Pitch back a little and roll toward it, with no yaw at all'], a:1,
  why:'Roll one way, yaw the other way to keep the nose on the object, and add a little forward pitch.' },
{ mod:'FRS', q:'Lining up one of the three tiny gaps, where do you look?',
  opts:['At the nearest edge, so you can miss it','At the throttle reading in the corner of the screen','Down at the ground just below the gap','Through to the far side, not at the edges'], a:3,
  why:'You fly where you look. Line up early, look through, keep the throttle steady and commit: hesitating halfway is how you clip.' },
{ mod:'FRS', q:'What do "smooth, flowing lines" look like?',
  opts:['Small, early inputs, each move leading into the next','Full throttle, then nothing, then full throttle again','A short hover between tricks to reset and line up','Big, late stick moves that make the flight look wild'], a:0,
  why:'Smooth is small, early, continuous stick and throttle, not throttle like a switch (full, nothing, full). Flowing means each move leads into the next, with no parking in a hover.' },
{ mod:'FRS', q:'You have flown a trick ten times clean in a row in the sim. Where does it go next?',
  opts:['The real spot, as low as you dare','A real drone indoors, near the kiosk','Open grass, three mistakes high','Anywhere outdoors: the sim proved it'], a:2,
  why:'The ladder: ten clean in a row in the sim, then open grass three mistakes high, then eventually the real spot. Never a first try outdoors, low, or near people.' },
{ mod:'FRS', q:'How is the Freestyle Flight checkride run?',
  opts:['One item per sim flight over several days, each signed off by a mentor, retakes any time','One real flight on the club Pavo 20 Pro, judged in person by a mentor, with a spotter','Three flights in a club sim, best one counts, judged by a mentor, retakes any time','One sim flight with all six boxes, judged in person by a mentor, two attempts per day'], a:3,
  why:'Everything in one sim flight, judged in person by a mentor, two attempts per day. The six boxes are smooth lines, three tiny gaps, a power loop, a trippy spin, a Matty flip and a wildcard.' },
{ mod:'FRS', q:'You can power loop in the sim. What do you need before trying it on a real drone at Brophy?',
  opts:['Your Flight Clearance, a spotter, and a yes on the school\'s flight request form, filed 24 hours ahead','Your Freestyle Flight badge and a mentor watching closely, with no form needed for a short hop','Your Flight Clearance and a mentor\'s verbal OK on the day, so no flight request form is needed','A spotter and a yes on the school\'s flight request form, filed on the morning of the day you fly'], a:0,
  why:'Every goggle flight with a real drone needs a spotter: that\'s the law. On campus you also need your Flight Clearance and a yes on the school\'s flight request form, linked on the club website\'s Fly page, filed 24 hours ahead. A badge is never permission. The sims never need a form.' },
{ mod:'PAV', q:'What does passing the Pavo 20 Pro Flight give you?',
  opts:['Tier 1, and the club Meteor in your Drone Portfolio','Tier 2, and the club Pavo in your Drone Portfolio','Permission to fly the Pavo on campus whenever you like','Tier 3, and the club Cinebot 35 in your Drone Portfolio'], a:1,
  why:'It\'s the checkpoint from Tier 1 into Tier 2, and passing adds the club Pavo to your Drone Portfolio. After that you may ask to fly it, or any larger club drone, but every flight still needs its own yes on the form. Tier 3 comes from the Event Pilot checkpoint.' },
{ mod:'PAV', q:'Which six badges come before the Pavo 20 Pro Flight?',
  opts:['Sim Flight, Battery Care, Building, Betaflight Intro, Line of Sight, Electrical Components','Spotter, Event Ops, Cinematography, Indoor Proximity, Racing, FAA Event Exam','Soldering, Betaflight, Electrical Components, Radio Protocol, Field Diagnostics, Freestyle Flight','FAA TRUST, Safe Flight, Pilot Agreement, Drone Portfolio, Freestyle Flight, Radio Protocol'], a:2,
  why:'The six Tier 1 badges: Soldering, Betaflight, Electrical Components, Radio Protocol, Field Diagnostics and Freestyle Flight. The Sim Flight, Battery Care... list is mostly the road to the Meteor; the Spotter, Event Ops... list is a Flight Clearance part plus the Tier 2 road to Event Pilot; the FAA TRUST... list mixes Flight Clearance parts with Tier 1 badges.' },
{ mod:'PAV', q:'What is the club Pavo 20 Pro?',
  opts:['A BetaFPV 2-inch cinewhoop on 4S, with a DJI O4 Pro air unit','A BetaFPV 75 mm brushless whoop on a 1S pack','A 5-inch freestyle quad on a 6S pack, with a DJI O4 Pro air unit','A 2-inch racing quad on 4S, with an analog camera'], a:0,
  why:'The Pavo 20 Pro is a BetaFPV 2-inch cinewhoop on a 4S pack, with a DJI O4 Pro air unit. The 75 mm 1S whoop is the Meteor.' },
{ mod:'PAV', q:'Why does a cinewhoop like the Pavo fly short?',
  opts:['Its camera and air unit draw most of the power from the pack','It runs on a 1S pack, which holds very little energy','Club rules cap every Pavo flight at one minute','Its ducts protect people and props, but they cost efficiency'], a:3,
  why:'The ducts around the props protect people and the props, but they cost efficiency, which is why cinewhoops fly short. The Pavo runs a 4S pack, not 1S.' },
{ mod:'PAV', q:'The Pavo is heavier than the Meteor. What does that change when you fly it?',
  opts:['Give it more room to stop than the Meteor','Nothing - fly it exactly like the Meteor','Fly faster, so its weight keeps it stable','Keep it below head height the whole flight'], a:0,
  why:'More weight means it takes longer to stop, so give it more room than you gave the Meteor.' },
{ mod:'PAV', q:'Thirty seconds after landing, a Pavo pack reads 14.0 V. Fly it again?',
  opts:['Yes - 14 V is plenty for a 4S pack','Only a short hover, to use it up','No - 3.50 V a cell means it\'s done','Yes, as long as the pack isn\'t warm'], a:2,
  why:'The Pavo is 4S, so divide by four: 14.0 V is 3.50 V a cell, the land-now number, and it\'s already there at rest. No more flights on that pack. Full is 16.8 V.' },
{ mod:'PAV', q:'Your goggles show no picture from the Pavo you just powered up. Most likely cause?',
  opts:['Its O4 Pro is bound to someone else\'s goggles','Its receiver isn\'t bound to your radio','The goggles are on the wrong analog channel','The flight controller needs flashing in Betaflight'], a:0,
  why:'The O4 Pro pairs with one set of goggles and stays bound until something else binds. On a shared fleet, no picture on the bench almost always means someone else bound it last. The receiver binding is for control, not video.' },
{ mod:'PAV', q:'How do you bind the Pavo\'s O4 Pro air unit to your goggles?',
  opts:['Props on, hovering close to the goggles until the picture appears','Props off, battery in: goggles in pairing mode, hold the bind button','USB only, no battery: bind it from the Betaflight Receiver tab','Type the club\'s ELRS bind phrase into the air unit\'s own menu'], a:1,
  why:'Binding is a bench job: props off, battery in, goggles in pairing mode, then hold the air unit\'s bind button until its light blinks and the picture appears. The ELRS bind phrase and Betaflight\'s Receiver tab are for the radio link, not the video.' },
{ mod:'PAV', q:'Digital video gives no warning before it cuts out. What do you do about it?',
  opts:['Fly farther out first to find where the picture breaks up','Fly a new route each pack so you learn the whole area','Raise the video power so the picture can\'t cut out','Fly close on a route you know and watch the numbers'], a:3,
  why:'Digital stays sharp, then freezes, blocks up and goes black, so the picture won\'t warn you, and hunting for the edge or trying a new route finds that cliff the hard way. Fly close on a route you know and watch the numbers on screen, not just the picture. Your radio\'s link quality is one of them: below 70 %, turn back. The video is a separate link, so it can still cut out behind a tree.' },
{ mod:'PAV', q:'Mid-flight the goggles go black. Your spotter can still see the Pavo. First move?',
  opts:['Pull the goggles off and fly it line of sight','Disarm at once, before it can go anywhere','Keep flying the course from memory until it comes back','Angle mode on so it levels, hover, call VIDEO OUT'], a:3,
  why:'Video is gone but control isn\'t. With angle mode on and the right stick centered, it levels itself; hover, call VIDEO OUT, and your spotter calls where it is while you ease it down. Keep the goggles on and don\'t disarm yet: pulling them off loses every reference you had, and disarming a 4S cinewhoop in the air is a crash. Disarming over grass is the last resort if it won\'t come down.' },
{ mod:'PAV', q:'Which five items make up the Pavo checkride?',
  opts:['A controlled takeoff, a steady hover, a figure-eight through two gates, an orbit, a landing with no wall contact','Takeoff with a spotter, a figure-eight, an orbit, through a gate, a clean landing with no contact','Smooth lines, three tiny gaps, a powerloop, a trippy spin, a Matty flip','Takeoff to head height, a 20-second hover, a lap around a tree, an orbit, a smooth landing'], a:1,
  why:'Takeoff with a spotter, a figure-eight, an orbit, through a gate, and a clean landing on the pad touching nothing else. The list with two gates and no wall contact is close to the Meteor checkride; the powerloop list is from Freestyle Flight; the tree-lap list is close to Line of Sight.' },
{ mod:'PAV', q:'How is the Pavo checkride judged?',
  opts:['By the kiosk, from a one-minute flight recording you upload','By you, ticking each item off on Pilot Path','In person, by a mentor who holds the badge, in one flight','By an officer, from a flight video on Google Drive'], a:2,
  why:'Real-drone checkrides are judged in person by a mentor who holds the badge: all five items in one flight, two attempts a day. Miss one and you fly all five again on your next attempt. A one-minute kiosk recording is how Sim Flight is proved, not this one.' },
{ mod:'PAV', q:'You fly the checkride in goggles. Who keeps eyes on the Pavo itself?',
  opts:['A spotter beside you, the whole battery','Nobody - the goggles show where it is','You, by lifting the goggles now and then','The mentor, only for the landing'], a:0,
  why:'In goggles you can\'t see the drone, so a spotter beside you watches it the whole battery. On a club drone a mentor is also there all session.' },
{ mod:'PAV', q:'You passed the Pavo 20 Pro Flight yesterday. May you fly the club Pavo on campus today?',
  opts:['Yes - passing the checkride is your permission to fly it','Only with a yes on the flight request form, filed 24 hours ahead','Yes, as long as a mentor is there for the whole session','Yes, if you stay under 400 ft and well away from people'], a:1,
  why:'Passing says you can fly, never that you may. Every campus flight needs a yes on the school\'s flight request form (linked on the club website\'s Fly page), filed at least 24 hours ahead. No answer means no.' },
{ mod:'PAV', q:'When may you fly the Pavo over people?',
  opts:['Any time, as long as you stay well above head height','Any time, because its ducts protect people','Only when they know it\'s up and have agreed to it','Whenever your spotter is watching it the whole time'], a:2,
  why:'The rules sheet: don\'t fly over people unless they know the drone is up and have agreed to it, and never between you and the aircraft. Height, a spotter and the ducts don\'t change that, and the Pavo is about five times the Meteor\'s weight.' },
{ mod:'CIN', q:'Cinematography starts with a shot list. Who do you agree it with, and when?',
  opts:['The editor, after the event','The coach or moderator, ahead of time','Nobody: you decide once you\'re in the air','Your spotter, just before takeoff'], a:1,
  why:'The badge\'s first requirement is a shot list agreed ahead of time with the coach or moderator.' },
{ mod:'CIN', q:'At a football game, when does the drone fly its shots?',
  opts:['During live play, if it stays high over the field','Whenever your spotter says the crowd is clear','Pre-game, halftime or after the final whistle','During timeouts and injury breaks, low over the field'], a:2,
  why:'At a game the athletic director decides when and where the drone flies, in windows of pre-game, halftime or after the final whistle. Never over the field in live play, and when an official or the athletic director says land, you land.' },
{ mod:'CIN', q:'Your shot list includes a low pass over the student section in the stands. What happens?',
  opts:['The shot changes: nothing flies over the crowd','Fly it once, quickly, before anyone notices','Fly it higher, so it\'s quieter and safer','Fly it if your spotter watches the stands'], a:0,
  why:'Over people, the default is no. The exceptions are crew and people who have agreed to be in the shot, inside the zone, with the mentor on site deciding. The stands are a crowd outside the zone, so if a shot passes over the crowd, the shot changes.' },
{ mod:'CIN', q:'Who can be the subject of a follow shot at an event?',
  opts:['Any player on the field, as long as it isn\'t live play','A spectator in the stands who waves the drone over','Whoever is moving fastest, since speed looks good on film','Someone who agreed to be in the shot, inside the zone'], a:3,
  why:'Nobody is in the zone unless they\'re crew or have agreed to be in the shot. Never chase a player for a shot, and never fly over the field in live play.' },
{ mod:'CIN', q:'What does a good follow shot look like?',
  opts:['Circling them at a steady distance with the camera pointed in','Starting behind a wall, then rising over it to show them','Behind or beside them, same distance and height, same speed','Closing in fast from far away, then pulling up past them'], a:2,
  why:'Fly behind or beside the subject at a steady distance and height, match their speed, and keep them in one spot in the frame. Circling is an orbit; rising over a wall is a reveal.' },
{ mod:'CIN', q:'What is an orbit?',
  opts:['A fast loop up and over the top of the subject','A straight pass that flies past the subject and away','A circle around the subject with the camera facing the way you fly','A full circle around one subject, camera on it the whole way'], a:3,
  why:'An orbit is a full circle around one subject, nose and camera on it the whole way. Tilt a little one way with roll, yaw the other, add a touch of forward pitch, and keep the corrections small and steady so the distance stays the same.' },
{ mod:'CIN', q:'How does a reveal work?',
  opts:['Start close on a wall or banner, then rise over or slide past it','Start wide and high over the scene, then dive in close on one subject','Fly a full circle round the subject with the camera pointed at it','Follow a runner from behind at a steady distance'], a:0,
  why:'Start tight, end wide: something close, like a wall, a goalpost or a banner, hides the scene until the drone rises over it or slides past it. Fly it slowly.' },
{ mod:'CIN', q:'Which kind of flying makes footage look cinematic?',
  opts:['Full-throttle punches and quick snap turns','Slow throttle changes and wide, gentle turns','Throttle that goes full, nothing, full','As low and as fast as the zone allows'], a:1,
  why:'Smooth beats fast. Throttle that goes full, nothing, full shakes the whole shot.' },
{ mod:'CIN', q:'You\'re shooting for Best of Brophy and the editor will color-grade it. Which profile, and why?',
  opts:['Normal: it looks finished straight out of the drone','D-log: it makes the files smaller and faster to send','Normal: the grade can fix anything the camera misses','D-log: its flat picture keeps more light and shadow'], a:3,
  why:'D-log records a flat, gray-looking picture that holds more light and shadow for the editor to grade. Normal looks finished now, for quick clips, but can\'t be pushed as far.' },
{ mod:'CIN', q:'The editor wants to slow a shot down. When do you set the recording, and to what?',
  opts:['At the field, after the first battery: 720 at 30','Before the shoot: 4K at 60','Before the shoot: 1080 at 30, to keep the files small','You don\'t: the goggles pick it for you'], a:1,
  why:'The air unit records on board, so you set it before the shoot, not at the field. Footage that will be slowed down is 4K at 60.' },
{ mod:'CIN', q:'On a bright day at 60 fps the footage looks jittery and over-sharp. What fixes it?',
  opts:['A faster shutter, about 1/1000 s, so every frame is crisp','Switch from D-log to Normal so the picture looks finished','An ND8 or ND16, so the shutter slows toward about 1/120 s','Fly faster, so the motion blurs on its own'], a:2,
  why:'An ND filter is sunglasses for the lens. It lets the shutter slow toward one over twice the frame rate, about 1/120 s at 60 fps, so motion looks smooth.' },
{ mod:'CIN', q:'You\'re shooting indoors in a gym and the editor hasn\'t asked for D-log. Which setup is right?',
  opts:['ND16 and D-log, the same setup as outside','No ND, Normal, and watch for LED flicker','ND8 on the lens, so the motion still blurs','No ND, D-log, and the fastest shutter it has'], a:1,
  why:'Indoors: no ND, the Normal profile unless the editor asks, and watch for flicker under LED lights.' },
{ mod:'CIN', q:'How do you submit your Cinematography clip?',
  opts:['Email the video file to a mentor from your school account','Post it on YouTube as unlisted, then send a mentor the link','Bring the drone to the IC room so a mentor can copy the clip off it','Google Drive, Anyone with the link, link sent on the Pilot Path'], a:3,
  why:'Put the follow, orbit and reveal back to back in one video file, upload it to Google Drive, set General access to Anyone with the link, and paste the link into Cinematography on the club website\'s Pilot Path.' },
{ mod:'CIN', q:'The Pilot Path says your Drive file isn\'t shared. What do you do?',
  opts:['Set General access to Anyone with the link, then resend','Share it with one mentor\'s email address only, then resend','Wait a day, since the page rechecks every link overnight','Send a screenshot of the clip from your phone instead'], a:0,
  why:'The page checks that the link is shared before it sends. In Drive, set General access to Anyone with the link and send it again.' },
{ mod:'CIN', q:'You passed the Cinematography quiz. Do you have the badge?',
  opts:['Yes: it shows as earned on your Pilot Path right away','Not yet: you still need the Racing badge and a checkride','Not yet: a mentor signs off your event clip\'s Drive link','Not yet: fly all three moves again at an on-campus checkride'], a:2,
  why:'The quiz is the knowledge part. The badge is earned at one real event: a clip with your follow, orbit and reveal, sent as a Drive link and signed off by a mentor.' },
{ mod:'IND', q:'What are the two requirements of the Indoor Proximity badge?',
  opts:['Three clean laps of the club race course under the posted time','The hallway course on one battery, with zero wall contact','A takeoff, a figure-eight and two orbits in the gym','The hallway course in the sim, then a photo for a mentor'], a:1,
  why:'The club hallway course on one battery, and zero wall contact. Three laps under the posted time is the Racing badge.' },
{ mod:'IND', q:'How is the Indoor Proximity checkride judged?',
  opts:['A mentor with the badge, in person: one flight, two attempts a day','You record a minute with the kiosk\'s Record Flight and a mentor approves the clip','A mentor watches three runs on the same day and counts your best two','You send a Google Drive link of your run and a mentor reviews it later'], a:0,
  why:'Like every real-drone flight badge, it\'s judged in person by a mentor: everything in one flight, two attempts per day.' },
{ mod:'IND', q:'On your checkride, your duct brushes a wall once, and the rest of the run is perfect. What happens?',
  opts:['It passes - the ducts are there to take bumps like that','The mentor lets you restart the course from that spot','Attempt over; fly the whole course again on your next attempt','It passes, as long as nothing on the drone broke'], a:2,
  why:'Zero wall contact means zero, and a duct is part of the drone. Two attempts a day, and each one is the whole course in one flight.' },
{ mod:'IND', q:'On your checkride, your pack is running low two-thirds of the way down the course. What now?',
  opts:['Land, swap packs, and finish the course','Push on - you\'re nearly at the end','Speed up to finish before it dies','Land, and that attempt is over'], a:3,
  why:'The whole course is flown on one battery, so start on a full pack. A low pack means you land, and no swapping packs to finish.' },
{ mod:'IND', q:'Why lower your rates for tight spaces?',
  opts:['It makes the pack last longer, so the course fits on one battery','A small stick nudge turns it slower, so mistakes stay small','It stops the quad from ever flipping, even in acro mode','It raises the quad\'s top speed down the long straights'], a:1,
  why:'Rates set how fast the quad rotates for how far you move the stick. Lower rates make every nudge gentler.' },
{ mod:'IND', q:'Where does the badge suggest you fly the hallway course first?',
  opts:['At the rally race','In a netted cage','Outside on the field','In the sim'], a:3,
  why:'Fly the hallway course in the sim first, where hitting a wall is free.' },
{ mod:'IND', q:'Which throttle keeps the quad predictable in the hallway?',
  opts:['Full, nothing, full - quick bursts between the walls','Full throttle the whole way, steering with the right stick','Smooth throttle holding one steady height','Throttle all the way off through every turn'], a:2,
  why:'The full-nothing-full sawtooth makes the quad unpredictable. Smooth throttle and one steady height keep it where you put it.' },
{ mod:'IND', q:'The quad drifts a little toward a wall. Which correction keeps you off it?',
  opts:['A small one, made early','A big one, once it gets close','None - wait to see if it drifts back','Full throttle to climb away'], a:0,
  why:'Small and early corrections beat big and late ones. A big, late correction swings you into the other wall.' },
{ mod:'IND', q:'Where should your eyes be as you fly past a wall?',
  opts:['On the wall, to judge the gap','On the floor just under the quad','Where you want to go','On the battery number in the corner'], a:2,
  why:'Look where you want to go, not at the wall you\'re passing. Your hands follow your eyes.' },
{ mod:'IND', q:'Do the FAA rules cover the hallway course?',
  opts:['Yes, the same as any flight outside','No, but every club rule still applies','No, and indoors there are no rules at all','Just one: the 400 ft height limit'], a:1,
  why:'Flights fully inside a building aren\'t under the FAA rules, but every club rule still applies. Step outside, even into a netted course, and the FAA rules apply again.' },
{ mod:'IND', q:'You want to practice on the hallway course. What permission do you need first?',
  opts:['A yes on the school\'s flight request form, a day ahead','Nothing extra - it\'s indoors, so no form is needed','Just a spotter standing beside you for the whole battery','Nothing more - your Tier 2 badges are your permission'], a:0,
  why:'Every campus flight, the hallway included, needs a yes on the school\'s flight request form, linked on the club website\'s Fly page, filed at least 24 hours ahead. A badge or a tier is never permission. You still need a spotter too, and a mentor for a club drone.' },
{ mod:'IND', q:'You\'re in goggles on the hallway course. Do you need a spotter?',
  opts:['No - the FAA rules don\'t apply indoors, so a spotter is optional','Only at the rally race in the gym, where there\'s a crowd','Only if the hallway has corners you can\'t see past','Yes, watching the drone the whole battery, indoors too'], a:3,
  why:'The club\'s rules apply indoors in full, and every goggle flight has a spotter watching the drone the whole battery.' },
{ mod:'IND', q:'Someone steps into the hallway while you\'re flying. You:',
  opts:['Fly around them, slowly','Hover until they pass','Land, right there','Climb over them'], a:2,
  why:'You land, unless a mentor cleared it beforehand. Flying around them keeps a moving drone near a person, and hovering only puts the decision off.' },
{ mod:'IND', q:'Which four calls do you make out loud, in order?',
  opts:['CLEAR, ARMING, TAKEOFF, LANDING','TAKEOFF, BATTERY, LANDING, CLEAR','TAKEOFF, ARMING, LANDING, DISARMED','ARMING, TAKEOFF, LANDING, DISARMED'], a:3,
  why:'ARMING, TAKEOFF, LANDING, DISARMED, out loud, every flight, indoors too.' },
{ mod:'IND', q:'Practicing, you clip a wall with a club drone. Nothing looks broken. What now?',
  opts:['Keep flying, no harm done','Report it to a mentor at once','Mention it if someone asks','Check it over yourself after the session'], a:1,
  why:'Every touch or crash goes to a mentor at once, even with no visible damage. Hidden cracks and bent shafts show up on the next flight.' },
{ mod:'RAC', q:'What does the Racing badge ask you to fly?',
  opts:['Your best three laps from one session, under the posted time','Three clean laps in a row, under the posted time','The club hallway course on one battery, with zero wall contact','Five sim laps in a row, recorded at the club kiosk'], a:1,
  why:'Three boxes: clean race lines, three clean laps of the club course in a row, and under the posted time, all in one flight. The hallway course is Indoor Proximity.' },
{ mod:'RAC', q:'What makes a lap clean?',
  opts:['Every gate in order, the right way through, no crash','Every gate in any order, as long as you don\'t crash','Every gate in order, through whichever side is quicker','Any lap under the posted time, whatever happened on it'], a:0,
  why:'Clean means every gate, in order, the right way through, with no crash and no missed gate.' },
{ mod:'RAC', q:'How is the Racing checkride judged?',
  opts:['From a lap video you upload to the club console','From your three best laps across that week\'s flights','In person by a mentor, in one flight, two tries a day','By the race director, during a heat at the rally race'], a:2,
  why:'Every flight checkride is judged in person by a mentor who holds the badge: all three boxes in one flight, two attempts a day. Miss one, and fly all three again on your next attempt.' },
{ mod:'RAC', q:'What does passing the Racing badge give you?',
  opts:['It lets you fly race days without the flight request form','It lets you fly the club course any day, without a mentor there','It moves you straight up to Tier 3, with no Event Pilot checkpoint','It\'s one of the rally race badges, and counts toward Event Pilot'], a:3,
  why:'It\'s one of the badges you need for the rally race, and one of the Tier 2 badges on the way to the Event Pilot checkpoint, the step into Tier 3. It never says you may fly: every campus flight still needs a yes on the school\'s flight request form, at least 24 hours ahead.' },
{ mod:'RAC', q:'What is a race line?',
  opts:['The tape line that keeps the crowd back from the course','Where you plan to enter each gate, turn, and come out','The order pilots line up and take off in for each heat','The painted start line on the pad where each heat begins'], a:1,
  why:'A race line is your planned path through the course: where you enter each gate, where you turn and where you come out. The tape line between crew and crowd is a different thing, from Event Ops.' },
{ mod:'RAC', q:'Where is the line through a gate set up?',
  opts:['Inside the gate, with a hard turn as you pass through','After the gate, with a quick correction on the way out','Nowhere, just aim at each gate and react','Before the gate, so you go through it straight'], a:3,
  why:'Good lines are set up early. Line up before the gate, go through it straight, and come out already pointed at the next one.' },
{ mod:'RAC', q:'You\'re flying through a gate. Where are your eyes?',
  opts:['On the next gate, the one you\'re lining up for','On the gate you\'re passing, so you don\'t clip it','On the lap timer shown in your goggle screen','On the ground just ahead, to judge your height'], a:0,
  why:'Look at the next gate, not the one you\'re passing, so you\'re already lining up for it.' },
{ mod:'RAC', q:'Which line takes a flag or a tight turn fastest?',
  opts:['Straight at the flag, then a tight hook around it','Stop beside the flag, yaw around, then punch out','Start wide, pass close at the apex, finish wide','As far from the flag as you can, the whole way around'], a:2,
  why:'Wide in, close at the apex, the point nearest the flag, then wide out. A round turn keeps your speed, and a sharp, last-second hook throws it away.' },
{ mod:'RAC', q:'You keep crashing on lap two trying to beat the time. What does the club tip say?',
  opts:['Smooth is fast, so get clean first, then get faster','Full throttle on the straights makes up the time','Turn your video power up so the picture stays clear','Skip the hardest gate, since the time matters more'], a:0,
  why:'Smooth is fast: clean lines beat full throttle. On the checkride one crash ends the attempt for the day, and a skipped gate means the lap isn\'t clean.' },
{ mod:'RAC', q:'Four pilots are racing analog quads. Which band, and how are the channels spread?',
  opts:['Band A, on four neighboring channels','Raceband, skipping one channel between each pilot','Any band, as long as each pilot\'s channel is different','Raceband, on four neighboring channels in a row'], a:1,
  why:'With more than two analog pilots, use Raceband: the other bands, Band A included, pack their channels closer together. Even on Raceband, neighbors are only 37 MHz apart, so skip one between pilots.' },
{ mod:'RAC', q:'When are video channels decided at a race?',
  opts:['In the air, as soon as someone sees interference','By whoever powers up first, and the rest work around it','On the ground, out loud, before anyone powers up','After the first heat, once you know who is flying'], a:2,
  why:'Channels are agreed on the ground, out loud, one per pilot, analog or digital, and written on the board before anyone powers up. Two transmitters on one channel blind both pilots.' },
{ mod:'RAC', q:'The channels are agreed. How do pilots power up?',
  opts:['All at once, on the race director\'s count of three','Fastest pilot first, at full power to test range','In any order, since each pair of goggles sorts it out','One at a time, each checking the picture is theirs'], a:3,
  why:'Power up one at a time and check the picture is yours. If it isn\'t, someone is on the wrong channel, and it\'s found on the ground.' },
{ mod:'RAC', q:'What is a typical video power limit at a race?',
  opts:['Your video transmitter\'s maximum','25 mW','200 mW','800 mW'], a:1,
  why:'25 mW is a typical race limit. More power costs everyone else interference.' },
{ mod:'RAC', q:'Your quad is plugged in on the bench in the pits. Which is right?',
  opts:['Props on, so it\'s ready the moment your heat is called','Props off, and video at full power to check the feed','Props off, and its video off or on its lowest power','Props on, and it can stay armed with the throttle down'], a:2,
  why:'In the pits, props come off whenever a quad is plugged in, and video stays off or on its lowest power, so it can\'t knock out someone flying.' },
{ mod:'RAC', q:'You crash on the course mid-heat. What do you do?',
  opts:['Disarm, then walk out and fetch it before the next heat','Keep quiet, so the heat isn\'t stopped for everyone else','Leave it armed and try to flip it back over to finish the lap','Disarm, call it loudly, wait until the course is called cold'], a:3,
  why:'Disarm at once and call your crash loudly. The race director\'s call is final, and nobody walks out until the course is called cold.' },
{ mod:'EVP', q:'What does passing the Event Pilot checkpoint make you?',
  opts:['Tier 2, with the club Pavo in your Drone Portfolio','A mentor who can sign off other pilots\' badges','Tier 3: an Event Pilot, the top of the path','A certificated remote pilot in command'], a:2,
  why:'Event Pilot is the last checkpoint, from Tier 2 into Tier 3. Tier 2 comes from the Pavo flight, and a Remote Pilot Certificate only comes from the FAA.' },
{ mod:'EVP', q:'Which five badges come before the Event Pilot checkpoint?',
  opts:['Soldering, Betaflight, Electrical Components, Radio Protocol and Freestyle Flight','FAA TRUST, Safe Flight, Spotter, the Pilot Agreement and the Drone Portfolio','Battery Care, Building, Betaflight Intro, Line of Sight and Event Ops','Event Ops, Cinematography, Indoor Proximity, Racing and the FAA Event Exam'], a:3,
  why:'The five Tier 2 badges: Event Ops, Cinematography, Indoor Proximity, Racing and the FAA Event Exam. TRUST, Safe Flight, Spotter, the Pilot Agreement and the Drone Portfolio are Flight Clearance; Soldering, Betaflight and the rest are the Tier 1 road to the Pavo flight.' },
{ mod:'EVP', q:'Do you need a Part 107 certificate to fly at a school event or a race?',
  opts:['Yes, every event flight needs one','No, events and races don\'t need one','Only when the flight is after dark','Only for races, not for games'], a:1,
  why:'Events and races don\'t need a Part 107 certificate. What they need is the Event Pilot path, your spotter, a mentor on site and a yes on the school\'s flight request form.' },
{ mod:'EVP', q:'Which drone does the club fly at events?',
  opts:['The Cinebot 35, a ducted cinewhoop with LED strips','A 5-inch freestyle quad, for speed and range','The Meteor 75 Pro, because it\'s the lightest','Any drone that\'s listed in the pilot\'s Drone Portfolio'], a:0,
  why:'Events fly the Cinebot 35 with its LED strips. A 5-inch is never flown at an event.' },
{ mod:'EVP', q:'Before a night game, what lighting do the FAA\'s rules require?',
  opts:['A flashing anti-collision light visible for 3 statute miles','LED strips on the arms, bright enough to see from the stands','A steady white light, visible from the crowd line','None, since a spotter watches it the whole time'], a:0,
  why:'The FAA allows flying at night or in twilight only with a lit anti-collision light visible for at least 3 statute miles, flashing fast enough to avoid a collision. It\'s on and checked before a night game. The Cinebot\'s LED strips help the spotter see it, but strips that don\'t flash or reach 3 statute miles don\'t meet the rule.' },
{ mod:'EVP', q:'You fly the Cinebot in goggles at an event. Who keeps it in sight?',
  opts:['The RPIC, watching your goggle feed on a screen','You, by keeping an eye on the OSD in your goggles','Your spotter, beside you, for the whole battery','The people standing along the crowd line'], a:2,
  why:'In goggles you can\'t see the drone, so the FAA\'s rules need a visual observer: your spotter, beside you, watching the aircraft itself the whole battery. A goggle feed or the OSD doesn\'t count.' },
{ mod:'EVP', q:'What does CLEAR from your spotter mean?',
  opts:['Stop and land now, the flight is over','The zone is empty, and you may arm','The video channel is free to use','The battery is charged and ready'], a:1,
  why:'CLEAR is the spotter\'s call that the zone is empty. Then, and only then, you may arm.' },
{ mod:'EVP', q:'How far inside the crowd line do flight paths stay?',
  opts:['At least 10 feet','At least 100 feet','As far as the organizer asks','At least 25 feet'], a:3,
  why:'A rope, cone or tape line holds the crowd back, and every flight path stays at least 25 feet inside it.' },
{ mod:'EVP', q:'What is the OUT in an event flight zone?',
  opts:['An abort direction that is always kept empty','The gap in the tape that the crowd walks through','Where the charging table and spare packs go','The spot where the spotter stands to watch'], a:0,
  why:'The OUT is the abort direction, and it\'s always empty, so there\'s always somewhere safe to send the drone.' },
{ mod:'EVP', q:'The organizer wants the drone closer to the crowd than the line allows. You:',
  opts:['Fly it, since the organizer is running the event','Do one quick pass over them, high and fast','Ask the mentor on site; if no, the shot changes','Move the line closer to the crowd yourself'], a:2,
  why:'Closer than the line allows is the mentor on site\'s call. If the answer is no, the shot changes, not the line. Nothing flies over anyone who isn\'t crew.' },
{ mod:'EVP', q:'How is the Event Pilot checkpoint judged?',
  opts:['In one flight at a real event, signed off by a mentor on site','By this quiz alone, scored at 80 percent on the kiosk','With a one-minute sim flight recorded on the IC kiosk','With a photo of your flight zone, submitted on the club website'], a:0,
  why:'The checkride is a real school event or race. Your zone is set up and briefed, your spotter is beside you, and a mentor on site watches in person and signs it off: one flight, two attempts a day. The quiz is the knowledge part, done first.' },
{ mod:'EVP', q:'You passed Event Pilot last week. May you fly at tonight\'s game on campus?',
  opts:['Yes, Tier 3 is standing permission for every school event','Only with a yes on the school\'s flight request form','Yes, as long as a mentor is on site to watch you fly','Yes, as long as your spotter and the organizer agree'], a:1,
  why:'Passing never equals permission. Every campus flight, events included, needs a yes on the school\'s flight request form, filed at least 24 hours ahead. For events, a mentor files it.' }
];
