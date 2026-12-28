const BOOKS = [
  {id:'glass-observatory', genre:'fiction', title:'The Glass Observatory', author:'Lena Hartwig', desc:'A night astronomer in the Harz mountains falls for the woman who keeps stealing his telescope time.', price:18, color:'#31556e', h:158},
  {id:'winter-kreuzberg', genre:'fiction', title:'A Winter in Kreuzberg', author:'Murat Demir', desc:'Three neighbours, one frozen courtyard, and the bakery queue that holds a whole street together.', price:16, color:'#7a3b2e', h:146},
  {id:'cartographers-daughter', genre:'fiction', title:"The Cartographer's Daughter", author:'Ines Almeida', desc:'She inherits a map of a coastline that does not exist — then sails out to find it anyway.', price:21, color:'#2e5d4b', h:164},
  {id:'berlin-layer', genre:'history', title:'Berlin, Layer by Layer', author:'Prof. Jonas Reuter', desc:'Eight centuries of one city, told through its cellars, courtyards and buried rivers.', price:28, color:'#4a3a63', h:166},
  {id:'empires-of-paper', genre:'history', title:'Empires of Paper', author:'Clara Whitfield', desc:'How letters, ledgers and printed pamphlets quietly ran the world before electricity did.', price:24, color:'#6e5631', h:152},
  {id:'long-century', genre:'history', title:'The Long Century', author:'Tomasz Nowak', desc:'Europe from 1815 to 1914 through the diaries of people who never made the history books.', price:26, color:'#5d2e3a', h:160},
  {id:'milo-moon-train', genre:'children', title:'Milo and the Moon Train', author:'Petra Lindqvist', desc:'Every full moon, a little train stops at Milo\'s window. Tonight he finally climbs aboard. Ages 4–8.', price:12, color:'#b06a28', h:138},
  {id:'grumpy-lighthouse', genre:'children', title:'The Grumpy Lighthouse', author:'Sam Okafor', desc:'The lighthouse is tired of shining for everyone else — until a small boat teaches it why. Ages 3–6.', price:11, color:'#2e6e7a', h:132},
  {id:'pippa-forest', genre:'children', title:'Pippa Plants a Forest', author:'Greta Johansson', desc:'One acorn, one stubborn girl, and a whole neighbourhood learning patience. Ages 5–9.', price:13, color:'#4b7a2e', h:142},
  {id:'night-trains', genre:'poetry', title:'Night Trains & Other Poems', author:'Elias Brandt', desc:'Forty-two poems written between Berlin and Vienna, mostly at 3 a.m., mostly about leaving.', price:14, color:'#333a4d', h:148},
  {id:'salt-tongue', genre:'poetry', title:'Salt on the Tongue', author:'Amara Haddad', desc:'Poems of two coastlines and two languages, held together by appetite and memory.', price:15, color:'#8a4a5d', h:154},
  {id:'field-notes-rain', genre:'poetry', title:'Field Notes for Rain', author:'Noor El-Amin', desc:'A pocket-sized collection for wet pavements, slow Sundays and second cups of tea.', price:13, color:'#3f5d52', h:140},
];
const GENRE_LABEL = {fiction:'Fiction', history:'History', children:'Children', poetry:'Poetry'};
const WA = '923012481127';
const DISCOUNT_MIN = 5, DISCOUNT_RATE = 0.10;
const $ = s => document.querySelector(s);
const eur = n => '€' + n.toFixed(2);
const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

let bundleSize = 5;
let activeGenre = 'fiction';
let railFilter = 'all';
const bundle = [];            // ordered book ids, unique
const cart = new Map();       // book id -> quantity

/* ---------- Nav ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), {passive:true});
$('#burger').onclick = () => $('#nav-links').classList.toggle('open');
document.querySelectorAll('#nav-links a').forEach(a => a.onclick = () => $('#nav-links').classList.remove('open'));

/* ---------- Pinned hero scroll-zoom ---------- */
const heroPin = $('.hero-pin'), heroImg = $('#hero-img'), heroText = $('#hero-text'),
      heroShade = $('#hero-shade'), heroMeta = $('#hero-meta');
