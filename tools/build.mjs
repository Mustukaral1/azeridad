// Azəri Dad: statik səhifələri yaradır (SEO üçün).
// İşlətmək: node tools/build.mjs   (layihə qovluğunda)
// Mənbə: src/template.html + js/i18n.js + js/products.js
// Nəticə: index.html, ru/, en/, <kateqoriya>/, mehsul/<id>/, sitemap.xml, robots.txt, 404.html
// DİQQƏT: index.html və yaradılan qovluqları əllə dəyişməyin, src/template.html-i dəyişib yenidən işlədin.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SITE = "https://azeridad.com";
const PHONE = "+994553256789";
const PHONE_TEXT = "+994 55 325 67 89";
const WHATSAPP = "994553256789";
const LANGS = ["az", "ru", "en"];
const TODAY = new Date().toISOString().slice(0, 10);

// ---- Məlumat ----
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["js/i18n.js", "js/products.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx);
const I18N = ctx.window.I18N;
const CATALOG = ctx.window.CATALOG;
const TEMPLATE = fs.readFileSync(path.join(ROOT, "src/template.html"), "utf8");

// ---- Ünvanlar ----
const prefix = (l) => (l === "az" ? "" : "/" + l);
const homeUrl = (l) => `${prefix(l)}/`;
const catUrl = (l, c) => `${prefix(l)}/${c}/`;
const productUrl = (l, id) => `${prefix(l)}/mehsul/${id}/`;
const asset = (p) => (p.startsWith("/") ? p : "/" + p);
const abs = (u) => SITE + u;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const locKg = (l, kg) => (l === "en" ? kg.replace(",", ".") : kg);
const balonKg = (l, cat) => locKg(l, cat.balon || "3");

// ---- SEO mətnləri ----
// Tam adlar (başlıq və h1 üçün). Mürəbbələrdə AZ: "<ad> mürəbbəsi", EN: "<ad> preserve".
const RU_MUREBBE = {
  armud: "Варенье из груши", "dogranmis-armud": "Варенье из груши кусочками", feyxoa: "Варенье из фейхоа",
  heyva: "Варенье из айвы", qoz: "Варенье из грецких орехов", erik: "Варенье из абрикосов",
  "ag-gilas": "Варенье из белой черешни", moruq: "Варенье из малины", encir: "Варенье из инжира",
  albali: "Варенье из вишни", qarpiz: "Варенье из арбуза", zogal: "Варенье из кизила",
  ciyelek: "Варенье из клубники", boyurtken: "Варенье из ежевики", "cennet-almasi": "Варенье из райских яблочек",
  kivi: "Варенье из киви", "qara-tut": "Варенье из чёрного тутовника", "ag-tut": "Варенье из белого тутовника",
  qizilgul: "Варенье из лепестков роз"
};
const RU_TURSU = {
  xiyar: "Маринованные огурцы", goyem: "Маринованный тёрн", "alca-tursusu": "Маринованная алыча",
  "dolma-kelemi": "Маринованная капуста для долмы", "dolma-biberi": "Маринованный перец для долмы",
  "cennet-almasi-tursusu": "Маринованные райские яблочки", "kal-pomidor": "Маринованные зелёные помидоры",
  pomidor: "Маринованные помидоры", "heyva-tursusu": "Маринованная айва", ezgil: "Маринованная мушмула",
  "zogal-tursusu": "Маринованный кизил", heftebecer: "Хафтабеджар (овощное ассорти)", qarisiq: "Овощное ассорти",
  "aci-biber": "Маринованный острый перец"
};
const EN_FIX = { heftebecer: "Həftəbəcər pickles", "dolma-kelemi": "Pickled cabbage for dolma", "dolma-biberi": "Pickled peppers for dolma" };

function fullName(l, cat, item) {
  if (l === "az") return cat.id === "murebbe" ? `${item.az[0]} mürəbbəsi` : item.az[0];
  if (l === "ru") return (cat.id === "murebbe" ? RU_MUREBBE : cat.id === "tursu" ? RU_TURSU : {})[item.id] || item.ru[0];
  return cat.id === "murebbe" ? `${item.en[0]} preserve` : EN_FIX[item.id] || item.en[0];
}

const TXT = {
  az: {
    homeTitle: "Mürəbbə, cem və turşu topdan satış | Azəri Dad, Xaçmaz",
    homeDesc: "Azəri Dad: 2010-cu ildən ənənəvi mürəbbə, cem, meyvə əzməsi və turşular topdan satış. {n} çeşid, 1,2 kq banka və balon. Xaçmaz Şərab Zavodu. Zəng: {phone}.",
    catTitle: { murebbe: "Mürəbbə topdan satış: {n} çeşid", cem: "Cem topdan satış: {n} çeşid", ezme: "Meyvə əzməsi topdan satış: {n} çeşid", tursu: "Turşu topdan satış: {n} çeşid" },
    catDesc: "{names} və digər çeşidlər topdan: 1,2 kq banka və {kg} kq balon. Azəri Dad, 2010-cu ildən, Xaçmaz. Zəng: {phone}.",
    catIntro: {
      murebbe: "Azəri Dad mürəbbələri ənənəvi reseptlə, təbii meyvə və giləmeyvədən bişirilir. Armud, heyva, qoz, ərik, zoğal, qızılgül və digər çeşidlər 1,2 kq-lıq bankada və 3,5 kq-lıq balonda topdan satılır.",
      cem: "Cemlərimiz hamar və qatıdır: çörəyə, çaya və şirniyyata yaraşır. Feyxoa, əncir, şaftalı və ərik cemi 1,2 kq-lıq bankada və 3,5 kq-lıq balonda topdan satılır.",
      ezme: "Meyvə əzmələri meyvə şirəsi və alma püresindən hazırlanır: vişnə, zoğal, alça və nar. Ət yeməkləri, souslar və şirniyyat üçün. 1,2 kq-lıq bankada və 3 kq-lıq balonda topdan satılır.",
      tursu: "Ev üsulu ilə qoyulmuş turşular: xiyar, pomidor, dolma kələmi, həftəbəcər, qarışıq turşu və başqaları. 1,2 kq-lıq bankada və 3 kq-lıq balonda; həftəbəcər və qarışıq turşu həmçinin 1,7 kq və 17 kq vedrədə topdan satılır."
    },
    prodTitle: "{full} topdan satış | Azəri Dad",
    prodDesc: "{full} topdan: 1,2 kq banka və {kg} kq balon{vedre}. {desc} Azəri Dad, 2010-cu ildən, Xaçmaz. Zəng: {phone}.",
    prodText: "{full} topdan satılır: 1,2 kq-lıq şüşə banka və {kg} kq-lıq balon{vedre}. Azəri Dad 2010-cu ildən ənənəvi reseptlərlə hazırlanır, istehsal Xaçmaz Şərab Zavodundadır. Qiymət və çatdırılma üçün zəng edin və ya WhatsApp-da yazın: {phone}.",
    vedre: ", həmçinin 1,7 kq və 17 kq vedrə",
    home: "Ana səhifə", more: "Bu kateqoriyada başqa məhsullar", allProducts: "Bütün məhsullar", crumbs: "Səhifə yolu",
    footCats: "Məhsullar", notFound: "Səhifə tapılmadı", notFoundText: "Bu ünvanda səhifə yoxdur. Ana səhifəyə qayıdın və ya məhsullara baxın.",
    imgAlt: "{full}, 1,2 kq banka", locale: "az_AZ"
  },
  ru: {
    homeTitle: "Варенье, джем и соленья оптом | Azəri Dad, Азербайджан",
    homeDesc: "Azəri Dad: традиционное варенье, джем, фруктовое пюре и соленья оптом с 2010 года. {n} видов, банка 1,2 кг и баллон. Хачмазский винный завод. Тел.: {phone}.",
    catTitle: { murebbe: "Варенье оптом: {n} видов", cem: "Джем оптом: {n} вида", ezme: "Фруктовое пюре оптом: {n} вида", tursu: "Соленья оптом: {n} видов" },
    catDesc: "{names} и другие виды оптом: банка 1,2 кг и баллон {kg} кг. Azəri Dad, с 2010 года, Хачмаз, Азербайджан. Тел.: {phone}.",
    catIntro: {
      murebbe: "Варенье Azəri Dad варится по традиционным рецептам из натуральных фруктов и ягод. Груша, айва, грецкий орех, абрикос, кизил, лепестки роз и другие виды оптом в банках 1,2 кг и баллонах 3,5 кг.",
      cem: "Наши джемы гладкие и густые, хороши к хлебу, чаю и выпечке. Джем из фейхоа, инжира, персика и абрикоса оптом в банках 1,2 кг и баллонах 3,5 кг.",
      ezme: "Фруктовое пюре из сока фруктов и яблочного пюре: вишня, кизил, алыча и гранат. Для мясных блюд, соусов и выпечки. Оптом в банках 1,2 кг и баллонах 3 кг.",
      tursu: "Соленья по домашнему рецепту: огурцы, помидоры, капуста для долмы, хафтабеджар, ассорти и другие. Оптом в банках 1,2 кг и баллонах 3 кг; хафтабеджар и ассорти также в вёдрах 1,7 кг и 17 кг."
    },
    prodTitle: "{full} оптом | Azəri Dad",
    prodDesc: "{full} оптом: банка 1,2 кг и баллон {kg} кг{vedre}. {desc} Azəri Dad, с 2010 года, Хачмаз. Тел.: {phone}.",
    prodText: "{full} оптом: стеклянная банка 1,2 кг и баллон {kg} кг{vedre}. Azəri Dad готовит по традиционным рецептам с 2010 года, производство на Хачмазском винном заводе. Цена и доставка: позвоните или напишите в WhatsApp {phone}.",
    vedre: ", а также ведро 1,7 кг и 17 кг",
    home: "Главная", more: "Другие товары в этой категории", allProducts: "Вся продукция", crumbs: "Навигация",
    footCats: "Продукция", notFound: "Страница не найдена", notFoundText: "По этому адресу страницы нет. Вернитесь на главную или посмотрите продукцию.",
    imgAlt: "{full}, банка 1,2 кг", locale: "ru_RU"
  },
  en: {
    homeTitle: "Wholesale preserves, jams and pickles | Azəri Dad, Azerbaijan",
    homeDesc: "Azəri Dad: traditional preserves, jams, fruit purées and pickles, wholesale since 2010. {n} products in 1.2 kg jars and large jars. Made in Khachmaz, Azerbaijan. Call {phone}.",
    catTitle: { murebbe: "Wholesale preserves: {n} kinds", cem: "Wholesale jams: {n} kinds", ezme: "Wholesale fruit purées: {n} kinds", tursu: "Wholesale pickles: {n} kinds" },
    catDesc: "{names} and more, wholesale: 1.2 kg jar and {kg} kg large jar. Azəri Dad, since 2010, Khachmaz, Azerbaijan. Call {phone}.",
    catIntro: {
      murebbe: "Azəri Dad preserves are cooked from natural fruit and berries to traditional recipes. Pear, quince, walnut, apricot, cornelian cherry, rose petal and more, wholesale in 1.2 kg jars and 3.5 kg large jars.",
      cem: "Our jams are smooth and thick, good with bread, tea and baking. Feijoa, fig, peach and apricot jam, wholesale in 1.2 kg jars and 3.5 kg large jars.",
      ezme: "Fruit purées made from fruit juice and apple purée: sour cherry, cornelian cherry, cherry plum and pomegranate. For meat dishes, sauces and baking. Wholesale in 1.2 kg jars and 3 kg large jars.",
      tursu: "Pickles made the home way: cucumbers, tomatoes, cabbage for dolma, həftəbəcər, mixed pickles and more. Wholesale in 1.2 kg jars and 3 kg large jars; həftəbəcər and mixed pickles also in 1.7 kg and 17 kg buckets."
    },
    prodTitle: "{full}, wholesale | Azəri Dad",
    prodDesc: "{full}, wholesale: 1.2 kg jar and {kg} kg large jar{vedre}. {desc} Azəri Dad, since 2010, Khachmaz, Azerbaijan. Call {phone}.",
    prodText: "{full}, sold wholesale: 1.2 kg glass jar and {kg} kg large jar{vedre}. Azəri Dad has made traditional recipes since 2010, produced at the Khachmaz Sharab factory in Azerbaijan. Call or message us on WhatsApp for prices and delivery: {phone}.",
    vedre: ", plus 1.7 kg and 17 kg buckets",
    home: "Home", more: "More in this category", allProducts: "All products", crumbs: "Breadcrumb",
    footCats: "Products", notFound: "Page not found", notFoundText: "There is no page at this address. Go back to the home page or see our products.",
    imgAlt: "{full}, 1.2 kg jar", locale: "en_GB"
  }
};

// ---- Şablon köməkçiləri ----
function translate(html, l) {
  const t = I18N[l];
  html = html.replace(/<html lang="az">/, `<html lang="${l}">`);
  // data-i18n="key">mətn</tag>
  html = html.replace(/(<(\w+)\b[^>]*\sdata-i18n="(\w+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, _txt, close) =>
    t[key] ? open + esc(t[key]) + close : m);
  // data-i18n-attr="attr:key"
  html = html.replace(/<[^>]*\sdata-i18n-attr="([\w-]+):(\w+)"[^>]*>/g, (m, attr, key) =>
    t[key] ? m.replace(new RegExp(`\\s${attr}="[^"]*"`), ` ${attr}="${esc(t[key])}"`) : m);
  return html;
}

function headBlock({ l, title, desc, url, alt, image = "/assets/og.jpg", imgW = 1200, imgH = 630, type = "website", jsonld = [] }) {
  const t = TXT[l];
  const links = LANGS.map(x => `  <link rel="alternate" hreflang="${x}" href="${abs(alt[x])}">`).join("\n");
  return `  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${abs(url)}">
${links}
  <link rel="alternate" hreflang="x-default" href="${abs(alt.az)}">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Azəri Dad">
  <meta property="og:url" content="${abs(url)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${abs(image)}">
  <meta property="og:image:width" content="${imgW}">
  <meta property="og:image:height" content="${imgH}">
  <meta property="og:locale" content="${t.locale}">
  <meta name="twitter:card" content="summary_large_image">
${jsonld.map(j => `  <script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}`;
}

function footCats(l) {
  const t = TXT[l];
  const items = CATALOG.map(c => `<li><a href="${catUrl(l, c.id)}">${esc(c.name[l])}</a></li>`).join("");
  return `      <nav class="footer-cats" aria-label="${esc(t.footCats)}"><ul>${items}</ul></nav>`;
}

function page(l, { main, head, alt }) {
  let html = translate(TEMPLATE, l);
  html = html.replace("<!--SEO-->", head);
  html = html.replace("<!--FOOTCATS-->", footCats(l));
  // Dil düymələri: hər dil bu səhifənin o dildəki ünvanına aparır
  html = html.replace(/<button type="button" data-lang="(\w+)" aria-pressed="\w+">/g, (m, x) =>
    `<button type="button" data-lang="${x}" data-href="${alt[x]}" aria-pressed="${x === l}">`);
  if (main !== null) {
    const a = html.indexOf("<!--HOME-START-->"), b = html.indexOf("<!--HOME-END-->");
    html = html.slice(0, a) + main + html.slice(b + "<!--HOME-END-->".length);
    // Başqa səhifələrdə menyu bölmələri ana səhifəyə aparır
    html = html.replace(/href="#(top|products|about)"/g, (m, id) => `href="${homeUrl(l)}${id === "top" ? "" : "#" + id}"`);
  }
  return html.replace(/<!--HOME-(START|END)-->\n?/g, "");
}

