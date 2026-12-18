# Brophy FPV Club — notes for Claude

Formerly "Brophy UAV" (renamed 2026-10-12). Site: https://elmagoct.github.io/brophy-fpv-club/
(repo ElMagoCT/brophy-fpv-club, pushes publish). The kiosk pushes `data.json`, so **pull first**.
Kiosk: `../brophy-fpv-club-kiosk/` (has its own CLAUDE.md); API: `../brophy-fpv-club-api/`
(brophy-fpv-club-api.netlify.app).

- Kiosk-side identifiers (`C:\BrophyUAV*`, `BrophyUAV.exe`, `brophy-uav.ico`,
  scheduled-task names) were kept on purpose. Never create a repo under an old
  `brophy-uav-*` name: the kiosks' clones still use GitHub's rename redirect.
  Old site URLs redirect via the user-site repo ElMagoCT/elmagoct.github.io
  (`elmagoct.github.io/`, map in `redirect.js`).
- Dark mode (2026-10-18): `theme.js` in `<head>` sets `<html data-theme>` from
  localStorage `fpv.theme.v1` (light/auto/dark switch appended to `<footer>`); the
  dark palette is the block at the end of `site.css`. Only Home, Fly, Pilot Path -
  Ground School and the admin console have their own stylesheets.
- Posters (`posters/src/`, 2026-10-23): `drones.py` renders the drones/gates as SVG,
  `gen_map.py` writes 02-cert + 03-06 from `flightschool/badges.js`, `build.py` makes
  the PDFs (run it in the background: Chrome can take >2 min for six sheets).