let ticking = false;
function heroZoom(){
  if(reducedMotion){ ticking = false; return; }
  const total = Math.max(1, heroPin.offsetHeight - innerHeight);
  const p = Math.min(1, Math.max(0, scrollY / total));
  heroImg.style.transform = `scale(${1.02 + p * 0.55})`;
  heroImg.style.objectPosition = `center ${58 - p * 14}%`;
  const fade = Math.max(0, 1 - p * 1.9);
  heroText.style.opacity = fade;
  heroText.style.transform = `translateY(${-p * 90}px)`;
  heroMeta.style.opacity = fade;
  heroShade.style.background = `linear-gradient(180deg,rgba(23,18,8,${.55 + p * .3}),rgba(23,18,8,${.08 + p * .35}) 38%,rgba(23,18,8,.92) 88%)`;
  ticking = false;
}
addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(heroZoom); } }, {passive:true});
heroZoom();

/* ---------- Reveal on scroll ---------- */
if('IntersectionObserver' in window && !reducedMotion){
  const io = new IntersectionObserver(es => es.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  }), {threshold:.14});
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
}

const coverHTML = b => `<div class="cover" style="background:${b.color}" aria-hidden="true"><b>${b.title}</b><span>${b.author}</span></div>`;

/* ---------- Bundle builder ---------- */
function renderBookList(){
  $('#book-list').innerHTML = BOOKS.filter(b => b.genre === activeGenre).map(b => {
    const inBundle = bundle.includes(b.id);
    return `<article class="book-row">
      ${coverHTML(b)}
      <div class="book-info">
        <span class="author">${b.author} · ${GENRE_LABEL[b.genre]}</span>
        <h3>${b.title}</h3><p>${b.desc}</p>
      </div>
      <span class="book-price">${eur(b.price)}</span>
      <button class="add-btn ${inBundle ? 'added' : ''}" data-bundle="${b.id}"
        aria-label="${inBundle ? 'Remove' : 'Add'} ${b.title} ${inBundle ? 'from' : 'to'} your bundle">${inBundle ? '✓' : '+'}</button>
    </article>`;
  }).join('');
  document.querySelectorAll('[data-bundle]').forEach(btn => btn.onclick = () => toggleBundle(btn.dataset.bundle));
}

$('#genre-tabs').addEventListener('click', e => {
  const tab = e.target.closest('.tab'); if(!tab) return;
  document.querySelectorAll('#genre-tabs .tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active'); activeGenre = tab.dataset.genre; renderBookList();
});

$('#size-picker').addEventListener('click', e => {
  const btn = e.target.closest('[data-size]'); if(!btn) return;
  bundleSize = Number(btn.dataset.size);
  document.querySelectorAll('#size-picker button').forEach(b => b.classList.toggle('active', b === btn));
  let trimmed = 0;
  while(bundle.length > bundleSize){ bundle.pop(); trimmed++; }
  if(trimmed) toast(`Shelf resized to ${bundleSize} — ${trimmed} book${trimmed > 1 ? 's' : ''} taken off`);
  else toast(`Bundle size set to ${bundleSize} books`);
  renderBookList(); renderBundle();
});

function toggleBundle(id){
  const book = BOOKS.find(b => b.id === id);
  const i = bundle.indexOf(id);
  if(i >= 0){ bundle.splice(i, 1); toast(book.title + ' taken off your shelf'); }
  else{
    if(bundle.length >= bundleSize){
      toast(`Your shelf is full at ${bundleSize} — pick a bigger bundle or remove a book`);
      return;
    }
    bundle.push(id); toast(book.title + ' added to your shelf');
  }
  renderBookList(); renderBundle();
}

function bundleTotals(){
  const items = bundle.map(id => BOOKS.find(b => b.id === id));
  const subtotal = items.reduce((s, b) => s + b.price, 0);
  const discount = items.length >= DISCOUNT_MIN ? subtotal * DISCOUNT_RATE : 0;
  return {items, subtotal, discount, total: subtotal - discount};
}

