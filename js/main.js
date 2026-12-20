// ---- Əlaqə məlumatları ----
const PHONE = "+994553256789";          // tel: linki üçün, boşluqsuz
const PHONE_TEXT = "+994 55 325 67 89";  // ekranda görünən
const WHATSAPP = "994553256789";         // wa.me üçün, + işarəsiz

const LANGS = ["az", "ru", "en"];
const STORE_KEY = "azeridad-lang";
let currentLang = "az";
let openProduct = null; // { cat, item } pəncərədə açıq olan məhsul

function pickLanguage() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch (e) { /* localStorage bağlı ola bilər */ }
  // Cihazın dili: az/tr → az, ru → ru, en → en; heç biri tapılmasa az
  const prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
  for (const l of prefs) {
    const code = l.toLowerCase().slice(0, 2);
    if (code === "az" || code === "tr") return "az";
    if (code === "ru") return "ru";
    if (code === "en") return "en";
  }
  return "az";
}

function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");
}

// Şəkil varsa foto, yoxsa məhsulun rəngində çəkilmiş banka
function mediaHTML(item, loading, src = item.img) {
  return src
    ? `<img src="${src}" alt="" width="800" height="800" loading="${loading}" decoding="async">`
    : `<svg viewBox="0 0 120 156" style="--jam:${item.color}" aria-hidden="true"><use href="#jar"/></svg>`;
}

// ---- Kataloq: kateqoriya filtri, axtarış, banka/balon görünüşü ----
let activeCat = "all";   // "all" və ya kateqoriya id-si
let viewSize = "1";      // "1" = 1,2 kq banka, "3" = balon, "v" = vedrə (yalnız vedrəsi olanlar)
let query = "";

// Axtarış üçün: kiçik hərf, ə/ş/ç/ğ/ı/ö/ü → e/s/c/g/i/o/u
function norm(s) {
  return s.toLocaleLowerCase("az").replace(/[əşçğıöüi̇]/g, c => ({ "ə": "e", "ş": "s", "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ü": "u" }[c] || "i"));
}

function balonKg(cat) {
  return (cat.balon || "3").replace(",", currentLang === "en" ? "." : ",");
}

function cardSrc(item) {
  if (viewSize === "v" && item.vedre) return item.vedre[0].img;
  return viewSize === "3" && item.imgBalon ? item.imgBalon : item.img;
}

function locKg(kg) {
  return currentLang === "en" ? kg.replace(",", ".") : kg;
}

// Qramla çəki → "700 qr" / "10 kq"
function fmtWeight(g, t) {
  return g >= 1000 ? `${locKg(String(g / 1000).replace(".", ","))} ${t.unitKg}` : `${g} ${t.unitG}`;
}

// Pəncərədəki çəki seçimləri: banka, balon, varsa vedrələr
function sizeOptions(cat, item, t) {
  const opts = [
    { v: "1", label: t.size1, img: item.img },
    { v: "3", label: fill(t.size3, { kg: balonKg(cat) }), img: item.imgBalon || item.img }
  ];
  (item.vedre || []).forEach((x, i) => opts.push({
    v: "v" + i, label: fill(t.sizeVedre, { kg: locKg(x.kg) }), note: fill(t.drained, { w: fmtWeight(x.drained, t) }), img: x.img
  }));
  return opts;
}