- Roster (2026-11-26): names come from `GET /api/roster` via `roster.js` (falls back to
  `data.json` names); new pilots add themselves on `join/` (the sims' QR). No free-text
  name entry anywhere. `config.js` = API address + `FPV.post`, the one helper for every
  pilot-side POST (it adds `X-Pilot-Token` and keeps refused writes in an outbox; sign-out clears it, a shared computer keeps it in sessionStorage, every waiting caller is settled after a replay).
  `fs.pilot.v1.slug` is the roster key; look a pilot up with
  `Roster.keys/row/awards/progress/submissions` so aliases count.
- Sign-in only (2026-12-01, Micah: "sign in only via Google or email code, remove selecting a
  profile"). Nobody picks a name on the site any more. The site-bar button says Sign in and opens
  the sheet (`auth.js` `sheet()`: Google, or a school email -> 6-digit code; no PIN, no name
  list); signed in it shows the profile panel and Sign out. `SiteNav.open()` = the sheet when
  signed out, so every page's old "pick your name" path now asks for a sign-in. The token
  (`fpv.auth.v1`) is the source of truth: `config.js` makes `fs.pilot.v1` follow it on every
  load (cleared with no token; rewritten only when the slug differs), and `site.js follow()`
  writes a roster rename/merge into the token too (`FPV.setPilot(old, new)`, only the token
  that is `old`'s), or the two flip it and Clearance reloads forever. "Shared
  computer" keeps the token in one tab (sessionStorage); that tab beats `fpv.shared.beat.v1`
  every 30 s so other tabs leave its pick alone. One signed-in pilot per browser (review
  2026-12-01): every sign-in/out writes `fpv.auth.who.v1` {slug or null, at}; a tab drops its
  own sessionStorage token (and outbox) when that stamp is newer and names someone else or
  nobody, or when a localStorage token for someone else sits beside it (always the newer one:
  a browser signed in two ways before the change has no stamp). That is `reconcile`, at load
  and on `storage`; it settles callers waiting on the dropped writes and closes an open sheet
  (`FPVAuth.close`), and `flush()` settles any waiting caller whose write is gone (another
  tab sent it). `FPV.auth()` is the newer of the sessionStorage and localStorage tokens (`at`).
  A tab without a token of its own says "Signed in on another tab"; its Sign out signs that
  tab out too. `FPV.post` sends `X-Pilot-Token`
  whenever there is a token; `FPV.authCfg()` counts only a 2xx JSON with a mode, a failure is
  `{down:true}` and is read again next call. Join = the sign-in gate first, always (mode off
  or a failed config read show the reason there, the read failure with Try again): Google
  (needPilot -> the usual name checks, joined as First L.; the only way to the name form)
  plus "Already on the sims? Get a code at your school email"; no roster chips. The site
  bar's Sign in on Join sends `site:signin` to that gate instead of the sheet (GIS keeps one
  callback per page). Console: "School email" on a pilot's card is how a pilot gets email codes;
  "PIN code" shows only if the API turns PINs back on. **The API must be in `AUTH_MODE=required`
  (Google + email set up) before this site is live: with mode off nobody can sign in and every
  page shows signed out.** `auth.js` is still injected by `FPV.ui()`; don't name a local function
  `google` in it (shadows the GIS global). The sheet is a `<dialog>` opened with `showModal()`
  (above the card sheets `#dlg`; Escape closes only it). The course page opened on its own
  (`groundschool/gs-web.js`) waits for `config.js` before its first push/pull.
- Escape every name (open form). Pushing `main` publishes: work on a branch.
  Local test: serve the folder, set `localStorage['fpv.dev.api']` to a mock on localhost.
- Badge cards (2026-11-26, Pilot Path + Flight Clearance): one anatomy - kind/category,
  name, one line (`short` in badges.js, else `do`); one `.acts` row in a fixed order
  (Watch / "Video soon", quiz or TRUST test, Instructions, Resources, Submit); one
  `.stline` status line. Steps, ticks, time and approval live in the `<dialog class=sheet>`
  (`#dlg`; CSS in site.css). No `why` on cards. Videos are unlisted YouTube uploads on
  MT.Engineering since 2026-12-08 (`yt`/`ytLight` in `groundschool/gs-videos.js`; posters stay in
  `media/`, see `media/README.txt`). A new cut = a new upload and new ids. The home intro shows
  only while no pilot is picked on the device.
- Console Hours (2026-11-27, `admin/`): Hours and Reset hours on a pilot's card send signed
  `hours.adjust` / `hours.reset` commands through `postCommand` (the one signer), one command per
  sim PC (a reset is two: KIOSK-A, then KIOSK-B). A send with no clear answer keeps its id, and
  sending again with the same values reuses it (the API answers `already:true`, a 409 gets a new id);
  "Reset again" after a half-sent reset goes only to the PC that missed, under the id it failed with.
- Spotter is a Flight Clearance part (2026-12-01, Micah: "move the spotter badge to clearance and link
  the clearance page as the 6th tier 1 badge"). `badges.js`: tier 'cl', after Safe Flight (five parts),
  but NOT in the Meteor checkpoint's `needs` (Micah: "Safe Flight is a requirement for the Meteor, so no";
  it stays TRUST, Safe Flight, Pilot Agreement). Pilot Path shows those `needs` as ONE card, "Flight Clearance", sixth on the Tier 1 path
  (`clCard`/`clStatus`, links to ../clearance/, not a badge id), and as one box in the checkpoint's
  prerequisite panel. Home's certified list (`certified`, `CERT_PARTS`) needs Spotter too. Ids are
  unchanged; the kiosk's config.json still says tier 2 for Spotter (it never reads badge tiers).
- Rules 2026-12-01 (Micah, branch `rules-2026-12-01`): every flight checkride is two attempts
  a day (`ONE_GO`/`ONE_REC`; the API's `PER_DAY` and the sims' `$RecPerDay` match). FAA Event
  Exam = 25 questions (`qn` in badges.js AND gs-faa-quiz) and no event or race needs Part 107
  (the lessons keep Part 107 as FAA content). Bonus badge `part-107` (bench, `pdf: true`: Pilot
  Path's camera takes a photo or a PDF for it, like TRUST on Clearance). Safe Flight's Go / No-Go
  drill is quiz questions now; lesson `gs-saf-03` is `retired` (unlisted, id kept). Two sim
  computers in the IC, five simulator programs; "acro mode", never "rate mode". Sim Flight is
  recorded in Liftoff or Liftoff: Micro Drones. Posters were hand-edited only for these strings;
  `gen_map.py` output has drifted from badges.js (sheets 03/04) and still hard-codes a "Part 107"
  card on sheet 4, so regenerate + rebuild deliberately.
- Pilot Path decluttered (2026-12-01, Micah: "a cleaned version using the active formatting so people still
  know where everything is, it just looks less cluttered"). Same sections and order; the `<style id="declutter">`
  block after the site.css link does most of it: no tan header box, How it works folded, one solid button per
  card (Watch outlined, Instructions / Resources / not-yet actions as links), plain-text permit note. The
  Flying-as box (`#pilot`) is hidden (the site bar's Sign in / profile does that job; its elements still exist
  for the script), and the overview video is a button (`#ovwBtn`, `ovwOpen()`) that plays it in `#dlg`.
- Flight Clearance decluttered the same way (2026-12-01, Micah: "apply similar formatting to the clearance page"):
  `<style id="declutter">` after the site.css link, no tan header box, `#who` hidden, both status cards kept,
  the overview (`flight-overview`) a button (`#ovwBtn`, `ovwOpen()`) that plays it in `#dlg`. How it works is
  collapsed by default for everyone on both pages (Micah); Clearance no longer opens it until certified.
- Building video (2026-12-04): the `building` entry in `gs-videos.js` (now YouTube, posters in `media/`).
  Made like the other remakes (Micah's ElevenLabs voice, dark + light, burned-in captions, poster = the
  2.0 s frame). The source is NOT in this repo: it is a code-drawn film on Micah's Windows PC in
  `C:\Users\micah\fpv-gs-videos\` (`building/script.txt`, `film.html`; `tools/` = align.py whisper
  timing, timing.py captions, render.js Puppeteer -> ffmpeg). Cards still on "Video soon" have no video yet.
- Console tab (2026-12-04, Micah: "the instructor console automatically pops up for people who are signed
  into a mentor account ... a 4th tab ... needs to be cleaned up"). `site.js` adds a Console link to the site bar,
  shown only when signed in (token) AND a mentor (`isMentor`: the API's latest signed decision on the
  `mentor` badge wins, else the kiosk snapshot's badges). The console opens with Google alone since
  2026-12-06 (branch `console-google`, Micah: "no console password, just the login with google is enough"):
  admin.js asks the API's `/api/console` for the instructor key with the Google token (PIN/email sign-ins
  are refused). The key lives sealed on the API, stored once when a Google-signed-in mentor types the
  password in the console; if the API can't be reached the password form still shows. The key stays in
  memory only (never localStorage: the elmagoct.github.io origin is shared); "Close console" drops it. Console cleanup: a static site bar (its CSP blocks site.js), views Review / Pilots & badges /
  Sim kiosks, long explanations folded into `<details class="how">`, kiosk buttons grouped
  (`GROUPS`/`ACTIONS` in admin.js; the minutes/log inputs sit next to their buttons via `#actHold`).
- Drawing-sheet look + home flight (2026-12-17, branch `geometric-look`; LIVE since 2026-12-17, Micah: "go ahead and publish it", pushed to main as 75fda5d). Micah picked
  concept D of five: paper and pencil, geometric, "no unnecessary fluff". `sheet.css` is linked last on every page
  (selectors start with `:root` to outrank the pages' own styles): one hand lettering in capitals at weight 400
  (the hand font has no bold), square flat one-line boxes, a ruled site bar with the club mark (`site.js`).
  Home opens with `#flight` (`home/flight.js`, three.js in `vendor/`). Third cut, same day (Micah: "way more
  realistic ... textures ... look like outdoors ... start from above the chapel, down through an arch, out through
  the row of palm trees and out the gate at the road, looking at Brophy, then up and away ... billboards permanent,
  on roofs ... rings and drones everywhere ... mountain / forest landscape ... not too demanding"): a lit, shadowed,
  textured model (textures are painted on canvases in the script, no image files) built from his Google Earth
  recording (`Videos\Screen Recordings\Screen Recording 2026-12-07 235018.mp4` on his PC) over OpenStreetMap
  outlines (`home/campus.json`, made by `home/tools/make_campus.py`; the footer credits it, keep that line).
  Google's own 3D model cannot be downloaded. Dark scheme = dusk. One course (`pts`): beside the tower cross, through
  the belfry arch, over the colonnade, along the palm walk through five Crystal Gates (= the five clearance parts,
  the sign's checklist ticks), the club-drone case opens and three join, out the arched street gate, "your own"
  drones join, then the camera overtakes, looks back at Brophy and climbs away. The mountains, pine hills and park
  west of Central are invented scenery (his ask), not Phoenix. Signs (`BD`) are fixed in the scene; their words are
  the HTML `.fl-board[data-b]` boxes (400 x 240) mapped on with a matrix3d. `.fl-prog` is the progress rail.
  The gate is the real ring (`home/gate.bin`, CC BY-NC-SA). `--rust` is the logo red; tab icon
  `media/brophy-fpv-icon.svg`. Without WebGL it is a plain header. The old header is `header.title#lab`.
  Fourth cut, same day (Micah: "everything that's not Brophy, mountains ... the drones shouldn't fly in sync, our
  motion shouldn't control the drones ... go closer to the signs ... background like the poster background") -
  this replaces the route and scenery described above: only the campus and Central are modelled (`KEEP`), pine
  forest and mountains start right outside; no off-campus buildings, no church. Drones fly their course (`pts`,
  still through the belfry arch) on the clock; scroll moves only the camera, on its own rail (`cpts`): down from
  over the chapel while tilting up, past the tower (never through it), no pause, through the gates and street
  gate, over a two-sided sign on Central (Fly your own / Pilot Path), pan round to Brophy, tip down and fade the
  canvas into the page background. The camera turns toward each sign as it nears (`b.pull`). Club drones leave the
  case on the clock once the camera passes it. `media/sheet-bg.svg` (flat ridges, pines, dotted flight line) is
  the fixed background behind every page's cards (`body::before` in sheet.css). Later still (Micah: "I still want
  to fly through the chapel, just smoother"): the camera rail goes through the belfry arch too, dead centre, and
  the ending tilts up to bare sky, fades it into the paper and slides the page background up (`--bg-rise`). Last (Micah: "instead of flipping around,
  just make it transition when you fly over that second to last sign, and then put the last sign on flat"): no pan
  back to Brophy; the fade happens climbing over the Fly-your-own sign, and the Pilot Path sign is a flat card on
  the page background (`pathEl`), not a 3D sign.
- Live sky (2026-12-17, same branch; Micah: "make the background more colourful ... match the time of day, except
  exaggerated ... clouds ... rain when it was raining"). `sky.js` (added by `site.js`, so not on the admin console)
  puts `#fpv-sky` behind every page: a gradient for the device's hour (sunrise/sunset colours stretched over ~5 h
  each; pale set for the light scheme, deep set for dark), CSS clouds, rain streaks, and `media/sheet-bg.svg`.
  Cloud cover and rain come from open-meteo.com for Brophy's coordinates (an outside request, no key, cached 20 min
  in `fpv.wx.v1`; failure = clear sky). Test with `?sky=18`, `?sky=6.5,rain`, `?sky=13,,80`. That svg is the home
  flight's LAST FRAME drawn flat by `home/tools/make_ridges.py` (camera at the end of `cpts`, level, due west,
  58 degrees; shown `auto 100%` so it lines up): rerun it if `landH`, `KEEP` or the last rail point change. The
  flight paints its sky from `FPVSky.get()`, holds still for the last 7% of the scroll (`END`) and fades the
  canvas out over the matching picture; this supersedes the "tilt up to sky / `--bg-rise` / flat `pathEl` card"
  endings described above. The Pilot Path sign is a tall 3D sign in the forest (`BD.path`, `keep`: its HTML stays
  on after the fade). Later (Micah: "less static ... trees ... a slight scroll to the side ... some vertical scroll
  ... a little fog around the text and cards"): the picture is four layers (`media/sky-far|mid|near|fg.svg`, same
  script; `sheet-bg.svg` is now only the no-script fallback) that sway slowly and slide up with page scroll
  (`layers` in sky.js). `FPVSky.anchor` / `.hold` (set by the flight) keep them exactly as drawn until the flight
  ends. Fog = `.sky-fog` veil + a paper-coloured `text-shadow` on `body` (switched off inside cards, buttons,
  dialogs: add new boxed components to that list in sheet.css).
