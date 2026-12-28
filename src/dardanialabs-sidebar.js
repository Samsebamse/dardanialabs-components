/**
 * DardaniaLabs Sidebar Web Component
 * The webmail's left column, as one element any product can carry: the lockup
 * on top, the account under it, the product's own links, a row of tools at
 * the foot, and the two ways it gets out of the page's way.
 *
 *   A wide screen folds it to icons with the fold arrow. It stands on the
 *   column's edge, astride its line, on the screen's middle line; what
 *   stands at the column's foot pushes it up rather than sit under it, and it
 *   glides there. With arrow="top" it stands by the logo instead, as a phone's
 *   does: after the name, and folded after the D. A click on the logo folds
 *   and unfolds the column too, wherever the arrow stands. The D and
 *   the account's initial stand over the links' icons, open or folded: folding
 *   fades the name and moves them, with the icons, to the folded rail's
 *   centre line, the D drawing itself in again. The links fold with the column, in
 *   its time: each pill narrows round its icon while the label fades, and the
 *   tools at the foot, which change their layout, step out while it moves and
 *   come back where it stops. The choice is remembered per browser, one for
 *   wide windows and one for narrow ones (under 1200px, folded until opened),
 *   as the webmail does.
 *
 *   A phone keeps the page the whole width. The column waits past the left
 *   edge until <dardanialabs-sidebar-button> (the D with a small arrow after
 *   it, at the top left of the page) opens it over the page, under a scrim.
 *   The drawer's D stands exactly where the button's does, so it opens around
 *   a D that stays put while the name grows out of it; the arrow after the
 *   name, turned round, closes it again, as do the scrim, the D itself, a
 *   link chosen and Escape. A link that opens something over the drawer or
 *   switches something in place (a menu, the theme) leaves it open when it,
 *   or what holds it, carries data-dardanialabs-sidebar-keep. Closing plays
 *   the opening back.
 *
 * Usage:
 *   <dardanialabs-sidebar account="name@example.com" remember="panel">
 *     <a class="sidebar-item" href="/overview" title="Overview">
 *       <span class="sidebar-icon"><svg>…</svg></span>
 *       <span class="sidebar-label">Overview</span>
 *     </a>
 *     <a slot="account" href="/replies">a short line under the address</a>
 *     <div slot="drawer">shown in a phone's drawer only, under the account</div>
 *     <a slot="foot" class="sidebar-tool" href="/settings">
 *       <span class="sidebar-icon"><svg>…</svg></span>
 *       <span class="sidebar-label">Settings</span>
 *     </a>
 *   </dardanialabs-sidebar>
 *
 *   <header style="height: var(--dardanialabs-sidebar-bar)">   (phones only)
 *     <dardanialabs-sidebar-button></dardanialabs-sidebar-button>
 *   </header>
 *
 * The links stay in the page, where a framework's router can own them; they
 * are styled by a sheet this script adds once, scoped to the element. A link
 * is selected with class "active" or aria-current="page" (vue-router and most
 * others set one of the two). A product with links of its own markup (the
 * webmail's) slots them as they are and styles them itself; the default slot
 * lays its children out as a column, so one of them can take the height
 * that is left (flex: 1) and scroll inside itself.
 *
 * A child that stands at the column's foot (the webmail's task menu) can
 * carry data-dardanialabs-sidebar-foot: the fold arrow on the edge keeps
 * above it, as it keeps above the tools slotted as "foot".
 *
 * Whatever is slotted as "account" stands under the address, a line beside
 * the initial (the webmail's "Auto-reply is on"); folded, it goes and a dot
 * on the initial keeps saying there is something.
 *
 * Attributes (each also a property, for frameworks that set properties):
 *   account       the address under the lockup; none, no account line
 *   account-href  where the account line leads (the Panel's Profile), from the
 *                 initial and the address alike; on a phone it also puts the
 *                 drawer away. None, the line only says who is signed in
 *   account-current
 *                 the page it leads to is the one open: marked as a link's is
 *   service       the product's word under the name, in grey capitals
 *                 ("Panel", "Webmail"); none, the plain lockup
 *   arrow         where a wide screen's fold arrow stands: "edge", on the
 *                 column's edge at mid-height (the default), or "top", by the
 *                 logo. A phone's stands by the logo either way
 *   remember      a key for keeping the wide screen's fold in localStorage
 *   phone-max     the widest window that counts as a phone, px (default 767)
 *   collapsed     folded to icons, on a wide screen (reflected)
 *   open          the drawer open, on a phone (reflected)
 *   fold-label, unfold-label, close-label
 *                 words for the controls (default English)
 *
 * The element also marks itself `phone` while the window is a phone's, and
 * `moving` while the wide column folds or unfolds (what cannot follow it can
 * step out meanwhile, as the foot's tools do).
 *
 * What it tells the page:
 *   --dardanialabs-sidebar-width on <html>: the column's width beside the page
 *     (252px open, 78px folded, 0 on a phone), for the page's own margin.
 *   --dardanialabs-sidebar-fold on <html>: the fold's duration and easing, for
 *     the transition of that margin, so the page moves with the column (0s for
 *     a reader who asks for less motion).
 *   dardanialabs-sidebar-change event, detail { collapsed, open, phone }.
 *   dardanialabs-sidebar-account event, detail { href }, as the account line is
 *     chosen with an account-href: a page whose router goes there itself
 *     cancels it (preventDefault), and the browser then loads nothing.
 *   While the drawer is open, elements carrying data-dardanialabs-sidebar-page
 *   are inert, so the keyboard cannot wander under the scrim, and the page
 *   does not scroll.
 *
 * Theming (custom properties, inherited; defaults are the webmail's dark):
 *   --dardanialabs-sidebar-bg, -line, -text, -text-hi, -hover, -selected
 *   --dardanialabs-sidebar-initial   the account's initial (default the hot accent)
 *   --dardanialabs-sidebar-note      the dot of a folded account line (default green)
 *   --dardanialabs-sidebar-service   the service word (default the column's text)
 *   --dardanialabs-sidebar-arrow     the arrows, a phone's too (default the accent), and
 *   --dardanialabs-sidebar-arrow-hot the fold arrow under the pointer (default the hot accent)
 *   --dardanialabs-accent, --dardanialabs-accent-hot
 *   --dardanialabs-sidebar-bar   the phone's top bar height (default 56px)
 * The phone's menu button reads the same ones, so they are set where both inherit them.
 * The element sets no font of its own: the page's, inherited from where the
 * element stands, is the column's and its links'.
 */