function renderCatalog(lang) {
  const t = window.I18N[lang];
  const nav = document.querySelector("[data-cat-nav]");
  const root = document.querySelector("[data-catalog]");
  if (!nav || !root) return;
  nav.replaceChildren();
  root.replaceChildren();

  const total = window.CATALOG.reduce((n, c) => n + c.items.length, 0);
  const chips = [{ id: "all", label: t.filterAll, n: total }, ...window.CATALOG.map(c => ({ id: c.id, label: c.name[lang], n: c.items.length }))];
  for (const chip of chips) {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.cat = chip.id;
    b.innerHTML = `<span></span> <small>${chip.n}</small>`;
    b.querySelector("span").textContent = chip.label;
    b.addEventListener("click", () => { activeCat = chip.id; applyFilters(); });
    nav.append(b);
  }

  for (const cat of window.CATALOG) {
    const block = document.createElement("section");
    block.className = "cat";
    block.id = `cat-${cat.id}`;
    block.dataset.cat = cat.id;
    block.setAttribute("aria-labelledby", `cat-${cat.id}-title`);

    const head = document.createElement("div");
    head.className = "cat-head";
    const h3 = document.createElement("h3");
    h3.id = `cat-${cat.id}-title`;
    h3.textContent = cat.name[lang];
    const count = document.createElement("span");
    count.textContent = fill(t.itemsCount, { n: cat.items.length });
    head.append(h3, count);

    const list = document.createElement("ul");
    list.className = "product-grid";
    for (const item of cat.items) {
      const [name, desc] = item[lang];
      const li = document.createElement("li");
      li.dataset.search = norm([item.az[0], item.ru[0], item.en[0], cat.name.az, cat.name.ru, cat.name.en].join(" "));
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "product-card";
      btn.innerHTML = `
        <span class="product-media">${mediaHTML(item, "lazy", cardSrc(item))}</span>
        <span class="product-name"></span>
        <span class="product-desc"></span>
        <span class="product-size"></span>${item.vedre ? '<span class="product-extra"></span>' : ""}`;
      btn.querySelector(".product-name").textContent = name;
      btn.querySelector(".product-desc").textContent = desc;
      btn.addEventListener("click", () => openDialog(cat, item));
      li.append(btn);
      list.append(li);
    }
    block.append(head, list);
    root.append(block);
  }
  applyView();
  applyFilters();
}

// Banka/balon: kartlardakı şəkil və çəki yazısı dəyişir
function applyView() {
  const t = window.I18N[currentLang];
  document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === viewSize)));
  for (const cat of window.CATALOG) {
    const block = document.getElementById(`cat-${cat.id}`);
    if (!block) continue;
    block.querySelectorAll("li").forEach((li, i) => {
      const item = cat.items[i];
      const media = li.querySelector(".product-media");
      const src = cardSrc(item);
      const img = media.querySelector("img");
      if (img && src && img.getAttribute("src") !== src) img.src = src;
      li.querySelector(".product-size").textContent =
        viewSize === "v" && item.vedre ? fill(t.vedreCard, { list: item.vedre.map(x => locKg(x.kg)).join(" / ") })
        : viewSize === "3" ? fill(t.size3, { kg: balonKg(cat) }) : t.size1;
      const extra = li.querySelector(".product-extra");
      if (extra) { extra.textContent = t.vedreBadge; extra.hidden = viewSize === "v"; }
    });
  }
}

function applyFilters() {
  const q = norm(query.trim());
  let shown = 0;
  document.querySelectorAll("[data-cat-nav] button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cat === activeCat)));
  document.querySelectorAll("[data-catalog] .cat").forEach(block => {
    const catOk = activeCat === "all" || block.dataset.cat === activeCat;
    let visible = 0;
    block.querySelectorAll("li").forEach((li, i) => {
      const item = window.CATALOG.find(c => c.id === block.dataset.cat).items[i];
      const ok = catOk && (viewSize !== "v" || !!item.vedre) && (!q || li.dataset.search.includes(q));
      li.hidden = !ok;
      if (ok) visible++;
    });
    block.hidden = visible === 0;
    shown += visible;
  });
  const empty = document.querySelector("[data-no-results]");
  if (empty) empty.hidden = shown > 0;
}

document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { viewSize = b.dataset.view; applyView(); applyFilters(); }));
document.querySelector("[data-search]")?.addEventListener("input", e => { query = e.target.value; applyFilters(); });

// ---- Məhsul pəncərəsi ----
const dialog = document.getElementById("product");

function selectedSize() {
  const checked = dialog.querySelector('input[name="size"]:checked');
  return checked ? checked.value : "1";
}

