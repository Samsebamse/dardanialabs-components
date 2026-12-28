/**
 * Smoke test for the components — run with: node test/smoke.mjs
 *
 * For each component it checks:
 *   (a) both the primary and the legacy tag are defined
 *   (b) an element created from the legacy tag is an instance of the primary class
 *   (c) the property path works: framework-style property assignment reflects
 *       to the attribute (Vue/React set DOM properties, so a getter without a
 *       reflecting setter silently loses the assignment)
 *   (d) the source text uses --dardanialabs-* vars with --rtek-* fallback reads
 *       (footer has no themed CSS vars, so (d) applies to slider and mailform)
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');

const COMPONENTS = [
  { file: 'dardanialabs-footer.js', primary: 'dardanialabs-footer', legacy: 'rtek-footer', cssVars: false },
  { file: 'dardanialabs-photoslider.js', primary: 'dardanialabs-photoslider', legacy: 'rtek-photoslider', cssVars: true },
  // A module, not a classic script: it imports the shared validators so the form
  // gates on exactly the rules the server gates on. Every site embedding it must
  // therefore use <script type="module">.
  { file: 'dardanialabs-mailform.js', primary: 'dardanialabs-mailform', legacy: 'rtek-mailform', cssVars: true, module: true },
  // Born after the rename — no legacy tag, and its vars need no --rtek fallback.
  { file: 'dardanialabs-spinner.js', primary: 'dardanialabs-spinner', legacy: null, cssVars: false },
  { file: 'dardanialabs-datepicker.js', primary: 'dardanialabs-datepicker', legacy: null, cssVars: false },
  { file: 'dardanialabs-timepicker.js', primary: 'dardanialabs-timepicker', legacy: null, cssVars: false },
  { file: 'dardanialabs-sidebar.js', primary: 'dardanialabs-sidebar', legacy: null, cssVars: false },
];

// Shadow-root <style> text uses modern CSS (color-mix, nesting-ish constructs)
// that jsdom's CSS parser complains about; silence those non-fatal reports.
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', () => {});

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'https://smoke.test/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  virtualConsole,
});
const { window } = dom;

// Classic components are eval'd into the jsdom window, exactly as a <script src>
// runs them. A module component cannot be eval'd — it is imported, with the
// jsdom globals already in place so customElements.define lands on the same
// registry the checks below read. Which of the two a component is matters: it
// is the difference between the script tag a site must write and a form that
// silently never appears.
const sources = new Map();
for (const c of COMPONENTS) {
  const code = await readFile(path.join(srcDir, c.file), 'utf8');
  sources.set(c.file, code);
  if (!c.module) window.eval(code);
}

const moduleComponents = COMPONENTS.filter((c) => c.module);
if (moduleComponents.length) {
  globalThis.window = window;
  globalThis.document = window.document;
  globalThis.HTMLElement = window.HTMLElement;
  globalThis.customElements = window.customElements;
  for (const c of moduleComponents) {
    await import(pathToFileURL(path.join(srcDir, c.file)).href);
  }
}

let failures = 0;
function check(label, fn) {
  let ok = false;
  let detail = '';
  try {
    ok = Boolean(fn());
  } catch (error) {
    detail = ` (${error.name}: ${error.message})`;
  }
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : detail}`);
  if (!ok) failures += 1;
}

for (const c of COMPONENTS) {
  const source = sources.get(c.file);

  // (a) both tags defined
  check(`${c.primary}: primary tag is defined`, () => Boolean(window.customElements.get(c.primary)));
  if (c.legacy) check(`${c.primary}: legacy tag "${c.legacy}" is defined`, () => Boolean(window.customElements.get(c.legacy)));

  // (b) legacy element instanceof primary class
  if (c.legacy) check(`${c.primary}: legacy element instanceof primary class`, () => {
    const Primary = window.customElements.get(c.primary);
    const el = window.document.createElement(c.legacy);
    return el instanceof Primary;
  });

  // (d) source text: new vars present, old vars read as fallbacks
  if (c.cssVars) {
    check(`${c.primary}: source uses --dardanialabs-* vars`, () => source.includes('--dardanialabs-'));
    check(`${c.primary}: source keeps var(--rtek-*) fallback reads`, () => /var\(--dardanialabs-[a-z-]+, var\(--rtek-/.test(source));
  }
}

// (c) property path — photoslider .images accepts a real array and reflects
{
  const el = window.document.createElement('dardanialabs-photoslider');
  el.images = ['/img/a.jpg', '/img/b.jpg'];
  check('dardanialabs-photoslider: .images array reflects to attribute', () =>
    el.getAttribute('images') === JSON.stringify(['/img/a.jpg', '/img/b.jpg']));
  check('dardanialabs-photoslider: .images getter returns the array back', () =>
    Array.isArray(el.images) && el.images.length === 2 && el.images[1] === '/img/b.jpg');
  el.images = '["/img/c.jpg"]';
  check('dardanialabs-photoslider: .images JSON-string assignment also works', () =>
    el.getAttribute('images') === '["/img/c.jpg"]' && el.images[0] === '/img/c.jpg');
}

// (c) sidebar — its button is defined beside it, its states are properties
// that reflect (Vue sets properties), and it connects without matchMedia
{
  check('dardanialabs-sidebar: the phone menu button is defined too', () =>
    Boolean(window.customElements.get('dardanialabs-sidebar-button')));
  const el = window.document.createElement('dardanialabs-sidebar');
  el.collapsed = true;
  el.account = 'owner@example.com';
  check('dardanialabs-sidebar: .collapsed and .account reflect to attributes', () =>
    el.hasAttribute('collapsed') && el.getAttribute('account') === 'owner@example.com');
  window.document.body.appendChild(el);
  check('dardanialabs-sidebar: connects and draws its account line', () =>
    el.shadowRoot.querySelector('.mail').textContent === 'owner@example.com'
    && window.document.documentElement.style.getPropertyValue('--dardanialabs-sidebar-width') === '78px');
  el.collapsed = false;
  check('dardanialabs-sidebar: unfolded, it tells the page its width', () =>
    window.document.documentElement.style.getPropertyValue('--dardanialabs-sidebar-width') === '252px');
  check('dardanialabs-sidebar: the page sheet tells the page the fold\'s time', () =>
    window.document.getElementById('dardanialabs-sidebar-style').textContent.includes('--dardanialabs-sidebar-fold:'));

  // A fold after the first paint (ready, two frames on) marks the element moving for the fold's
  // time, so what cannot follow the column can step out meanwhile
  for (let i = 0; i < 25 && !el.hasAttribute('ready'); i += 1) await new Promise((resolve) => setTimeout(resolve, 20));
  el.toggleFold();
  check('dardanialabs-sidebar: a fold marks it moving', () => el.collapsed && el.hasAttribute('moving'));
  await new Promise((resolve) => setTimeout(resolve, 350));
  check('dardanialabs-sidebar: the mark goes when the column has arrived', () => !el.hasAttribute('moving'));
  el.toggleFold();

  // The fold tab is the brand arrow alone. A mouse click on it leaves no focus behind, so a later
  // key press draws no ring round a tab nobody is on; a key press on it keeps its focus.
  const tab = el.shadowRoot.querySelector('.toggle');
  check('dardanialabs-sidebar: the fold arrow is the brand arrow, on the column\'s edge, out of the header', () =>
    Boolean(tab.querySelector('svg polygon')) && !tab.closest('.head') && !tab.closest('.column'));
  tab.focus();
  tab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
  check('dardanialabs-sidebar: a mouse click folds it and leaves no focus on the tab', () =>
    el.collapsed === true && el.shadowRoot.activeElement !== tab);
  tab.focus();
  tab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
  check('dardanialabs-sidebar: a key press unfolds it and keeps the tab focused', () =>
    el.collapsed === false && el.shadowRoot.activeElement === tab);

  // The arrow's place is the page's to choose: on the column's edge unless told, or by the logo, in the header, where
  // the keyboard comes to it after the logo; the same button either way, still folding the column
  check('dardanialabs-sidebar: the arrow stands on the edge unless told', () => el.arrow === 'edge' && !el.hasAttribute('arrow'));
  el.arrow = 'top';
  check('dardanialabs-sidebar: .arrow reflects, and "top" puts it in the header, after the logo', () =>
    el.getAttribute('arrow') === 'top' && tab.parentElement.classList.contains('head') && tab === tab.parentElement.lastElementChild
    && el.shadowRoot.querySelectorAll('.toggle').length === 1);
  tab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
  check('dardanialabs-sidebar: by the logo it folds the column just the same', () =>
    el.collapsed === true && tab.getAttribute('aria-expanded') === 'false');
  el.collapsed = false;
  el.setAttribute('arrow', 'edge');
  check('dardanialabs-sidebar: back on the edge, it stands beside the column again', () =>
    el.arrow === 'edge' && tab.previousElementSibling.classList.contains('column'));
  el.setAttribute('arrow', 'somewhere');
  check('dardanialabs-sidebar: a place it does not know is the edge', () => el.arrow === 'edge' && !tab.closest('.head'));
  el.removeAttribute('arrow');
  const early = window.document.createElement('dardanialabs-sidebar');
  early.setAttribute('arrow', 'top');
  window.document.body.appendChild(early);
  check('dardanialabs-sidebar: told before it is drawn, it is drawn there', () => Boolean(early.shadowRoot.querySelector('.head > .toggle')));
  early.remove();
  // Its colour is a setting of its own, the accent unless told, and the phone's arrows follow it
  check('dardanialabs-sidebar: the arrows have a colour of their own, the accent by default', () => {
    const column = el.shadowRoot.querySelector('style').textContent;
    const button = window.document.createElement('dardanialabs-sidebar-button');
    window.document.body.appendChild(button);
    const own = button.shadowRoot.querySelector('style').textContent;
    button.remove();
    return column.includes('--arrow: var(--dardanialabs-sidebar-arrow, var(--accent))')
      && /\.toggle \{[^}]*color: var\(--arrow\)/.test(column) && /\.back \{[^}]*color: var\(--arrow\)/.test(column)
      && /svg\.arrow \{[^}]*color: var\(--arrow\)/.test(own);
  });

  // The foot knows how many tools it holds: folded, they stand one under another
  const tool = window.document.createElement('a');
  tool.slot = 'foot';
  tool.className = 'sidebar-tool';
  tool.href = '#settings';
  el.appendChild(tool);
  await new Promise((resolve) => setTimeout(resolve, 0));
  check('dardanialabs-sidebar: the foot counts its tools', () =>
    el.shadowRoot.querySelector('.foot').style.getPropertyValue('--tools') === '1');
  tool.remove();

  // A line slotted as "account" stands under the address; gone, the account is plain again
  const note = window.document.createElement('a');
  note.slot = 'account';
  note.href = '#replies';
  note.textContent = 'Auto-reply is on';
  el.appendChild(note);
  await new Promise((resolve) => setTimeout(resolve, 0));
  check('dardanialabs-sidebar: an account line marks the account as noted', () =>
    el.shadowRoot.querySelector('.account').classList.contains('noted'));
  note.remove();
  await new Promise((resolve) => setTimeout(resolve, 0));
  check('dardanialabs-sidebar: without it, the account is plain', () =>
    !el.shadowRoot.querySelector('.account').classList.contains('noted'));

  // A phone's open drawer: a link marked to keep it (or held by something marked) leaves it
  // open; any other link closes it, a "#" one with a handler too, even when the link's own
  // handler stops the click from going further up
  el.setAttribute('phone', '');
  const keeper = window.document.createElement('span');
  keeper.setAttribute('data-dardanialabs-sidebar-keep', '');
  const switchLink = window.document.createElement('a');
  switchLink.href = '#';
  keeper.appendChild(switchLink);
  const groupLink = window.document.createElement('a');
  groupLink.href = '#';
  const folderLink = window.document.createElement('a');
  folderLink.href = '/?_task=mail&_mbox=Sent';
  folderLink.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); });
  el.append(keeper, groupLink, folderLink);
  const tap = (link) => link.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  el.open = true;
  tap(switchLink);
  check('dardanialabs-sidebar: a link held by something marked keep leaves the drawer open', () => el.open === true);
  tap(groupLink);
  check('dardanialabs-sidebar: any other link closes it, a "#" one too', () => el.open === false);
  el.open = true;
  tap(folderLink);
  check('dardanialabs-sidebar: a link whose handler stops the click still closes it', () => el.open === false);

  // The logo does what the arrow does, and never leads anywhere: it closes a phone's open drawer, and folds and unfolds
  // the column on a wide screen; to a screen reader and the keyboard it is the name only (they have the arrow)
  const lockup = el.shadowRoot.querySelector('.lockup');
  const press = () => { const event = new window.MouseEvent('click', { bubbles: true, cancelable: true, composed: true, detail: 1 }); lockup.dispatchEvent(event); return event; };
  check('dardanialabs-sidebar: the logo is the name, no link', () =>
    lockup.localName === 'span' && !lockup.closest('a') && lockup.getAttribute('role') === 'img' && !lockup.hasAttribute('tabindex'));
  el.open = true;
  press();
  check('dardanialabs-sidebar: a press on the logo closes a phone\'s drawer, and folds nothing', () => el.open === false && el.collapsed === false);
  el.removeAttribute('phone');
  press();
  check('dardanialabs-sidebar: on a wide screen a press on the logo folds the column', () =>
    el.collapsed === true && tab.getAttribute('aria-expanded') === 'false');
  press();
  check('dardanialabs-sidebar: and another unfolds it', () => el.collapsed === false && tab.getAttribute('aria-expanded') === 'true');
  el.setAttribute('phone', '');

  // The account line: who is signed in only, without an account-href; with one, a link there from the initial and the
  // address, told to the page, whose router can cancel it; a line slotted under the address stays its own
  const line = el.shadowRoot.querySelector('.account');
  const way = line.querySelector('.way');
  const address = line.querySelector('.mail');
  check('dardanialabs-sidebar: without an account-href the account line leads nowhere', () =>
    way.hidden && !way.hasAttribute('href') && !address.hasAttribute('aria-hidden'));
  el.accountHref = '/profile';
  check('dardanialabs-sidebar: .accountHref reflects, and the line links there, named by the address, once', () =>
    el.getAttribute('account-href') === '/profile' && !way.hidden && way.getAttribute('href') === '/profile'
    && way.getAttribute('aria-label') === el.account && address.getAttribute('aria-hidden') === 'true' && !way.hasAttribute('aria-current'));
  el.accountCurrent = true;
  check('dardanialabs-sidebar: .accountCurrent marks it as the page open', () => el.hasAttribute('account-current') && way.getAttribute('aria-current') === 'page');
  const accounts = [];
  const onAccount = (event) => { accounts.push(event.detail.href); event.preventDefault(); };
  el.addEventListener('dardanialabs-sidebar-account', onAccount);
  el.open = true;
  const toProfile = new window.MouseEvent('click', { bubbles: true, cancelable: true, composed: true });
  way.dispatchEvent(toProfile);
  check('dardanialabs-sidebar: the account line chosen tells the page its address, and closes the drawer', () =>
    accounts.join() === '/profile' && toProfile.defaultPrevented && el.open === false);
  el.removeEventListener('dardanialabs-sidebar-account', onAccount);
  el.accountCurrent = false;
  el.accountHref = '';
  check('dardanialabs-sidebar: an account-href taken away leaves the line only again', () => way.hidden && !way.hasAttribute('href') && !address.hasAttribute('aria-hidden'));

  // The service word: none without the attribute; with it, capitals under the name and in the
  // lockup's spoken name; the name stays the first .word, which the phone's arrow measures
  const serviceWord = el.shadowRoot.querySelector('.service');
  check('dardanialabs-sidebar: without a service the lockup is plain', () =>
    serviceWord.textContent === '' && lockup.getAttribute('aria-label') === 'DardaniaLabs');
  el.service = 'Panel';
  check('dardanialabs-sidebar: .service reflects, and its word stands under the name in capitals', () =>
    el.getAttribute('service') === 'Panel' && serviceWord.textContent === 'PANEL'
    && lockup.getAttribute('aria-label') === 'DardaniaLabs Panel'
    && el.shadowRoot.querySelector('.word').textContent === 'DardaniaLabs');
  el.service = '';
  check('dardanialabs-sidebar: a service taken away leaves the plain lockup again', () =>
    serviceWord.textContent === '' && lockup.getAttribute('aria-label') === 'DardaniaLabs');

  // Escape closes the drawer, unless something over it took the key first; the page's own
  // overflow comes back as it was
  window.document.body.style.overflow = 'scroll';
  el.open = true;
  check('dardanialabs-sidebar: the open drawer holds the page still', () => window.document.body.style.overflow === 'hidden');
  const taken = new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
  taken.preventDefault();
  window.document.dispatchEvent(taken);
  check('dardanialabs-sidebar: an Escape already taken leaves the drawer open', () => el.open === true);
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  check('dardanialabs-sidebar: Escape closes it, and the page\'s overflow is its own again', () =>
    el.open === false && window.document.body.style.overflow === 'scroll');
  window.document.body.style.overflow = '';
  el.remove();
}

// media: the slide draws the display variant, the lightbox the original, and
// the photoslider's vendored copy of the derivation agrees with the module's.
{
  const media = await import(pathToFileURL(path.join(srcDir, 'dardanialabs-media.js')).href);
  const stored = 'https://bursamgold.dardanialabs.io/images/3064c724565c1702-Ferra-000-PA-1.jpg';
  const display = 'https://bursamgold.dardanialabs.io/display/images/3064c724565c1702-Ferra-000-PA-1.jpg';

  check('dardanialabs-media: displayUrl derives display/images/ from images/', () =>
    media.displayUrl(stored) === display);
  check('dardanialabs-media: originalUrl is the inverse', () =>
    media.originalUrl(display) === stored && media.originalUrl(stored) === stored);
  check('dardanialabs-media: a video, a file, a site asset and an SVG are left alone', () =>
    media.displayUrl('https://x.dardanialabs.io/videos/a.mp4') === 'https://x.dardanialabs.io/videos/a.mp4'
    && media.displayUrl('https://x.dardanialabs.io/files/a.pdf') === 'https://x.dardanialabs.io/files/a.pdf'
    && media.displayUrl('/images/logo.png') === '/images/logo.png'
    && media.displayUrl('https://x.dardanialabs.io/images/logo.svg') === 'https://x.dardanialabs.io/images/logo.svg');
  check('dardanialabs-media: the classic-script global carries the same functions', () =>
    globalThis.dardanialabsMedia?.displayUrl === media.displayUrl);

  // price: a published price prints currency-first with cents only when there
  // are any; an unpublished one is worded, in the page's language, never faked.
  const price = await import(pathToFileURL(path.join(srcDir, 'dardanialabs-price.js')).href);
  check('dardanialabs-price: whole and fractional prices print as the sites show them', () =>
    price.formatPrice(272) === '€272' && price.formatPrice('1552.00') === '€1552' && price.formatPrice(163.2) === '€163.20');
  check('dardanialabs-price: null, empty, zero and junk are no price at all', () =>
    ['', '', '', '', ''].join('') === [null, undefined, '', 0, 'abc'].map((v) => price.formatPrice(v)).join(''));
  check('dardanialabs-price: priceValue keeps a positive number and folds everything else to null', () =>
    price.priceValue('272') === 272 && price.priceValue(163.2) === 163.2
    && [null, undefined, '', 0, '0', -5, 'abc', NaN].every((v) => price.priceValue(v) === null));
  check('dardanialabs-price: priceText is never empty, whatever the server sent', () =>
    [null, undefined, '', 0, '0', -5, 'abc', NaN].every((v) => price.priceText(v, 'en') === 'Price on request'));
  check('dardanialabs-price: the on-request wording follows the language, English otherwise', () =>
    price.priceOnRequest('sq') === 'Çmimi sipas kërkesës' && price.priceOnRequest('no') === 'Pris på forespørsel'
    && price.priceOnRequest('en') === 'Price on request' && price.priceOnRequest('de') === 'Price on request');
  check('dardanialabs-price: priceText prints the price when there is one and the wording when not', () =>
    price.priceText(272, 'sq') === '€272' && price.priceText(null, 'sq') === 'Çmimi sipas kërkesës');
  check('dardanialabs-price: the classic-script global carries the same functions', () =>
    globalThis.dardanialabsPrice?.formatPrice === price.formatPrice && globalThis.dardanialabsPrice?.priceValue === price.priceValue);

  const Slider = window.customElements.get('dardanialabs-photoslider');
  for (const url of [stored, 'https://x.dardanialabs.io/images/a.gif', '/local/a.jpg', 'https://x.dardanialabs.io/videos/a.mp4']) {
    check(`dardanialabs-photoslider: displayUrl agrees with dardanialabs-media for ${url}`, () =>
      Slider.displayUrl(url) === media.displayUrl(url));
  }

  const el = window.document.createElement('dardanialabs-photoslider');
  el.setAttribute('images', JSON.stringify([stored]));
  el.setAttribute('lightbox', '');
  window.document.body.appendChild(el);
  const slide = el.shadowRoot.querySelector('.slide img');
  check('dardanialabs-photoslider: a slide is drawn from the display variant', () =>
    slide?.getAttribute('src') === display);
  check('dardanialabs-photoslider: the slide remembers its original', () =>
    slide?.dataset.original === stored);
  el.openLightbox();
  check('dardanialabs-photoslider: the lightbox loads the original', () =>
    window.document.body.querySelector('[role="dialog"] img')?.getAttribute('src') === stored);
  el.closeLightbox();
  slide.dispatchEvent(new window.Event('error'));
  check('dardanialabs-photoslider: a missing display variant falls back to the original', () =>
    slide.getAttribute('src') === stored);
  el.remove();

  // The module's own fallback, as a Vue site binds it: @error="fallbackToOriginal"
  const img = window.document.createElement('img');
  img.src = display;
  media.fallbackToOriginal({ target: img });
  check('dardanialabs-media: fallbackToOriginal swaps a display URL for its original', () =>
    img.src === stored);
}

// (c) property path — mailform .lang and .api reflect
{
  const el = window.document.createElement('dardanialabs-mailform');
  el.lang = 'en';
  check('dardanialabs-mailform: .lang property reflects to attribute', () =>
    el.getAttribute('lang') === 'en' && el.lang === 'en');
  el.api = 'https://api.example.com/v1/public';
  check('dardanialabs-mailform: .api property reflects to attribute', () =>
    el.getAttribute('api') === 'https://api.example.com/v1/public' && el.api === 'https://api.example.com/v1/public');
  check('dardanialabs-mailform: default api base is dardanialabs.io', () => {
    const fresh = window.document.createElement('dardanialabs-mailform');
    return fresh.api === 'https://api.dardanialabs.io/v1/public';
  });
}

// spinner: renders a ring and an accessible label
{
  const el = window.document.createElement('dardanialabs-spinner');
  el.setAttribute('label', 'Creating mailbox…');
  window.document.body.appendChild(el);
  check('dardanialabs-spinner: renders svg ring', () => Boolean(el.shadowRoot.querySelector('svg circle.arc')));
  check('dardanialabs-spinner: label lands as text, not markup', () =>
    el.shadowRoot.querySelector('.label')?.textContent === 'Creating mailbox…');
}

// mailform: the honeypot cannot be autofilled, still catches a bot that
// fills every input, and the payload key the server gates on is unchanged.
{
  const el = window.document.createElement('dardanialabs-mailform');
  window.document.body.appendChild(el);
  const q = (name) => el.shadowRoot.querySelector(`[name="${name}"]`);
  const hp = q('hp_field');

  check('dardanialabs-mailform: honeypot input is named hp_field and nothing is named company', () =>
    Boolean(hp) && !el.shadowRoot.querySelector('[name="company"]'));
  check('dardanialabs-mailform: honeypot starts readonly, so autofill will not write it', () =>
    Boolean(hp) && hp.hasAttribute('readonly'));

  hp.dispatchEvent(new window.Event('focus'));
  check('dardanialabs-mailform: focusing the honeypot lifts readonly (a typing bot still gets in)', () =>
    !hp.hasAttribute('readonly'));

  // A bot fills EVERY input, the honeypot included. Capture what gets POSTed.
  q('firstName').value = 'Sami';
  q('lastName').value = 'Rashiti';
  q('email').value = 'sami@example.com';
  q('message').value = 'A message long enough to pass the shared rules.';
  hp.value = 'Acme AS';

  // The component dispatches CustomEvents after a send; hand it jsdom's so
  // dispatchEvent recognises them.
  globalThis.CustomEvent = window.CustomEvent;

  let posted = null;
  const stubFetch = async (url, options) => {
    posted = JSON.parse(options.body);
    return { ok: true, json: async () => ({ ok: true }) };
  };
  const realFetch = globalThis.fetch;
  globalThis.fetch = stubFetch;
  window.fetch = stubFetch;
  try {
    await el.submit();

    check('dardanialabs-mailform: the payload still carries the honeypot under `company`', () =>
      posted?.data?.company === 'Acme AS');
    check('dardanialabs-mailform: the payload has no hp_field key of its own', () =>
      Boolean(posted) && !('hp_field' in posted.data));

    // A human — autofill included — leaves the honeypot alone.
    posted = null;
    hp.value = '';
    await el.submit();
    check('dardanialabs-mailform: a clean submission sends company as the empty string', () =>
      posted?.data?.company === '');
  } finally {
    globalThis.fetch = realFetch;
    window.fetch = realFetch;
    el.remove(); // clears the post-send restore timer
  }
}

// mailform: declared fields travel as structured extras — [{ label, value }]
// in declaration order, code in front — and the message is the visitor's own
// words. The fold into the message body is gone: that is how a dropdown
// choice ended up glued to the first sentence of the mail.
{
  const el = window.document.createElement('dardanialabs-mailform');
  el.setAttribute('lang', 'no');
  el.setAttribute('require-code', '');
  el.setAttribute('fields', JSON.stringify([
    { name: 'service', label: 'Type tjeneste', type: 'select', options: ['Varmepumpe', 'Annet'], required: true },
    { name: 'onsket_dato', label: 'Ønsket dato', type: 'text' },
    { name: 'detaljer', label: 'Detaljer', type: 'text' }, // left empty on purpose
  ]));
  window.document.body.appendChild(el);
  const q = (name) => el.shadowRoot.querySelector(`[name="${name}"]`);
  q('firstName').value = 'Sami';
  q('lastName').value = 'Rashiti';
  q('email').value = 'sami@example.com';
  q('code').value = 'ABC12';
  q('x-service').value = 'Annet';
  q('x-onsket_dato').value = '12.09.2026';
  q('message').value = 'Er dette mottatt? Melding lang nok til å passere.';

  let posted = null;
  const stubFetch = async (url, options) => {
    posted = JSON.parse(options.body);
    return { ok: true, json: async () => ({ ok: true }) };
  };
  const realFetch = globalThis.fetch;
  globalThis.fetch = stubFetch;
  window.fetch = stubFetch;
  try {
    await el.submit();

    check('dardanialabs-mailform: extras carry code + filled fields, labelled, in declaration order', () =>
      JSON.stringify(posted?.data?.extras) === JSON.stringify([
        { label: 'Kode', value: 'ABC12' },
        { label: 'Type tjeneste', value: 'Annet' },
        { label: 'Ønsket dato', value: '12.09.2026' },
      ]));
    check('dardanialabs-mailform: the message is the visitor\'s words only — nothing folded in', () =>
      posted?.data?.message === 'Er dette mottatt? Melding lang nok til å passere.');
    check('dardanialabs-mailform: flat field keys still ride for tenant validators', () =>
      posted?.data?.service === 'Annet' && posted?.data?.code === 'ABC12');
    check('dardanialabs-mailform: an empty optional field earns no extras row', () =>
      !posted.data.extras.some((x) => x.label === 'Detaljer'));
  } finally {
    globalThis.fetch = realFetch;
    window.fetch = realFetch;
    el.remove(); // clears the post-send restore timer
  }
}

console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