function renderBundle(){
  const {items, subtotal, discount, total} = bundleTotals();
  const n = items.length;
  $('#bundle-count').textContent = n;
  $('#bundle-size-label').textContent = bundleSize;
  $('#bundle-subtotal').textContent = eur(subtotal);
  $('#bundle-discount').textContent = '−' + eur(discount);
  $('#discount-row').hidden = discount <= 0;
  $('#bundle-total').textContent = eur(total);
  $('#progress-bar').style.width = Math.min(100, n / bundleSize * 100) + '%';
  $('#bundle-clear').hidden = n === 0;
  $('#bundle-order').disabled = n !== bundleSize;

  const hint = $('#bundle-hint');
  if(n === 0) hint.textContent = `Add books to fill your ${bundleSize}-book shelf. Five or more unlocks the 10% bundle discount.`;
  else if(n < bundleSize && n < DISCOUNT_MIN && bundleSize >= DISCOUNT_MIN)
    hint.textContent = `${bundleSize - n} space${bundleSize - n > 1 ? 's' : ''} left. Add ${DISCOUNT_MIN - n} more book${DISCOUNT_MIN - n > 1 ? 's' : ''} to unlock the 10% bundle discount.`;
  else if(n < bundleSize && discount > 0)
    hint.textContent = `10% discount unlocked — you save ${eur(discount)}. ${bundleSize - n} space${bundleSize - n > 1 ? 's' : ''} left on the shelf.`;
  else if(n < bundleSize)
    hint.textContent = `${bundleSize - n} space${bundleSize - n > 1 ? 's' : ''} left. A ${bundleSize}-book bundle is a perfect weekend.`;
  else if(discount > 0)
    hint.textContent = `Shelf full, 10% discount applied — you save ${eur(discount)}. Ready to order.`;
  else
    hint.textContent = 'Shelf full. Ready to order — or grow to 5 books for the 10% discount.';

  const shelf = $('#shelf-visual');
  shelf.innerHTML =
    items.map(b => `<div class="spine" style="background:${b.color};height:${b.h}px" title="${b.title}"><span>${b.title}</span></div>`).join('') +
    Array.from({length: bundleSize - n}, (_, i) => `<div class="slot">${n + i + 1}</div>`).join('');

  $('#bundle-list').innerHTML = items.map(b =>
    `<li><span>${b.title}</span><span>${eur(b.price)} <button class="remove" data-remove="${b.id}" aria-label="Remove ${b.title}">✕</button></span></li>`).join('');
  document.querySelectorAll('[data-remove]').forEach(btn => btn.onclick = () => toggleBundle(btn.dataset.remove));
  updateVisitSummary();
}

$('#bundle-clear').onclick = () => {
  bundle.length = 0; renderBookList(); renderBundle(); toast('Shelf cleared');
};
$('#bundle-order').onclick = () => {
  const {items, subtotal, discount, total} = bundleTotals();
  const lines = [
    `BookHaus Berlin — Book bundle (${items.length} books)`,
    ...items.map((b, i) => `${i + 1}. ${b.title} — ${b.author} (${eur(b.price)})`),
    `Subtotal: ${eur(subtotal)}`,
  ];
  if(discount > 0) lines.push(`Bundle discount 10%: −${eur(discount)}`);
  lines.push(`Total: ${eur(total)} (demo prices)`, 'Pickup in store, please.');
  open(`https://wa.me/${WA}?text=` + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your bundle');
};

/* ---------- Staff-picks rail ---------- */
function renderRail(){
  const list = BOOKS.filter(b => railFilter === 'all' || b.genre === railFilter);
  $('#rail').innerHTML = list.map(b => `
    <article class="rail-card">
      ${coverHTML(b)}
      <h3>${b.title}</h3>
      <p class="author">${b.author} · ${GENRE_LABEL[b.genre]}</p>
      <p>${b.desc}</p>
      <div class="rc-foot"><span class="book-price">${eur(b.price)}</span>
      <button class="rc-add" data-cart="${b.id}" aria-label="Add ${b.title} to basket">Add to basket</button></div>
    </article>`).join('');
  document.querySelectorAll('[data-cart]').forEach(btn => btn.onclick = () => addToCart(btn.dataset.cart));
}
$('#rail-filters').addEventListener('click', e => {
  const tab = e.target.closest('.tab'); if(!tab) return;
  document.querySelectorAll('#rail-filters .tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active'); railFilter = tab.dataset.filter; renderRail();
});
const rail = $('#rail');
$('#rail-next').onclick = () => rail.scrollBy && rail.scrollBy({left: 340, behavior: reducedMotion ? 'auto' : 'smooth'});
$('#rail-prev').onclick = () => rail.scrollBy && rail.scrollBy({left: -340, behavior: reducedMotion ? 'auto' : 'smooth'});
let dragging = false, startX = 0, startScroll = 0, dragMoved = false;
rail.addEventListener('pointerdown', e => {
  dragging = true; dragMoved = false; startX = e.clientX; startScroll = rail.scrollLeft;
  rail.classList.add('dragging');
});
addEventListener('pointermove', e => {
  if(!dragging) return;
  const dx = e.clientX - startX;
  if(Math.abs(dx) > 6) dragMoved = true;
  rail.scrollLeft = startScroll - dx;
});
addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });
rail.addEventListener('click', e => { if(dragMoved){ e.preventDefault(); e.stopPropagation(); dragMoved = false; } }, true);