// ---- Kartlar (main.js renderCatalog ilə eyni quruluş) ----
function card(l, cat, item, loading = "lazy") {
  const [name, desc] = item[l];
  const t = I18N[l];
  const media = item.img
    ? `<img src="${asset(item.img)}" alt="${esc(fill(TXT[l].imgAlt, { full: fullName(l, cat, item) }))}" width="800" height="800" loading="${loading}" decoding="async">`
    : `<svg viewBox="0 0 120 156" style="--jam:${item.color}" aria-hidden="true"><use href="#jar"/></svg>`;
  return `<li><a class="product-card" href="${productUrl(l, item.id)}" data-id="${item.id}">
        <span class="product-media">${media}</span>
        <span class="product-name">${esc(name)}</span>
        <span class="product-desc">${esc(desc)}</span>
        <span class="product-size">${esc(t.size1)}</span>${item.vedre ? `<span class="product-extra">${esc(t.vedreBadge)}</span>` : ""}</a></li>`;
}

function catalogHTML(l) {
  const t = I18N[l];
  return CATALOG.map(cat => `<section class="cat" id="cat-${cat.id}" data-cat="${cat.id}" aria-labelledby="cat-${cat.id}-title">
      <div class="cat-head"><h3 id="cat-${cat.id}-title"><a href="${catUrl(l, cat.id)}">${esc(cat.name[l])}</a></h3><span>${esc(fill(t.itemsCount, { n: cat.items.length }))}</span></div>
      <ul class="product-grid">${cat.items.map(i => card(l, cat, i)).join("")}</ul>
    </section>`).join("\n");
}