(() => {
  const OPEN = 252;     // the webmail's 18rem on its 14px root
  const CLOSED = 78;    // folded: the D on the icons' centre line, its arrow beside it
  const HEAD = 64;      // the logo band's height, open or folded
  const ICON_X = 28;    // open, the links' icons' middle: the pill's 17.5px padding and half the 21px icon
  const NARROW = 1200;  // under this, a wide screen starts folded
  // The fold's one time: the column, its links and the page beside it move in it
  const FOLD_MS = 300;
  const FOLD = `${FOLD_MS}ms cubic-bezier(.4, 0, .2, 1)`;

  // The D's strokes on a 100-unit canvas; the arrow on the D's own canvas,
  // three fifths of the D's height (whose ink runs 5 to 91) on its middle line
  const D = '<path class="mark-l" pathLength="100" d="M32 12 V84 H58"/>'
    + '<path class="mark-c" pathLength="100" d="M32 12 H56 Q88 12 88 47 Q88 84 58 84"/>';
  const ARROW_POINTS = '0,22.2 9.39,22.2 22.29,48 9.39,73.8 0,73.8 12.9,48';
  const ARROW = '<svg class="arrow" viewBox="0 0 22.29 100" focusable="false" aria-hidden="true">'
    + `<polygon points="${ARROW_POINTS}"/></svg>`;
  // The same arrow cropped to its ink: the fold arrow is this arrow alone, wherever it stands
  const TAB_ARROW = '<svg viewBox="0 22.2 22.29 51.6" focusable="false" aria-hidden="true">'
    + `<polygon points="${ARROW_POINTS}"/></svg>`;

  const vars = `
    --bg: var(--dardanialabs-sidebar-bg, #121216);
    --line: var(--dardanialabs-sidebar-line, #33333d);
    --text: var(--dardanialabs-sidebar-text, #9b9ba6);
    --text-hi: var(--dardanialabs-sidebar-text-hi, #f2f2f4);
    --hover: var(--dardanialabs-sidebar-hover, #1a1a20);
    --selected: var(--dardanialabs-sidebar-selected, #22222a);
    --accent: var(--dardanialabs-accent, #d42b2b);
    --accent-hot: var(--dardanialabs-accent-hot, #ff4444);
    --arrow: var(--dardanialabs-sidebar-arrow, var(--accent));
    --arrow-hot: var(--dardanialabs-sidebar-arrow-hot, var(--accent-hot));
    --initial: var(--dardanialabs-sidebar-initial, var(--accent-hot));
    --note: var(--dardanialabs-sidebar-note, #3fb864);
    --service: var(--dardanialabs-sidebar-service, var(--text));
    --bar: var(--dardanialabs-sidebar-bar, 56px);
  `;

  // ---- The links, in the page: one sheet, scoped to the element --------------
  // Gmail's pills, running off the column's left edge; folded, each icon alone
  // in its pill on the rail's centre line. The tools at the foot: icon over
  // label, a row of tiles; folded, a stack of icons.
  // Every rule says what a page's own link rules might otherwise add (a
  // transition on every property, a glow on hover): the pills move with the
  // column, not after it, and only in what the fold changes.
  const PAGE_CSS = `
:root { --dardanialabs-sidebar-fold: ${FOLD}; }
@media (prefers-reduced-motion: reduce) {
  :root { --dardanialabs-sidebar-fold: 0s; }
}

dardanialabs-sidebar .sidebar-item {
  display: flex; align-items: center; gap: 14px;
  height: 40px; margin: 0 10.5px 0 0; padding: 0 17.5px;
  border-radius: 0 20px 20px 0;
  color: var(--dardanialabs-sidebar-text, #9b9ba6);
  font: inherit; font-size: 14px; line-height: 40px; text-align: left;
  text-decoration: none; text-shadow: none; white-space: nowrap; overflow: hidden;
  background: none; border: 0; cursor: pointer; box-sizing: border-box;
  width: calc(100% - 10.5px); transition: none;
}
dardanialabs-sidebar .sidebar-item:hover,
dardanialabs-sidebar .sidebar-item:focus-visible {
  color: var(--dardanialabs-sidebar-text-hi, #f2f2f4);
  background: var(--dardanialabs-sidebar-hover, #1a1a20);
  text-shadow: none; outline: none;
}
dardanialabs-sidebar .sidebar-item:focus-visible,
dardanialabs-sidebar .sidebar-tool:focus-visible {
  box-shadow: inset 0 0 0 2px var(--dardanialabs-accent-hot, #ff4444);
}
dardanialabs-sidebar .sidebar-item.active,
dardanialabs-sidebar .sidebar-item[aria-current="page"],
dardanialabs-sidebar .sidebar-tool.active,
dardanialabs-sidebar .sidebar-tool[aria-current="page"] {
  color: var(--dardanialabs-sidebar-text-hi, #f2f2f4);
  font-weight: 600;
  background: var(--dardanialabs-sidebar-selected, #22222a);
}
dardanialabs-sidebar .sidebar-icon {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  min-width: 21px; line-height: 1;
}
dardanialabs-sidebar .sidebar-label { overflow: hidden; text-overflow: ellipsis; }

/* Folded: the pill narrows round its icon, which the padding stands on the
   rail's centre line (half the rail inside its 1px edge, less the 7.7px margin
   and half the 21px icon), so the icon slides there rather than jumping. The
   width keeps its 100%, which follows the column as it moves. The label
   fades where it stands, and while the column moves or stays folded it keeps
   its width, cut off by the pill's edge rather than squeezed to an ellipsis. */
dardanialabs-sidebar[collapsed]:not([phone]) .sidebar-item {
  width: calc(100% - 15.4px);
  margin: 0 7.7px; padding: 0 0 0 ${(CLOSED - 1) / 2 - 18.2}px; border-radius: 20px;
}
dardanialabs-sidebar[collapsed]:not([phone]) .sidebar-item .sidebar-label { opacity: 0; }
dardanialabs-sidebar[collapsed]:not([phone]) .sidebar-item .sidebar-label,
dardanialabs-sidebar[moving]:not([phone]) .sidebar-item .sidebar-label { flex: none; }

dardanialabs-sidebar .sidebar-tool {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
  gap: 2px; min-width: 0; margin: 4.9px 2.1px 0; padding: 7.7px 0 6px;
  border-radius: 8.4px; color: var(--dardanialabs-sidebar-text, #9b9ba6);
  font: inherit; line-height: 1; text-decoration: none; text-shadow: none;
  background: none; border: 0; cursor: pointer; transition: none;
}
dardanialabs-sidebar .sidebar-tool:hover,
dardanialabs-sidebar .sidebar-tool:focus-visible {
  color: var(--dardanialabs-sidebar-text-hi, #f2f2f4);
  background: var(--dardanialabs-sidebar-hover, #1a1a20);
  text-shadow: none; outline: none;
}
dardanialabs-sidebar .sidebar-tool .sidebar-label {
  max-width: 100%; font-size: 10px; line-height: 1.15; text-align: center;
  white-space: normal; overflow-wrap: break-word;
}
dardanialabs-sidebar[collapsed]:not([phone]) .sidebar-tool {
  flex: none; justify-content: center; height: 40px; margin: 0 7.7px; padding: 0;
}
dardanialabs-sidebar[collapsed]:not([phone]) .sidebar-tool .sidebar-label { display: none; }

/* The fold, after the first paint and for a reader who has not asked for
   less motion: the pills in the column's time, the labels fading as the name
   does. A row of tiles cannot glide into a stack, so the tools step out at
   once and fade in, in their new layout, when the column has arrived. */
@media (prefers-reduced-motion: no-preference) {
  dardanialabs-sidebar[ready]:not([phone]) .sidebar-item {
    transition: width ${FOLD}, margin ${FOLD}, padding ${FOLD}, border-radius ${FOLD};
  }
  dardanialabs-sidebar[ready]:not([phone]) .sidebar-item .sidebar-label { transition: opacity .3s ease .1s; }
  dardanialabs-sidebar[ready][collapsed]:not([phone]) .sidebar-item .sidebar-label { transition: opacity .15s ease; }
  dardanialabs-sidebar[ready]:not([phone]) .sidebar-tool { transition: opacity .15s ease; }
  dardanialabs-sidebar[moving]:not([phone]) .sidebar-tool { opacity: 0; transition: none; }
}

/* A phone's drawer: rows at the touch minimum (44px), the tools taller */
dardanialabs-sidebar[phone] .sidebar-item {
  height: 44.1px; line-height: 44.1px; border-radius: 0 22.05px 22.05px 0;
}
dardanialabs-sidebar[phone] .sidebar-tool {
  gap: 2.8px; height: 54.6px; margin: 4.2px 2.1px 0; padding: 7.7px 0 0; box-sizing: border-box;
}
`;

  function addPageSheet() {
    if (document.getElementById('dardanialabs-sidebar-style')) return;
    const style = document.createElement('style');
    style.id = 'dardanialabs-sidebar-style';
    style.textContent = PAGE_CSS;
    document.head.appendChild(style);
  }

  // ---- The column itself ------------------------------------------------------
  const COLUMN_CSS = `
:host {
  ${vars}
  position: fixed; top: 0; bottom: 0; left: 0; z-index: 100;
  display: block; width: ${OPEN}px;
  color: var(--text-hi);
}
:host([collapsed]:not([phone])) { width: ${CLOSED}px; }
:host([ready]:not([phone])) { transition: width ${FOLD}; }

.column {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  background: var(--bg); border-right: 1px solid var(--line);
  overflow: hidden; box-sizing: border-box;
}

/* The lockup: its canvas is 560 x 120 and draws the D's ink at x 31-101 and
   y 15-101, so the D's middle is 66 units in and 58 down. --lock-h sizes it
   and --d-x places that middle: over the open links' icons here. */
.head {
  --lock-h: 52.5px; --d-x: ${ICON_X}px;
  position: relative; flex: none; display: flex; align-items: center;
  height: ${HEAD}px; overflow: hidden;
}
.lockup {
  display: block; flex: none; margin-left: calc(var(--d-x) - 66 * var(--lock-h) / 120);
  cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
}
.lockup svg { display: block; height: var(--lock-h); width: auto; overflow: visible; }
.lockup path { fill: none; stroke-width: 14; stroke-dasharray: 100; stroke-dashoffset: 0; }
.mark-l { stroke: var(--accent); }
.mark-c { stroke: var(--text-hi); }
.word { fill: var(--text-hi); font-family: "Segoe UI", system-ui, -apple-system, sans-serif; }
.word-l { fill: var(--accent); }
/* The service word: under the name, from its first letter, inside the same
   canvas (its capitals stand at y 90-106), so nothing else moves for it. It
   comes and goes with the name. */
.word.service { fill: var(--service); }
.word.service:empty { display: none; }
.back { display: none; }

/* The account: an initial on the same centre line as the D, then the address.
   Folded, it moves with the D to the rail's centre line, in the column's time. */
.account {
  flex: none; display: flex; align-items: center; gap: 9.8px;
  height: 40px; padding: 0 10.5px 0 calc(var(--d-x, ${ICON_X}px) - 13.3px);
  overflow: hidden; white-space: nowrap; color: var(--text-hi); cursor: default;
  --d-x: ${ICON_X}px;
}
/* Where the account line leads: a pill as the links' are, the whole line's, under the initial and the address,
   which let the pointer through to it. The line slotted under the address stays above it. */
.account { position: relative; }
.way {
  position: absolute; inset: 0 10.5px 0 0; border-radius: 0 20px 20px 0;
  -webkit-tap-highlight-color: transparent;
}
.way[hidden] { display: none; }
.way:hover, .way:focus-visible { background: var(--hover); outline: none; }
.way:focus-visible { box-shadow: inset 0 0 0 2px var(--accent-hot); }
.way[aria-current] { background: var(--selected); }
.way:not([hidden]) ~ .initial, .way:not([hidden]) ~ .mail { position: relative; pointer-events: none; }
.note { position: relative; }
:host([collapsed]:not([phone])) .way { inset: 0 7.7px; border-radius: 20px; }
:host([ready]:not([phone])) .way { transition: inset ${FOLD}, border-radius ${FOLD}; }
:host([collapsed]:not([phone])) .account { --d-x: ${CLOSED / 2}px; }
:host([ready]:not([phone])) .account { transition: padding-left ${FOLD}; }
.account[hidden] { display: none; }
.initial {
  position: relative;
  flex: none; display: flex; align-items: center; justify-content: center;
  width: 26.6px; height: 26.6px; border-radius: 50%;
  font-size: 12.6px; font-weight: 700;
  color: var(--initial); background: color-mix(in srgb, var(--initial) 16%, transparent);
}
.mail { overflow: hidden; text-overflow: ellipsis; font-size: 13.3px; font-weight: 500; }

/* A line under the address: the two share the initial's height, the initial
   beside both. Folded, the line goes (and out of the keyboard's way), and a
   dot on the initial keeps saying it. */
.note { display: none; }
.account.noted {
  display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto auto;
  align-content: center; column-gap: 9.8px;
}
.account.noted .initial { grid-row: 1 / span 2; align-self: center; }
.account.noted .mail { grid-column: 2; line-height: 1.25; }
.account.noted .note { display: block; grid-column: 2; min-width: 0; overflow: hidden; }
:host([collapsed]:not([phone])) .note { visibility: hidden; transition: opacity .15s ease, visibility 0s linear .15s; }
:host([collapsed]:not([phone])) .account.noted .initial::after {
  content: ""; position: absolute; top: -.7px; right: -.7px;
  width: 7.7px; height: 7.7px; border-radius: 50%;
  background: var(--note); box-shadow: 0 0 0 2px var(--bg);
}

.drawer { display: none; }
.body {
  flex: 1; min-height: 0; padding: 8px 0;
  overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain;
  display: flex; flex-direction: column;
}
/* More links than fit: a thin bar in the column's own colours, where the browser's
   would be broad and white. A phone's own lies over the links and stays. */
:host(:not([phone])) .body::-webkit-scrollbar { width: 7px; }
:host(:not([phone])) .body::-webkit-scrollbar-track { background: transparent; }
:host(:not([phone])) .body::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--text) 40%, transparent); border-radius: 4px;
}
:host(:not([phone])) .body::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--text) 75%, transparent); }
@supports not selector(::-webkit-scrollbar) {
  .body { scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--text) 40%, transparent) transparent; }
}
.foot {
  flex: none; display: flex; height: 60.2px; padding: 0 7px; margin: 4.2px 0;
  border-top: 1px solid var(--line); box-sizing: border-box;
}
.foot:not(.filled) { display: none; }
/* Folded, the tools stand one under another, 40px each (--tools, their count),
   under the line and 4px of air: a height the fold can glide to */
:host([collapsed]:not([phone])) .foot { height: calc(5px + var(--tools, 0) * 40px); }
:host([ready]:not([phone])) .foot { transition: height ${FOLD}; }
:host([phone]) .foot { height: auto; margin: 4.2px 0 5.6px; }

/* Folded: the name and the address fade out quicker than the column closes,
   gone before its edge reaches them; the D draws itself in again, where it is
   (only as it folds: a page opening folded just has it) */
.word, .mail, .note { transition: opacity .3s ease .1s; }
:host([collapsed]:not([phone])) .word,
:host([collapsed]:not([phone])) .mail,
:host([collapsed]:not([phone])) .note { opacity: 0; }
:host([collapsed]:not([phone])) .word,
:host([collapsed]:not([phone])) .mail { transition: opacity .15s ease; }
:host([folding][collapsed]:not([phone])) .lockup path { animation: draw .7s cubic-bezier(.5, 0, .2, 1) both; }
:host([folding][collapsed]:not([phone])) .lockup .mark-c { animation-delay: .18s; }
:host([collapsed]:not([phone])) .foot { flex-direction: column; padding: 4px 0 0; }

@keyframes draw { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes undraw { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 100; } }

/* Folded, the D moves to the rail's centre line, over the icons, at the
   phone's size (--fold-d: the D's middle, --fold-s: the phone's 44.8px lockup
   over this one's 52.5px). */
.head { --fold-d: ${CLOSED / 2}px; --fold-s: .85333; }
:host([collapsed]:not([phone])) .lockup {
  transform: translateX(calc(var(--fold-d) - var(--d-x))) scale(var(--fold-s));
}
.lockup { transform-origin: calc(66 * var(--lock-h) / 120) calc(58 * var(--lock-h) / 120); }
:host([ready]:not([phone])) .lockup { transition: transform ${FOLD}; }

/* The fold arrow: the brand arrow alone, in a colour of its own (--arrow). It
   points the way the column will go, moves with the column, and turns, slower
   than the column moves. */
.toggle {
  position: absolute; z-index: 5;
  display: flex; align-items: center; box-sizing: border-box; padding: 0;
  border: 0; border-radius: 4px; background: none; color: var(--arrow); cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color .3s ease;
}
.toggle svg {
  display: block;
  transform: rotate(180deg);
  transition: transform .45s cubic-bezier(.5, 0, .2, 1);
}
.toggle polygon { fill: currentColor; }
:host([collapsed]) .toggle svg { transform: none; }
.toggle:hover, .toggle:focus-visible { color: var(--arrow-hot); }
.toggle:focus-visible { outline: 2px solid var(--accent-hot); }
:host([ready]:not([phone])) .toggle { transition: color .3s ease, top ${FOLD}, left ${FOLD}; }

/* On the edge: 16 x 37, astride the line, 10px of it over the page. Its
   24 x 40 button reaches no further out than the arrow itself, so the page
   keeps its clicks. It stands on the screen's middle line; what stands at the foot
   (--foot-room) pushes it up, the head and the account (--head-room) hold it
   down, 8px clear of each, and it glides there in the fold's time.
   It is drawn on a layer of its own (will-change): on the column's, what
   reached over the page widened that layer, and a graphics card left an old
   frame of the column's edge there, a second line beside it. */
:host(:not([arrow="top"])) .toggle {
  left: calc(100% - 14px);
  top: clamp(var(--head-room, ${HEAD}px) + 8px, 50% - 20px, 100% - var(--foot-room, 0px) - 48px);
  justify-content: flex-end; width: 24px; height: 40px;
  will-change: transform;
}
:host(:not([arrow="top"])) .toggle svg { width: 16px; height: 37px; }

/* By the logo: the header's own, at the header's size, on the D's middle line,
   30 of the lockup's units clear of the name's last letter (--word-end), as a
   phone's is; folded, as far after the smaller D. */
:host([arrow="top"]) .toggle {
  top: 0; bottom: 0;
  left: calc(var(--d-x) - 66 * var(--lock-h) / 120 + (var(--word-end, 488) + 10) * var(--lock-h) / 120);
  padding: 0 6px calc(4 * var(--lock-h) / 120) calc(20 * var(--lock-h) / 120);
}
:host([arrow="top"]) .toggle svg { width: calc(22.29 * var(--lock-h) / 120); height: calc(51.6 * var(--lock-h) / 120); }
:host([arrow="top"]) .toggle:focus-visible { outline-offset: -4px; } /* clear of the folded header's edge, which hides the rest */
:host([arrow="top"][collapsed]) .toggle {
  left: calc(var(--fold-d) + (65 * var(--fold-s) - 20 - 22.29 * (1 - var(--fold-s)) / 2) * var(--lock-h) / 120);
}
:host([arrow="top"][collapsed]) .toggle svg { transform: scale(var(--fold-s)); }

.scrim { display: none; }

/* ---- The phone's drawer --------------------------------------------------- */
:host([phone]) { width: min(${OPEN}px, calc(100vw - 56px)); pointer-events: none; }
:host([phone]) .toggle { display: none; }
:host([phone]) .column {
  transform: translateX(-100%); visibility: hidden; box-shadow: none;
}
:host([phone][ready]) .column {
  transition: transform .25s ease .12s, box-shadow .25s ease .12s, visibility 0s linear .37s;
}
:host([phone][open]) .column {
  transform: none; visibility: visible; pointer-events: auto;
  box-shadow: 4px 0 18px rgba(0, 0, 0, .28);
  transition: transform .25s ease, box-shadow .25s ease, visibility 0s;
}

/* The header as tall as the page's bar, the D's middle 25px in, where the
   menu button draws its own, at the same size */
:host([phone]) .head { --lock-h: 44.8px; --d-x: 25px; height: var(--bar); }
:host([phone]) .account { --d-x: 25px; }
:host([phone]) .drawer { display: block; }

/* The arrow after the name's last letter (--word-end, in the lockup's units),
   on the D's middle line: the button runs the header's height and centres
   the arrow's canvas, the D's, as the lockup is centred. It starts after the
   name, never over its last letters, its ink 30 units clear of it. */
:host([phone]) .back {
  display: flex; position: absolute; top: 0; bottom: 0;
  left: calc(var(--d-x) - 66 * var(--lock-h) / 120 + (var(--word-end, 488) + 10) * var(--lock-h) / 120);
  align-items: center; padding: 0 1.5rem 0 calc(20 * var(--lock-h) / 120);
  background: none; border: 0; color: var(--arrow); cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.back svg {
  display: block; width: calc(22.29 * var(--lock-h) / 120); height: calc(100 * var(--lock-h) / 120);
  transform: rotate(180deg); transform-origin: 50% 48%;
  transition: transform .45s cubic-bezier(.5, 0, .2, 1) .1s;
}
.back polygon { fill: currentColor; }
.back:focus-visible { outline: 2px solid var(--accent-hot); outline-offset: -2px; border-radius: 6px; }

:host([phone]) .scrim {
  display: block; position: fixed; inset: 0; z-index: -1;
  background: rgba(0, 0, 0, .45); opacity: 0;
  transition: opacity .25s ease .12s;
}
:host([phone][open]) .scrim { opacity: 1; pointer-events: auto; transition: opacity .25s ease; }

/* Opening: the D draws itself in where the button's stood, the name and the
   address fade in beside it and the arrow turns round. Closing plays it back. */
:host([phone][open]) .lockup path { animation: draw .7s cubic-bezier(.5, 0, .2, 1) both; }
:host([phone][open]) .lockup .mark-c { animation-delay: .18s; }
:host([phone]:not([open])) .lockup path { animation: undraw .3s cubic-bezier(.5, 0, .2, 1) both; }
:host([phone]:not([open])) .lockup .mark-l { animation-delay: .08s; }
:host([phone]:not([open])) .word,
:host([phone]:not([open])) .mail,
:host([phone]:not([open])) .note { opacity: 0; transition: opacity .2s ease; }
:host([phone]:not([open])) .back { opacity: 0; transition: opacity .15s ease .15s; }
:host([phone]:not([open])) .back svg { transform: none; transition: transform .25s cubic-bezier(.5, 0, .2, 1); }

@media (prefers-reduced-motion: reduce) {
  :host, .column, .scrim, .word, .mail, .note, .foot, .back, .back svg, .toggle, .toggle svg, .lockup, .account, .way { transition: none !important; }
  .lockup path { animation: none !important; }
}
`;

  const boolAttr = (el, name, on) => (on ? el.setAttribute(name, '') : el.removeAttribute(name));

  class DardaniaLabsSidebar extends HTMLElement {
    static get observedAttributes() {
      return ['account', 'account-href', 'account-current', 'service', 'arrow', 'collapsed', 'open', 'phone-max', 'fold-label', 'unfold-label', 'close-label'];
    }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._onKeydown = this._onKeydown.bind(this);
      this._onPhoneChange = this._onPhoneChange.bind(this);
      this._onResize = this._onResize.bind(this);
      this._foldingTimer = null;
      this._movingTimer = null;
      this._resizeFrame = 0;
      this._narrow = null;
      this._locked = false;
      this._overflow = '';
      // The fold arrow's room, measured again whenever what bounds it changes size
      this._room = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this._placeToggle()) : null;
    }

    // Properties for frameworks that set properties; each reflects to its attribute
    get account() { return this.getAttribute('account') || ''; }
    set account(v) { v ? this.setAttribute('account', v) : this.removeAttribute('account'); }
    get accountHref() { return this.getAttribute('account-href') || ''; }
    set accountHref(v) { v ? this.setAttribute('account-href', v) : this.removeAttribute('account-href'); }
    get accountCurrent() { return this.hasAttribute('account-current'); }
    set accountCurrent(v) { boolAttr(this, 'account-current', v); }
    get service() { return this.getAttribute('service') || ''; }
    set service(v) { v ? this.setAttribute('service', v) : this.removeAttribute('service'); }
    get arrow() { return this.getAttribute('arrow') === 'top' ? 'top' : 'edge'; }
    set arrow(v) { v ? this.setAttribute('arrow', v) : this.removeAttribute('arrow'); }
    get remember() { return this.getAttribute('remember') || ''; }
    set remember(v) { v ? this.setAttribute('remember', v) : this.removeAttribute('remember'); }
    get collapsed() { return this.hasAttribute('collapsed'); }
    set collapsed(v) { boolAttr(this, 'collapsed', v); }
    get open() { return this.hasAttribute('open'); }
    set open(v) { boolAttr(this, 'open', v); }
    get phone() { return this.hasAttribute('phone'); }
    get phoneMax() { return parseInt(this.getAttribute('phone-max'), 10) || 767; }
    set phoneMax(v) { this.setAttribute('phone-max', String(v)); }

    connectedCallback() {
      addPageSheet();
      if (!this.shadowRoot.firstChild) this._render();
      this._watchPhone();
      this._narrow = window.innerWidth < NARROW;
      this._applyStoredFold();
      document.addEventListener('keydown', this._onKeydown);
      window.addEventListener('resize', this._onResize);
      this._sync();
      this._watchRoom();
      // Transitions only for what happens after the first paint
      requestAnimationFrame(() => requestAnimationFrame(() => boolAttr(this, 'ready', true)));
    }

    disconnectedCallback() {
      document.removeEventListener('keydown', this._onKeydown);
      window.removeEventListener('resize', this._onResize);
      this._room?.disconnect();
      cancelAnimationFrame(this._resizeFrame);
      this._phoneQuery?.removeEventListener('change', this._onPhoneChange);
      clearTimeout(this._foldingTimer);
      clearTimeout(this._movingTimer);
      boolAttr(this, 'moving', false);
      this._setPageLocked(false);
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this.shadowRoot.firstChild) return;
      if (name.startsWith('account')) this._renderAccount();
      else if (name === 'service') this._renderService();
      else if (name === 'arrow') this._renderArrow();
      else if (name === 'phone-max') { this._watchPhone(); this._sync(); }
      else if (name === 'collapsed') { this._move(); this._sync(); }
      else if (name === 'open') this._sync(oldValue !== null);
      else this._renderLabels();
    }

    /** Folds or unfolds the wide column, as the arrow and the logo do. */
    toggleFold() {
      if (this.phone) return;
      const collapsing = !this.collapsed;
      if (collapsing) {
        boolAttr(this, 'folding', true);
        clearTimeout(this._foldingTimer);
        this._foldingTimer = setTimeout(() => boolAttr(this, 'folding', false), 1200);
      }
      this.collapsed = collapsing;
      this._storeFold();
    }

    /** Opens or closes the phone's drawer. */
    toggleDrawer(force) {
      if (!this.phone) return;
      this.open = typeof force === 'boolean' ? force : !this.open;
    }

    // The wide column folding or unfolding, by the tab or not (the window
    // crossing 1200px, a framework's property), says so for the fold's time;
    // a page that opens folded, or a phone, has nothing moving
    _move() {
      if (!this.hasAttribute('ready') || this.phone) return;
      boolAttr(this, 'moving', true);
      clearTimeout(this._movingTimer);
      this._movingTimer = setTimeout(() => boolAttr(this, 'moving', false), FOLD_MS);
    }

    _render() {
      this.shadowRoot.innerHTML = `
        <style>${COLUMN_CSS}</style>
        <div class="column" part="column">
          <div class="head">
            <span class="lockup" role="img" aria-label="DardaniaLabs">
              <svg viewBox="0 0 560 120" focusable="false" aria-hidden="true">
                <g transform="translate(6,10)">${D}</g>
                <text class="word" x="118" y="79" font-size="58" font-weight="800" letter-spacing="-1.5">Dardania<tspan class="word-l">L</tspan>abs</text>
                <text class="word service" x="121" y="106" font-size="23" font-weight="700" letter-spacing="6"></text>
              </svg>
            </span>
            <button class="back" type="button">${ARROW}</button>
          </div>
          <div class="account" hidden><a class="way" hidden></a><span class="initial" aria-hidden="true"></span><span class="mail"></span><span class="note"><slot name="account"></slot></span></div>
          <div class="drawer"><slot name="drawer"></slot></div>
          <div class="body" part="body"><slot></slot></div>
          <div class="foot" part="foot"><slot name="foot"></slot></div>
        </div>
        <button class="toggle" type="button">${TAB_ARROW}</button>
        <div class="scrim"></div>
      `;
      const root = this.shadowRoot;
      // A mouse click leaves no focus on the tab, so no focus ring is left behind for a later key
      // press (a screenshot shortcut included) to draw; a key press on the tab keeps its focus.
      root.querySelector('.toggle').addEventListener('click', (event) => {
        if (event.detail > 0) event.currentTarget.blur();
        this.toggleFold();
      });
      root.querySelector('.back').addEventListener('click', () => this.toggleDrawer(false));
      root.querySelector('.scrim').addEventListener('click', () => this.toggleDrawer(false));
      // The logo does what the arrow does, for the pointer: it folds and unfolds the column, and on a phone the D
      // that opened the drawer closes it, standing where the button's was. The keyboard and a screen reader have the
      // arrow for it, a button with a name; to them the logo is the name only.
      root.querySelector('.lockup').addEventListener('click', () => {
        if (this.phone) this.toggleDrawer(false);
        else this.toggleFold();
      });
      // The account line leads where it is told to, and a phone's drawer goes as it is chosen. A router that goes
      // there itself cancels the event, and the link then loads nothing. A click with a key held, or not the main
      // button, is the browser's own (a new tab).
      root.querySelector('.way').addEventListener('click', (event) => {
        if (this.phone) this.toggleDrawer(false);
        const href = this.accountHref;
        if (!href || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const told = new CustomEvent('dardanialabs-sidebar-account', { bubbles: true, composed: true, cancelable: true, detail: { href } });
        if (!this.dispatchEvent(told)) event.preventDefault();
      });
      // A link chosen puts the drawer away, whatever its href says (the webmail's
      // contact groups are "#" and a handler); one marked to keep it (a menu
      // opening over it, a switch) leaves it open. Heard on the way down, so a
      // list widget that stops its clicks (the webmail's folders) still closes it.
      this.addEventListener('click', (event) => {
        const link = event.target.closest?.('a[href]');
        if (this.phone && this.open && link && !link.closest('[data-dardanialabs-sidebar-keep]')) this.toggleDrawer(false);
      }, true);
      const foot = root.querySelector('slot[name="foot"]');
      const showFoot = () => {
        const tools = foot.assignedElements().length;
        const box = root.querySelector('.foot');
        box.classList.toggle('filled', tools > 0);
        box.style.setProperty('--tools', String(tools));
      };
      foot.addEventListener('slotchange', showFoot);
      showFoot();
      // A child marked as the foot's may come later (a framework's render)
      root.querySelector('.body slot').addEventListener('slotchange', () => this._watchRoom());
      const note = root.querySelector('slot[name="account"]');
      const showNote = () => root.querySelector('.account').classList.toggle('noted', note.assignedElements().length > 0);
      note.addEventListener('slotchange', showNote);
      showNote();
      this._renderAccount();
      this._renderService();
      if (this.arrow === 'top') this._renderArrow();
      this._renderLabels();
      this._measureWord();
      document.fonts?.ready?.then(() => this._measureWord());
    }

    _renderAccount() {
      const account = this.shadowRoot.querySelector('.account');
      const mail = this.account;
      account.hidden = !mail;
      account.title = mail;
      account.querySelector('.initial').textContent = mail ? mail.charAt(0).toUpperCase() : '';
      const address = account.querySelector('.mail');
      address.textContent = mail;
      // A link says the address itself, so it is read out once
      const way = account.querySelector('.way');
      const href = this.accountHref;
      way.hidden = !href;
      const say = (el, name, value) => (value ? el.setAttribute(name, value) : el.removeAttribute(name));
      say(way, 'href', href);
      say(way, 'aria-label', href && mail);
      say(way, 'aria-current', href && this.accountCurrent && 'page');
      say(address, 'aria-hidden', href && 'true');
    }

    // The product's word under the name, and in the lockup's spoken name
    _renderService() {
      const service = this.service.trim();
      this.shadowRoot.querySelector('.service').textContent = service.toLocaleUpperCase('en');
      this.shadowRoot.querySelector('.lockup').setAttribute('aria-label', service ? `DardaniaLabs ${service}` : 'DardaniaLabs');
    }

    // On the edge the arrow stands beside the column, which hides what reaches out of it; by the
    // logo it is the header's own, and the first the keyboard comes to
    _renderArrow() {
      const root = this.shadowRoot;
      const toggle = root.querySelector('.toggle');
      if (this.arrow === 'top') root.querySelector('.head').append(toggle);
      else root.querySelector('.column').after(toggle);
      this._placeToggle();
    }

    _renderLabels() {
      const toggle = this.shadowRoot.querySelector('.toggle');
      const words = this.collapsed
        ? this.getAttribute('unfold-label') || 'Open the menu'
        : this.getAttribute('fold-label') || 'Fold the menu';
      toggle.setAttribute('aria-label', words);
      toggle.title = words;
      toggle.setAttribute('aria-expanded', String(!this.collapsed));
      this.shadowRoot.querySelector('.back').setAttribute('aria-label', this.getAttribute('close-label') || 'Close the menu');
    }

    // What bounds the fold arrow: the column itself (the window's height), the
    // head and the account above, the foot's tools and the children marked as
    // the foot's below
    _watchRoom() {
      const room = this._room;
      if (!room || !this.shadowRoot.firstChild) return;
      const root = this.shadowRoot;
      room.disconnect();
      [this, root.querySelector('.head'), root.querySelector('.account'), root.querySelector('.foot'),
        ...this.querySelectorAll(':scope > [data-dardanialabs-sidebar-foot]')].forEach((el) => room.observe(el));
    }

    // The room of the arrow on the edge, for its CSS to keep it in: how far down the head and
    // the account reach, and how far up from the column's bottom the foot does
    _placeToggle() {
      if (this.phone || this.arrow === 'top') return;
      const root = this.shadowRoot;
      const column = root.querySelector('.column').getBoundingClientRect();
      if (!column.height) return;
      const account = root.querySelector('.account');
      const above = (account.hidden ? root.querySelector('.head') : account).getBoundingClientRect().bottom - column.top;
      let below = 0;
      const box = root.querySelector('.foot');
      if (box.classList.contains('filled')) below = column.bottom - box.getBoundingClientRect().top;
      this.querySelectorAll(':scope > [data-dardanialabs-sidebar-foot]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height) below = Math.max(below, column.bottom - r.top);
      });
      const toggle = root.querySelector('.toggle');
      toggle.style.setProperty('--head-room', `${Math.round(above)}px`);
      toggle.style.setProperty('--foot-room', `${Math.round(below)}px`);
    }

    // Where the name ends, in the lockup's units, so the phone's arrow stands
    // just after its last letter whatever font drew it
    _measureWord() {
      const word = this.shadowRoot.querySelector('.word');
      let length = 0;
      try { length = word.getComputedTextLength(); } catch { /* not laid out yet */ }
      if (length > 0) this.shadowRoot.querySelector('.head').style.setProperty('--word-end', String(118 + length));
    }

    _watchPhone() {
      this._phoneQuery?.removeEventListener('change', this._onPhoneChange);
      // A page without matchMedia (a test DOM, an old embed) is never a phone
      this._phoneQuery = window.matchMedia
        ? window.matchMedia(`(max-width: ${this.phoneMax}px)`)
        : { matches: false, addEventListener() {}, removeEventListener() {} };
      this._phoneQuery.addEventListener('change', this._onPhoneChange);
      boolAttr(this, 'phone', this._phoneQuery.matches);
    }

    // The open drawer belongs to a phone's screen and goes with it; a wide
    // screen takes the fold remembered for its width
    _onPhoneChange(event) {
      boolAttr(this, 'phone', event.matches);
      this.open = false;
      this._applyStoredFold();
      this._sync();
    }

    // Crossing 1200px swaps the wide window's fold for the narrow one's, each
    // as it was left (once a frame at most)
    _onResize() {
      cancelAnimationFrame(this._resizeFrame);
      this._resizeFrame = requestAnimationFrame(() => {
        const narrow = window.innerWidth < NARROW;
        if (narrow === this._narrow) return;
        this._narrow = narrow;
        this._applyStoredFold();
        this._measureWord();
      });
    }

    _foldKey() {
      return this.remember
        ? `dardanialabs-sidebar:${this.remember}:${window.innerWidth < NARROW ? 'narrow' : 'wide'}`
        : '';
    }

    _applyStoredFold() {
      if (this.phone) return;
      let stored = null;
      try {
        const key = this._foldKey();
        if (key) stored = localStorage.getItem(key);
      } catch { /* private mode: the default stands */ }
      if (stored === 'true' || stored === 'false') this.collapsed = stored === 'true';
      else if (this.remember) this.collapsed = window.innerWidth < NARROW;
    }

    _storeFold() {
      try {
        const key = this._foldKey();
        if (key) localStorage.setItem(key, String(this.collapsed));
      } catch { /* kept for this page only */ }
    }

    // A menu or dialog open over the drawer takes its own Escape first, and says so (preventDefault)
    _onKeydown(event) {
      if (event.key === 'Escape' && !event.defaultPrevented && this.phone && this.open) this.toggleDrawer(false);
    }

    // The page under the open drawer: still, and out of the keyboard's reach
    _setPageLocked(locked) {
      // Only what this element locked is unlocked: a dialog's own lock stays its own
      if (this._locked === locked) return;
      this._locked = locked;
      // ...and the page's own overflow comes back as it was
      if (locked) {
        this._overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = this._overflow;
      }
      document.querySelectorAll('[data-dardanialabs-sidebar-page]').forEach((el) => {
        if (locked) el.setAttribute('inert', '');
        else el.removeAttribute('inert');
      });
    }

    _sync(wasOpen) {
      const phone = this.phone;
      const open = phone && this.open;
      document.documentElement.style.setProperty(
        '--dardanialabs-sidebar-width',
        phone ? '0px' : `${this.collapsed ? CLOSED : OPEN}px`
      );
      this._setPageLocked(open);
      this._renderLabels();
      // Focus goes with the drawer: in to its close arrow, back to the button
      if (open && wasOpen === false) {
        requestAnimationFrame(() => this.shadowRoot.querySelector('.back')?.focus({ preventScroll: true }));
      } else if (phone && !open && wasOpen === true) {
        document.querySelector('dardanialabs-sidebar-button')?.focus({ preventScroll: true });
      }
      this.dispatchEvent(new CustomEvent('dardanialabs-sidebar-change', {
        bubbles: true,
        composed: true,
        detail: { collapsed: this.collapsed, open, phone },
      }));
    }
  }

  // ---- The phone's menu button: the D, and the arrow after it ------------------
  // The D as large as the drawer's lockup draws it (its 44.8px canvas draws a
  // D of 100 units in 37.33px) and where it draws it: its middle (60 and 48
  // hundredths of its canvas) 25px in from the page's edge, on the bar's
  // middle line. The arrow on the D's canvas, 30 units clear of its ink, in the arrows' colour.
  const BUTTON_CSS = `
:host {
  ${vars}
  --m: calc(44.8px * 100 / 120);
  display: inline-flex; align-self: stretch; height: var(--bar);
}
button {
  display: flex; align-items: center; height: 100%;
  padding: 0 14px 0 calc(25px - .6 * var(--m));
  background: none; border: 0; color: var(--text-hi); cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
button:focus-visible { outline: 2px solid var(--accent-hot); outline-offset: -4px; border-radius: 8px; }
svg.d { display: block; flex: none; width: var(--m); height: var(--m); overflow: visible; }
path { fill: none; stroke-width: 14; }
.mark-l { stroke: var(--accent); }
.mark-c { stroke: currentColor; }
svg.arrow { display: block; flex: none; width: calc(var(--m) * .2229); height: var(--m); margin-left: calc(var(--m) * .25); color: var(--arrow); }
polygon { fill: currentColor; }
`;

  class DardaniaLabsSidebarButton extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open', delegatesFocus: true });
      this._onChange = this._onChange.bind(this);
    }

    connectedCallback() {
      if (!this.shadowRoot.firstChild) {
        this.shadowRoot.innerHTML = `
          <style>${BUTTON_CSS}</style>
          <button type="button" aria-expanded="false">
            <svg class="d" viewBox="0 0 100 100" focusable="false" aria-hidden="true">${D}</svg>${ARROW}
          </button>
        `;
        this.shadowRoot.querySelector('button').addEventListener('click', () => this._sidebar()?.toggleDrawer());
      }
      this.shadowRoot.querySelector('button').setAttribute('aria-label', this.getAttribute('label') || 'Open the menu');
      document.addEventListener('dardanialabs-sidebar-change', this._onChange);
    }

    disconnectedCallback() {
      document.removeEventListener('dardanialabs-sidebar-change', this._onChange);
    }

    // The sidebar named by for="id", or the page's one
    _sidebar() {
      const id = this.getAttribute('for');
      return id ? document.getElementById(id) : document.querySelector('dardanialabs-sidebar');
    }

    _onChange(event) {
      if (event.target === this._sidebar()) {
        this.shadowRoot.querySelector('button')?.setAttribute('aria-expanded', String(event.detail.open));
      }
    }
  }

  if (!customElements.get('dardanialabs-sidebar')) {
    customElements.define('dardanialabs-sidebar', DardaniaLabsSidebar);
  }
  if (!customElements.get('dardanialabs-sidebar-button')) {
    customElements.define('dardanialabs-sidebar-button', DardaniaLabsSidebarButton);
  }
})();