/* ---------- Basket drawer ---------- */
function cartCount(){ return [...cart.values()].reduce((s, q) => s + q, 0); }
function cartTotal(){
  return [...cart.entries()].reduce((s, [id, q]) => s + BOOKS.find(b => b.id === id).price * q, 0);
}
function addToCart(id){
  cart.set(id, (cart.get(id) || 0) + 1);
  const book = BOOKS.find(b => b.id === id);
  toast(book.title + ' added to your basket');
  renderCart(true);
}
function setQty(id, qty){
  if(qty <= 0) cart.delete(id); else cart.set(id, qty);
  renderCart(false);
}
function renderCart(bump){
  const badge = $('#cart-badge');
  badge.textContent = cartCount();
  if(bump){ badge.classList.add('bump'); setTimeout(() => badge.classList.remove('bump'), 340); }
  $('#drawer-total').textContent = eur(cartTotal());
  $('#drawer-empty').style.display = cart.size ? 'none' : 'block';
  $('#drawer-order').disabled = cart.size === 0;
  $('#drawer-list').innerHTML = [...cart.entries()].map(([id, q]) => {
    const b = BOOKS.find(x => x.id === id);
    return `<li>${coverHTML(b)}
      <div class="d-info"><b>${b.title}</b><span>${eur(b.price)} each · ${eur(b.price * q)}</span></div>
      <div class="stepper">
        <button data-dec="${id}" aria-label="One fewer ${b.title}">−</button><b>${q}</b>
        <button data-inc="${id}" aria-label="One more ${b.title}">+</button>
      </div></li>`;
  }).join('');
  document.querySelectorAll('[data-inc]').forEach(btn => btn.onclick = () => setQty(btn.dataset.inc, (cart.get(btn.dataset.inc) || 0) + 1));
  document.querySelectorAll('[data-dec]').forEach(btn => btn.onclick = () => setQty(btn.dataset.dec, (cart.get(btn.dataset.dec) || 0) - 1));
  updateVisitSummary();
}
const drawer = $('#drawer'), shade = $('#drawer-shade');
function openDrawer(o){ drawer.classList.toggle('on', o); shade.classList.toggle('on', o); }
$('#cart-btn').onclick = () => openDrawer(true);
$('#drawer-close').onclick = () => openDrawer(false);
shade.onclick = () => openDrawer(false);
addEventListener('keydown', e => { if(e.key === 'Escape') openDrawer(false); });
$('#drawer-order').onclick = () => {
  const lines = ['BookHaus Berlin — Basket order'];
  for(const [id, q] of cart){
    const b = BOOKS.find(x => x.id === id);
    lines.push(`${q} × ${b.title} — ${b.author} (${eur(b.price * q)})`);
  }
  lines.push(`Total: ${eur(cartTotal())} (demo prices)`, 'Pickup in store, please.');
  open(`https://wa.me/${WA}?text=` + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your basket');
};

/* ---------- Visit form ---------- */
function updateVisitSummary(){
  const {items, total} = bundleTotals();
  const el = $('#visit-summary');
  if(items.length === bundleSize && items.length > 0)
    el.textContent = `Your ${items.length}-book bundle (${eur(total)}) will be wrapped and waiting at the counter.`;
  else if(cartCount() > 0)
    el.textContent = `Your basket (${cartCount()} book${cartCount() > 1 ? 's' : ''}, ${eur(cartTotal())}) will be ready for pickup.`;
  else
    el.textContent = "Tell us when you're coming — we'll keep your bundle and the window chair ready.";
}
const dateInput = $('#v-date');
if(dateInput) dateInput.min = new Date().toISOString().split('T')[0];
$('#visit-form').addEventListener('submit', e => {
  e.preventDefault();
  const {items, total} = bundleTotals();
  const lines = [
    'BookHaus Berlin — Visit',
    'Name: ' + $('#v-name').value,
    'Date: ' + $('#v-date').value + ' at ' + $('#v-time').value,
    'For: ' + $('#v-kind').value,
  ];
  if(items.length) lines.push(`Bundle (${items.length} books, ${eur(total)}): ` + items.map(b => b.title).join(', '));
  if(cartCount()) lines.push(`Basket: ${cartCount()} book(s), ${eur(cartTotal())}`);
  open(`https://wa.me/${WA}?text=` + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your visit details');
});

/* ---------- Init ---------- */
renderBookList();
renderBundle();
renderRail();
renderCart(false);