// ---- Strukturlaşdırılmış məlumat ----
const ORG = {
  "@type": "Organization", "@id": SITE + "/#org", name: "Azəri Dad", url: SITE + "/",
  logo: SITE + "/assets/icon-192.png", image: SITE + "/assets/og.jpg", telephone: PHONE, foundingDate: "2010",
  address: { "@type": "PostalAddress", addressLocality: "Xaçmaz", addressCountry: "AZ" },
  contactPoint: { "@type": "ContactPoint", telephone: PHONE, contactType: "sales", availableLanguage: ["az", "ru", "en"] }
};
const crumbsLD = (list) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: list.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(url) }))
});

function crumbsHTML(l, list) {
  return `<nav class="crumbs" aria-label="${esc(TXT[l].crumbs)}"><ol>${list.map(([name, url], i) =>
    i === list.length - 1 ? `<li><span aria-current="page">${esc(name)}</span></li>` : `<li><a href="${url}">${esc(name)}</a></li>`).join("")}</ol></nav>`;
}

// ---- Səhifələr ----
const out = new Map(); // fayl yolu → html
const urls = [];       // sitemap üçün: { alt }
const total = CATALOG.reduce((n, c) => n + c.items.length, 0);

for (const l of LANGS) {
  const t = TXT[l];
  const alt = Object.fromEntries(LANGS.map(x => [x, homeUrl(x)]));
  const head = headBlock({
    l, title: t.homeTitle, desc: fill(t.homeDesc, { n: total, phone: PHONE_TEXT }), url: homeUrl(l), alt,
    jsonld: [{ "@context": "https://schema.org", "@graph": [ORG, { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "Azəri Dad", inLanguage: ["az", "ru", "en"], publisher: { "@id": SITE + "/#org" } }] }]
  });
  let html = page(l, { main: null, head, alt });
  html = html.replace("<div data-catalog></div>", `<div data-catalog>\n${catalogHTML(l)}\n</div>`);
  out.set(l === "az" ? "index.html" : `${l}/index.html`, html);
}
urls.push({ alt: Object.fromEntries(LANGS.map(x => [x, homeUrl(x)])), pri: "1.0" });