function updateDialog() {
  if (!openProduct) return;
  const t = window.I18N[currentLang];
  const { cat, item } = openProduct;
  const [name, desc] = item[currentLang];
  const media = dialog.querySelector("[data-dialog-media]");
  // Balon seçiləndə, varsa balon şəkli göstərilir
  const opts = sizeOptions(cat, item, t);
  const box = dialog.querySelector("[data-sizes]");
  const keep = selectedSize();
  if (box.dataset.item !== item.id + "|" + currentLang) {
    box.replaceChildren(...opts.map(o => {
      const label = document.createElement("label");
      label.innerHTML = `<input type="radio" name="size"> <span></span>`;
      label.querySelector("input").value = o.v;
      label.querySelector("span").textContent = o.label;
      if (o.note) { const sm = document.createElement("small"); sm.textContent = o.note; label.querySelector("span").append(sm); }
      return label;
    }));
    box.dataset.item = item.id + "|" + currentLang;
    const want = opts.find(o => o.v === keep) ? keep : "1";
    box.querySelector(`input[value="${want}"]`).checked = true;
  }
  const cur = opts.find(o => o.v === selectedSize()) || opts[0];
  const src = cur.img;
  const key = item.id + "|" + src;
  if (media.dataset.item !== key) {
    media.innerHTML = mediaHTML(item, "eager", src);
    media.dataset.item = key;
  }
  dialog.querySelector("[data-dialog-cat]").textContent = cat.name[currentLang];
  dialog.querySelector("[data-dialog-name]").textContent = name;
  dialog.querySelector("[data-dialog-desc]").textContent = desc;
  const size = cur.label;
  const msg = fill(t.orderMsg, { name, cat: cat.name[currentLang], size });
  dialog.querySelector("[data-dialog-wa]").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
}

function openDialog(cat, item) {
  openProduct = { cat, item };
  const box = dialog.querySelector("[data-sizes]");
  delete box.dataset.item;
  box.replaceChildren(Object.assign(document.createElement("input"), { type: "radio", name: "size", value: viewSize === "v" ? "v0" : viewSize, checked: true, hidden: true }));
  updateDialog();
  dialog.showModal();
}

dialog.addEventListener("change", updateDialog);
dialog.addEventListener("close", () => { dialog.returnValue = ""; });

// closedby="any" dəstəklənməyən brauzerlərdə (Safari) kənara basanda bağlansın
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
  dialog.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e)) dialog.close(); });
}

function applyLanguage(lang) {
  currentLang = lang;
  const t = window.I18N[lang];
  document.documentElement.lang = lang;
  document.title = t.pageTitle;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (t[key]) el.textContent = t[key];
  });
  document.querySelectorAll("[data-i18n-attr]").forEach(el => {
    const [attr, key] = el.dataset.i18nAttr.split(":");
    if (t[key]) el.setAttribute(attr, t[key]);
  });
  document.querySelectorAll("[data-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  });
  renderCatalog(lang);
  updateDialog();
}

function setupContacts() {
  document.querySelectorAll("[data-phone]").forEach(a => { a.href = `tel:${PHONE}`; });
  document.querySelectorAll("[data-phone-text]").forEach(el => { el.textContent = PHONE_TEXT; });
  document.querySelectorAll("[data-whatsapp]").forEach(a => { a.href = `https://wa.me/${WHATSAPP}`; });
  document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
}

// Telefon/planşet menyusu: düymə açır, linkə basanda və ya Esc ilə bağlanır
(function setupMenu() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector("[data-menu-toggle]");
  if (!header || !toggle) return;
  const setOpen = (open) => {
    header.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  header.querySelectorAll(".main-nav a").forEach(a => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("nav-open")) { setOpen(false); toggle.focus(); }
  });
})();

// Hero fonu: iki şəkil arasında yavaş keçid. Hərəkət azaldılıbsa dəyişmir.
(function rotateHero() {
  const hero = document.querySelector(".hero");
  if (!hero || !hero.querySelector(".hero-bg-next")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  setInterval(() => {
    if (!document.hidden) hero.classList.toggle("is-alt");
  }, 12000);
})();
setupContacts();
applyLanguage(pickLanguage());

document.querySelectorAll("[data-lang]").forEach(btn => {
  btn.addEventListener("click", () => {
    const lang = btn.dataset.lang;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) {}
    applyLanguage(lang);
  });
});