for (const cat of CATALOG) {
  const alt = Object.fromEntries(LANGS.map(x => [x, catUrl(x, cat.id)]));
  for (const l of LANGS) {
    const t = TXT[l];
    const kg = balonKg(l, cat);
    const names = cat.items.slice(0, 5).map(i => fullName(l, cat, i)).join(", ");
    const title = fill(t.catTitle[cat.id], { n: cat.items.length }) + " | Azəri Dad";
    const crumbs = [[t.home, homeUrl(l)], [cat.name[l], catUrl(l, cat.id)]];
    const head = headBlock({
      l, title, desc: fill(t.catDesc, { names, kg, phone: PHONE_TEXT }), url: catUrl(l, cat.id), alt,
      jsonld: [crumbsLD(crumbs), {
        "@context": "https://schema.org", "@type": "ItemList", name: cat.name[l],
        itemListElement: cat.items.map((i, n) => ({ "@type": "ListItem", position: n + 1, url: abs(productUrl(l, i.id)), name: fullName(l, cat, i) }))
      }]
    });
    const main = `    <section class="page-section">
      <div class="wrap">
        ${crumbsHTML(l, crumbs)}
        <h1>${esc(cat.name[l])}</h1>
        <p class="lead">${esc(t.catIntro[cat.id])}</p>
        <ul class="product-grid">${cat.items.map((i, n) => card(l, cat, i, n < 4 ? "eager" : "lazy")).join("")}</ul>
        <p class="page-more"><a class="btn btn-ghost" href="${homeUrl(l)}#products">${esc(t.allProducts)}</a></p>
      </div>
    </section>
`;
    out.set(`${prefix(l).slice(1)}${prefix(l) ? "/" : ""}${cat.id}/index.html`, page(l, { main, head, alt }));
  }
  urls.push({ alt, pri: "0.8" });
}

for (const cat of CATALOG) {
  for (const item of cat.items) {
    const alt = Object.fromEntries(LANGS.map(x => [x, productUrl(x, item.id)]));
    for (const l of LANGS) {
      const t = TXT[l], it = I18N[l];
      const full = fullName(l, cat, item);
      const [name, desc] = item[l];
      const kg = balonKg(l, cat);
      const vedre = item.vedre ? t.vedre : "";
      const crumbs = [[t.home, homeUrl(l)], [cat.name[l], catUrl(l, cat.id)], [full, productUrl(l, item.id)]];
      const images = [item.img, item.imgBalon, ...(item.vedre || []).map(v => v.img)].filter(Boolean).map(p => abs(asset(p)));
      const head = headBlock({
        l, title: fill(t.prodTitle, { full }), desc: fill(t.prodDesc, { full, kg, vedre, desc, phone: PHONE_TEXT }),
        url: productUrl(l, item.id), alt, type: "product",
        image: item.img ? asset(item.img) : "/assets/og.jpg", imgW: item.img ? 800 : 1200, imgH: item.img ? 800 : 630,
        jsonld: [crumbsLD(crumbs), {
          "@context": "https://schema.org", "@type": "Product", name: full, sku: item.id, description: `${desc} ${fill(t.prodText, { full, kg, vedre, phone: PHONE_TEXT })}`,
          image: images, category: cat.name[l], brand: { "@type": "Brand", name: "Azəri Dad" },
          manufacturer: { "@type": "Organization", name: "Azəri Dad", url: SITE + "/" }, url: abs(productUrl(l, item.id))
        }]
      });
      const sizes = [it.size1, fill(it.size3, { kg }), ...(item.vedre || []).map(v => fill(it.sizeVedre, { kg: locKg(l, v.kg) }))];
      const msg = fill(it.orderMsg, { name, cat: cat.name[l], size: it.size1 });
      const others = cat.items.filter(i => i !== item);
      const img = item.img
        ? `<img src="${asset(item.img)}" alt="${esc(fill(t.imgAlt, { full }))}" width="800" height="800" fetchpriority="high">`
        : `<svg viewBox="0 0 120 156" style="--jam:${item.color}" aria-hidden="true"><use href="#jar"/></svg>`;
      const main = `    <section class="page-section">
      <div class="wrap">
        ${crumbsHTML(l, crumbs)}
        <article class="product-page" data-product-page="${item.id}">
          <div class="dialog-media" data-dialog-media>${img}</div>
          <div class="dialog-info">
            <p class="dialog-cat" data-dialog-cat><a href="${catUrl(l, cat.id)}">${esc(cat.name[l])}</a></p>
            <h1 data-dialog-name>${esc(full)}</h1>
            <p class="lead" data-dialog-desc>${esc(desc)}</p>
            <p>${esc(fill(t.prodText, { full, kg, vedre, phone: PHONE_TEXT }))}</p>
            <fieldset class="sizes">
              <legend>${esc(it.sizesLabel)}</legend>
              <div class="size-options" data-sizes>${sizes.map((s, n) => `<label><input type="radio" name="size-page" value="${n === 0 ? "1" : n === 1 ? "3" : "v" + (n - 2)}"${n === 0 ? " checked" : ""}> <span>${esc(s)}</span></label>`).join("")}</div>
            </fieldset>
            <div class="dialog-actions">
              <a class="btn btn-call" data-dialog-wa href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${esc(it.orderWhatsapp)}</a>
              <a class="btn btn-ghost" href="tel:${PHONE}" data-phone>${esc(it.call)}</a>
            </div>
          </div>
        </article>
        ${others.length ? `<h2 class="page-sub">${esc(t.more)}</h2>
        <ul class="product-grid">${others.map(i => card(l, cat, i)).join("")}</ul>` : ""}
      </div>
    </section>
`;
      out.set(`${prefix(l).slice(1)}${prefix(l) ? "/" : ""}mehsul/${item.id}/index.html`, page(l, { main, head, alt }));
    }
    urls.push({ alt, pri: "0.6" });
  }
}

// 404 (GitHub Pages bunu istənilən olmayan ünvanda göstərir)
{
  const l = "az", t = TXT[l];
  const alt = Object.fromEntries(LANGS.map(x => [x, homeUrl(x)]));
  const head = `  <title>${esc(t.notFound)} | Azəri Dad</title>\n  <meta name="robots" content="noindex">`;
  const main = `    <section class="page-section">
      <div class="wrap">
        <h1>${esc(t.notFound)}</h1>
        <p class="lead">${esc(t.notFoundText)}</p>
        <p class="page-more"><a class="btn btn-call" href="/">${esc(t.home)}</a> <a class="btn btn-ghost" href="/#products">${esc(t.allProducts)}</a></p>
      </div>
    </section>
`;
  out.set("404.html", page(l, { main, head, alt }));
}

// sitemap.xml və robots.txt
const sm = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.flatMap(({ alt, pri }) => LANGS.map(l => `  <url>
    <loc>${abs(alt[l])}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${pri}</priority>
${LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${abs(alt[x])}"/>`).join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(alt.az)}"/>
  </url>`)).join("\n")}
</urlset>
`;
out.set("sitemap.xml", sm);
out.set("robots.txt", `User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);

// Köhnə yaradılmış qovluqları təmizlə və yaz
for (const d of ["ru", "en", "mehsul", ...CATALOG.map(c => c.id)]) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });
for (const [file, html] of out) {
  const p = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}
console.log(`${out.size} fayl yazıldı (${urls.length * 3} ünvan sitemap-də).`);
