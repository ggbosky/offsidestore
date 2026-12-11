/*
 * Nahled motivu bez Shopify.
 *
 * Vykresli skutecne .liquid sekce pres liquidjs nad vymyslenym obchodem,
 * takze co uvidis v prohlizeci, je to same, co jde do zipu. Drive tu byl
 * rucne psany HTML mock, ktery se pokazde rozesel se skutecnym motivem.
 *
 * Pouziti:
 *   node shopify/tools/nahled.js [port]
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const { Liquid } = require("liquidjs");

const ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.argv[2]) || 4320;

/* ---------- Falesny obchod ---------- */

const KLUBY = [
  ["naramek-hc-slavia-praha-sla", "HC Slavia Praha", "SLA", "#b01e28", "#340a0e", "#ffffff"],
  ["naramek-hc-sparta-praha-spa", "HC Sparta Praha", "SPA", "#8a1020", "#2a050a", "#ffffff"],
  ["naramek-hc-ocelari-trinec-tri", "HC Oceláři Třinec", "TRI", "#ec0016", "#3d0206", "#ffffff"],
  ["naramek-hc-dynamo-pardubice-pce", "HC Dynamo Pardubice", "PCE", "#c8102e", "#1a1a1a", "#ffffff"],
  ["naramek-kometa-brno-kom", "HC Kometa Brno", "KOM", "#0b4ea2", "#061d3d", "#ffffff"],
  ["naramek-hc-rytiri-kladno-kla", "HC Rytíři Kladno", "KLA", "#0f9d4f", "#04301a", "#ffffff"],
  ["naramek-hc-verva-litvinov-lit", "HC Verva Litvínov", "LIT", "#0b4ea2", "#061d3d", "#ffffff"],
  ["naramek-ri-okna-berani-zlin-zln", "RI Okna Berani Zlín", "ZLN", "#f2c300", "#111111", "#111111"],
  ["naramek-vhk-robe-vsetin-vse", "VHK Robe Vsetín", "VSE", "#d81e05", "#2b0601", "#ffffff"],
  ["naramek-dukla-jihlava-jih", "Dukla Jihlava", "JIH", "#c8102e", "#1a1a1a", "#ffffff"],
  ["naramek-hk-dukla-trencin-tre", "HK Dukla Trenčín", "TRE", "#c8102e", "#1a1a1a", "#ffffff"],
  ["naramek-hc-slovan-bratislava-slb", "HC Slovan Bratislava", "SLB", "#3fa9e0", "#0d2d3d", "#ffffff"],
];

function obrazek(cesta) {
  return {
    src: cesta,
    alt: "",
    width: 1242,
    height: 1656,
    aspect_ratio: 0.75,
    toString: () => cesta,
  };
}

// Fotky naramku pro nahled jsou jen lokalne (shopify/nahled-fotky/ je
// v .gitignore). Kde chybi, ukazou se produkty bez fotky, tedy tak, jak
// je motiv vykresli v obchode, dokud se k produktu fotka nenahraje.
const MAME_FOTKY = fs.existsSync(path.join(ROOT, "nahled-fotky"));

function produkt(i) {
  const [handle, title, abbr, from, to, ink] = KLUBY[i];
  const img = MAME_FOTKY ? obrazek("/nahled-fotky/" + abbr.toLowerCase() + ".jpg") : null;
  const varianta = {
    id: 1000 + i,
    title: "Default Title",
    price: 29000,
    available: true,
  };
  return {
    id: 100 + i,
    handle: handle,
    title: title,
    vendor: "OffsideStore",
    url: "/produkt",
    price: 29000,
    price_min: 29000,
    price_varies: false,
    available: true,
    description:
      "<p>Hotový náramek v barvách klubu. Zapletený z originální hokejové " +
      "tkaničky, zakončený raženými písmeny se zkratkou.</p>" +
      "<ul><li>Originální hokejová tkanička</li><li>Ražená kovová písmena</li>" +
      "<li>Ruční kompletace v Česku</li></ul>",
    featured_image: img,
    images: img ? [img] : [],
    variants: [varianta],
    selected_or_first_available_variant: varianta,
    first_available_variant: varianta,
    metafields: {
      custom: {
        club_abbr: abbr,
        club_from: from,
        club_to: to,
        club_ink: ink,
      },
    },
  };
}

const PRODUKTY = KLUBY.map(function (_, i) {
  return produkt(i);
});

// Obchod zamerne nema vsechny stranky, at jde overit skryvani mrtvych
// odkazu. STRANKY=vse je vsechny, STRANKY=zadne zadnou.
const VSECHNY_STRANKY = ['doprava-a-vraceni', 'velikosti', 'pece', 'kontakt', 'pribeh', 'spoluprace'];
const REZIM_STRANEK = process.env.STRANKY || 'cast';
const EXISTUJICI = REZIM_STRANEK === 'vse' ? VSECHNY_STRANKY
  : REZIM_STRANEK === 'zadne' ? []
  : ['kontakt', 'pribeh'];

const STRANKY = {};
EXISTUJICI.forEach(function (h) {
  STRANKY[h] = { handle: h, title: h, url: '/pages/' + h };
});

// Skutecne zasady z obchodu (shopify/nahled-zasady/zasady.json, stazene
// z /policies/*, v .gitignore). Kdyz soubor chybi, bere se ukazka nize.
const CESTA_ZASAD = path.join(ROOT, "nahled-zasady", "zasady.json");
const SKUTECNE_ZASADY = fs.existsSync(CESTA_ZASAD)
  ? JSON.parse(fs.readFileSync(CESTA_ZASAD, "utf8"))
  : null;

// ZASADY=zadne simuluje obchod bez zverejnenych zasad.
const ZASADY = process.env.ZASADY === 'zadne' ? [] : SKUTECNE_ZASADY
  ? Object.keys(SKUTECNE_ZASADY).map(function (h) {
      return { title: SKUTECNE_ZASADY[h].title, url: '/policies/' + h, body: SKUTECNE_ZASADY[h].body };
    })
  : [
  { title: 'Zásady vracení peněz', url: '/policies/refund-policy' },
  { title: 'Zásady ochrany osobních údajů', url: '/policies/privacy-policy' },
  { title: 'Podmínky služby', url: '/policies/terms-of-service' },
  { title: 'Zásady pro doručování', url: '/policies/shipping-policy' },
  { title: 'Kontaktní údaje', url: '/policies/contact-information' },
  { title: 'Právní upozornění', url: '/policies/legal-notice' },
];

// Telo zasady schvalne obsahuje inline barvy z vkladani z Dokumentu,
// at jde overit, ze je styly motivu prebiji.
const TELO_ZASADY = [
  '<p style="color:#434343">Tyto všeobecné obchodní podmínky upravují vzájemná práva',
  'a povinnosti mezi prodávajícím a kupujícím.</p>',
  '<h2 style="color:#6fa8dc;background:#ffffff">1. Základní ustanovení</h2>',
  '<p style="color:#666"><span style="color:#999">Prezentace zboží</span> na webu',
  'je informativního charakteru.</p>',
  '<ul><li style="color:#434343"><strong>Ceny:</strong> včetně všech daní.</li>',
  '<li style="color:#434343">Bankovní převod na účet 3702421014/3030.</li></ul>',
  '<p><a href="/pages/kontakt" style="color:#1155cc">Kontaktuj nás</a></p>',
].join(' ');

const ZASADA = SKUTECNE_ZASADY
  ? ZASADY.find(function (z) { return z.url === "/policies/terms-of-service"; }) || ZASADY[0]
  : { title: "Terms of service", url: "/policies/terms-of-service", body: TELO_ZASADY };

const KOLEKCE = {
  id: 1,
  title: "Náramky",
  handle: "naramky",
  url: "/kolekce",
  description: "",
  products: PRODUKTY,
  products_count: PRODUKTY.length,
  all_products_count: PRODUKTY.length,
};

// PRIPLATEK_STAV=vyprodano -> produkt existuje, ale nema dostupnou variantu
const VYPRODANO = process.env.PRIPLATEK_STAV === "vyprodano";
const VARIANTA_PRIPLATKU = { id: 9001, price: 1200, available: !VYPRODANO };

const PRIPLATEK = {
  id: 900,
  title: "Příplatek za znak",
  handle: "priplatek-za-znak",
  price: 1200,
  variants: [VARIANTA_PRIPLATKU],
  first_available_variant: VYPRODANO ? null : VARIANTA_PRIPLATKU,
};

// all_products["handle"] v Liquidu. Obycejny objekt, ne Proxy — liquidjs
// si klice cte pres bezny pristup a Proxy by mu nemusel sednout.
const VSECHNY_PRODUKTY = {};
// Handle priplatkoveho produktu jde podstrcit promennou, at jde overit
// i zalozni hledani a stav, kdy produkt vubec neexistuje.
// PRIPLATEK_HANDLE=zadny  -> produkt se nenajde
// PRIPLATEK_HANDLE=znak-navic -> najde se az pres zalozni seznam
const HANDLE_PRIPLATKU = process.env.PRIPLATEK_HANDLE || PRIPLATEK.handle;
if (HANDLE_PRIPLATKU !== "zadny") {
  PRIPLATEK.handle = HANDLE_PRIPLATKU;
  VSECHNY_PRODUKTY[HANDLE_PRIPLATKU] = PRIPLATEK;
}
PRODUKTY.forEach(function (p) {
  VSECHNY_PRODUKTY[p.handle] = p;
});

// Naramek na miru s variantou pro kazdy pocet znaku 4-12 (cena vcetne
// znaku navic). NA_MIRU=zadny simuluje obchod bez nej (zalozni priplatek).
if (process.env.NA_MIRU !== "zadny") {
  const varianty = [];
  for (let n = 4; n <= 12; n += 1) {
    varianty.push({ id: 3000 + n, title: String(n), price: 29000 + (n - 3) * 1200, available: true });
  }
  VSECHNY_PRODUKTY["zakladni-konfiguracni-naramek"] = {
    id: 300,
    handle: "zakladni-konfiguracni-naramek",
    title: "Náramek na míru",
    price: 29000,
    variants: varianty,
    first_available_variant: varianty[0],
  };
}

/* ---------- Liquid ---------- */

const engine = new Liquid({
  root: [path.join(ROOT, "snippets"), path.join(ROOT, "sections")],
  extname: ".liquid",
});

function koruny(v) {
  if (v === null || v === undefined || v === "") return "";
  return Math.round(Number(v) / 100).toLocaleString("cs-CZ") + " Kč";
}

engine.registerFilter("money", koruny);
engine.registerFilter("money_with_currency", koruny);
engine.registerFilter("money_without_trailing_zeros", koruny);
engine.registerFilter("asset_url", function (v) {
  return "/assets/" + String(v).replace(/^\/+/, "");
});
engine.registerFilter("stylesheet_tag", function (v) {
  return '<link rel="stylesheet" href="' + v + '">';
});
engine.registerFilter("script_tag", function (v) {
  return '<script src="' + v + '"></script>';
});
engine.registerFilter("image_url", function (v) {
  return (v && v.src) || String(v || "");
});
engine.registerFilter("image_tag", function (src) {
  // liquidjs predava pojmenovane argumenty bud jako jeden objekt, nebo
  // jako plochou dvojici klic/hodnota. Zvladneme oboji.
  const args = Array.prototype.slice.call(arguments, 1);
  const a = {};
  for (let i = 0; i < args.length; i += 1) {
    const x = args[i];
    if (Array.isArray(x) && x.length === 2 && typeof x[0] === "string") {
      a[x[0]] = x[1];
    } else if (x && typeof x === "object" && !Array.isArray(x)) {
      Object.assign(a, x);
    } else if (typeof x === "string" && i + 1 < args.length) {
      a[x] = args[i + 1];
      i += 1;
    }
  }
  const povolene = ["class", "alt", "loading", "sizes", "width", "height", "fetchpriority"];
  const atr = Object.keys(a)
    .filter(function (k) {
      return povolene.indexOf(k) !== -1;
    })
    .map(function (k) {
      return " " + k + '="' + String(a[k]).replace(/"/g, "&quot;") + '"';
    })
    .join("");
  return '<img src="' + src + '"' + atr + ">";
});
engine.registerFilter("json", function (v) {
  return JSON.stringify(v === undefined ? null : v);
});
engine.registerFilter("handleize", function (v) {
  return String(v).toLowerCase().replace(/[^a-z0-9]+/g, "-");
});
engine.registerFilter("divided_by", function (v, d) {
  return Number(v) / Number(d);
});

// {% form 'customer' %} / {% form 'product', product %} zna jen Shopify.
// Pro nahled staci, aby se obsah vykreslil uvnitr <form> a aby uvnitr
// existoval objekt `form`.
engine.registerTag("form", {
  parse: function (token, remainTokens) {
    this.sablony = [];
    const m = /class:\s*'([^']*)'/.exec(token.args || "");
    this.trida = m ? m[1] : "";
    const stream = this.liquid.parser
      .parseStream(remainTokens)
      .on("tag:endform", function () {
        stream.stop();
      })
      .on("template", (tpl) => this.sablony.push(tpl))
      .on("end", function () {
        throw new Error("chybi endform");
      });
    stream.start();
  },
  render: function* (ctx, emitter) {
    emitter.write(
      '<form method="post" action="#"' + (this.trida ? ' class="' + this.trida + '"' : "") + ">",
    );
    ctx.push({ form: { posted_successfully: false, errors: null } });
    yield this.liquid.renderer.renderTemplates(this.sablony, ctx, emitter);
    ctx.pop();
    emitter.write("</form>");
  },
});

/* ---------- Sekce ---------- */

function nactiSchema(soubor) {
  const t = fs.readFileSync(path.join(ROOT, "sections", soubor + ".liquid"), "utf8");
  const m = t.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  return m ? JSON.parse(m[1]) : { settings: [], blocks: [] };
}

// Nastaveni ze sablony doplnime o vychozi hodnoty ze schematu, aby se
// nahled choval jako cerstve nahrany motiv.
function slozNastaveni(soubor, zeSablony) {
  const sch = nactiSchema(soubor);
  const out = {};
  (sch.settings || []).forEach(function (s) {
    if (s.id && "default" in s) out[s.id] = s.default;
  });
  return Object.assign(out, zeSablony || {});
}

function slozBloky(soubor, sablona) {
  const sch = nactiSchema(soubor);
  const poradi = sablona.block_order || Object.keys(sablona.blocks || {});
  return poradi.map(function (id) {
    const b = (sablona.blocks || {})[id] || {};
    const def =
      (sch.blocks || []).filter(function (x) {
        return x.type === b.type;
      })[0] || { settings: [] };
    const nast = {};
    (def.settings || []).forEach(function (s) {
      if (s.id && "default" in s) nast[s.id] = s.default;
    });
    return {
      id: id,
      type: b.type,
      settings: Object.assign(nast, b.settings || {}),
      shopify_attributes: "",
    };
  });
}

async function vykresliSekci(soubor, sablona, kontext) {
  const nast = slozNastaveni(soubor, sablona.settings);

  // Vybery, ktere v Shopify vraci objekt, ne retezec.
  if ("collection" in nast || soubor === "offside-kluby" || soubor === "offside-konfigurator") {
    nast.collection = KOLEKCE;
  }
  if ("collection_hint" in nast) nast.collection_hint = KOLEKCE_PREDPRODEJ;
  // Zamerne nechavame prazdne, at nahled overi hledani podle handle.
  if ("addon_product" in nast) nast.addon_product = "";
  if ("related_collection" in nast) nast.related_collection = KOLEKCE;

  // Obrazkove vybery nechavame prazdne, at se pouzije zaloha z assets.
  nast.image = "";
  if ("fallback_image" in nast) nast.fallback_image = "";

  const sekce = {
    id: soubor,
    settings: nast,
    blocks: slozBloky(soubor, sablona),
    index: 1,
  };

  const t = fs
    .readFileSync(path.join(ROOT, "sections", soubor + ".liquid"), "utf8")
    .replace(/\{%\s*schema\s*%\}[\s\S]*?\{%\s*endschema\s*%\}/, "");

  return engine.parseAndRender(t, Object.assign({ section: sekce }, kontext));
}

function obal(telo) {
  return [
    "<!doctype html>",
    '<html lang="cs">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>OffsideStore — náhled</title>",
    '<link rel="stylesheet" href="/assets/offside-global.css">',
    '<link rel="stylesheet" href="/assets/offside.css">',
    '<link rel="stylesheet" href="/assets/offside-stranky.css">',
    "<style>",
    "  body { background:#fff; color:#1c2733; margin:0; }",
    "  .nahled-lista { position:fixed; left:0; right:0; bottom:0; z-index:200; display:flex; gap:18px; align-items:center;",
    "    background:#000; border-bottom:1px solid #222; padding:10px 18px; font-size:14px; }",
    "  .nahled-lista a { color:#bbb; text-decoration:none; font-weight:700; letter-spacing:.06em; text-transform:uppercase; }",
    '  .nahled-lista a:hover { color:#fff; }',
    "  .nahled-lista span { color:#666; margin-left:auto; font-size:13px; letter-spacing:0; text-transform:none; }",
    "</style>",
    "</head>",
    "<body>",
    '<nav class="nahled-lista">',
    '  <a href="/">Domů</a>',
    '  <a href="/produkt">Produkt</a>',
    '  <a href="/kolekce">Kolekce</a>',
    "  <span>Náhled mimo Shopify — košík a pokladna nefungují</span>",
    "</nav>",
    telo,
    '<script src="/assets/offside-konfigurator.js"></script>',
    "</body>",
    "</html>",
  ].join("\n");
}

const SABLONY = {
  "/": "index",
  "/produkt": "product",
  "/kolekce": "collection",
  "/predprodej": "collection.predprodej",
  "/zasady": "policy",
  "/pages/pribeh": "page.pribeh",
};
// Kazda zasada ma i svou adresu /policies/<handle>, jako v Shopify.
ZASADY.forEach(function (z) {
  if (z.body) SABLONY[z.url] = "policy";
});

// Kolekce predprodeje: cepice a ksiltovky s vizualy z public/foto.
const CEPICE = [
  ["cepice-pivo", "Čepice — Pivo u hokeje", 52900, 1],
  ["cepice-zrak", "Čepice — Špatný zrak", 52900, 2],
  ["trucker-pivo", "Trucker — Pivo u hokeje", 56900, 3],
  ["trucker-zrak", "Trucker — Špatný zrak", 56900, 4],
  ["snapback-pivo", "Snapback — Pivo u hokeje", 56900, 5],
  ["snapback-zrak", "Snapback — Špatný zrak", 56900, 6],
  ["snapback-hockeystyle", "Snapback — #HOCKEYSTYLE", 56900, 7],
].map(function (x, i) {
  const img = obrazek("/assets/predprodej-vizual-" + x[3] + ".jpg");
  const v = { id: 2000 + i, title: "Default Title", price: x[2], available: true };
  return {
    id: 200 + i,
    handle: x[0],
    title: x[1],
    vendor: "OffsideStore",
    url: "/produkt",
    price: x[2],
    price_min: x[2],
    price_varies: false,
    available: true,
    description: "<p>Předprodej. Vyrábí se jen to, co se do konce termínu objedná.</p>",
    featured_image: img,
    images: [img],
    variants: [v],
    selected_or_first_available_variant: v,
    first_available_variant: v,
    metafields: { custom: {} },
  };
});

const KOLEKCE_PREDPRODEJ = {
  id: 2,
  title: "Předprodej",
  handle: "predprodej",
  url: "/predprodej",
  description: "",
  products: CEPICE,
  products_count: CEPICE.length,
  all_products_count: CEPICE.length,
};

async function stranka(cesta) {
  const jmeno = SABLONY[cesta];

  // Sablona muze byt JSON (seznam sekci) nebo Liquid s {% section %}.
  // Zasady maji Liquid, protoze pro ne Shopify JSON sablonu nepodporuje.
  const cestaJson = path.join(ROOT, "templates", jmeno + ".json");
  const cestaLiquid = path.join(ROOT, "templates", jmeno + ".liquid");
  let tpl = { order: [], sections: {} };
  let statickeSekce = [];

  if (fs.existsSync(cestaJson)) {
    tpl = JSON.parse(fs.readFileSync(cestaJson, "utf8"));
  } else if (fs.existsSync(cestaLiquid)) {
    const text = fs.readFileSync(cestaLiquid, "utf8");
    const re = /\{%-?\s*section\s+'([^']+)'\s*-?%\}/g;
    let m;
    while ((m = re.exec(text)) !== null) statickeSekce.push(m[1]);
  }

  const kontext = {
    routes: { root_url: "/", cart_url: "/kosik", search_url: "/hledat" },
    shop: { name: "OffsideStore", url: "", policies: ZASADY },
    pages: STRANKY,
    collections: { naramky: KOLEKCE },
    request: { design_mode: false, page_type: jmeno },
    all_products: VSECHNY_PRODUKTY,
    collection: cesta === "/predprodej" ? KOLEKCE_PREDPRODEJ : cesta === "/kolekce" ? KOLEKCE : null,
    product: cesta === "/produkt" ? PRODUKTY[0] : null,
    page: cesta === "/pages/pribeh" ? { title: "Náš příběh", handle: "pribeh", url: "/pages/pribeh" } : null,
    policy: cesta === "/zasady" ? ZASADA : ZASADY.find(function (z) { return z.url === cesta && z.body; }) || null,
    cart: { item_count: 0 },
  };

  async function bezpecne(s) {
    if (!s || !fs.existsSync(path.join(ROOT, "sections", s.type + ".liquid"))) return "";
    try {
      // Shopify obali kazdou sekci do div.shopify-section; nase CSS na to
      // spoleha (hero pod plovouci hlavickou), tak to nahled dela taky.
      const trida = s.skupina ? "shopify-section shopify-section-group-" + s.skupina : "shopify-section";
      return '<div class="' + trida + '">' + (await vykresliSekci(s.type, s, kontext)) + "</div>";
    } catch (e) {
      console.error("  chyba v " + s.type + ": " + e.message);
      return (
        '<pre style="color:#ff6b6b;padding:24px;white-space:pre-wrap">' +
        s.type +
        ": " +
        String(e.message) +
        "</pre>"
      );
    }
  }

  // Hlavicka a paticka zijou ve skupinach sekci, ne v sablone stranky.
  async function skupina(jmenoSkupiny) {
    const cestaSkupiny = path.join(ROOT, "sections", jmenoSkupiny + ".json");
    if (!fs.existsSync(cestaSkupiny)) return "";
    const g = JSON.parse(fs.readFileSync(cestaSkupiny, "utf8"));
    const out = [];
    for (const id of g.order) {
      out.push(await bezpecne(Object.assign({ skupina: jmenoSkupiny }, g.sections[id])));
    }
    return out.join("\n");
  }

  const kusy = [];
  kusy.push(await skupina("header-group"));
  // Jako v Dawnu: obsah stranky lezi v <main id="MainContent">, na ktery
  // miri odsazeni pod plovouci hlavickou v offside-global.css.
  kusy.push('<main id="MainContent">');
  for (const id of tpl.order) kusy.push(await bezpecne(tpl.sections[id]));
  for (const typ of statickeSekce) kusy.push(await bezpecne({ type: typ }));
  kusy.push("</main>");
  kusy.push(await skupina("footer-group"));

  return obal(kusy.join("\n"));
}

/* ---------- Server ---------- */

const TYPY = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

http
  .createServer(async function (req, res) {
    const cesta = decodeURIComponent(req.url.split("?")[0]);

    if (cesta in SABLONY) {
      try {
        const html = await stranka(cesta);
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(html);
      } catch (e) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("chyba: " + e.stack);
      }
    }

    // /assets/os-*.jpg lezi ve zdroji v public/foto/, do assets je
    // prendava az build. V nahledu je proto hledame i tam.
    const FOTKY = path.resolve(ROOT, "..", "public", "foto");
    let soubor = path.resolve(ROOT, cesta.replace(/^\/+/, ""));
    if (!fs.existsSync(soubor) && cesta.startsWith("/assets/")) {
      // Build prejmenovava par fotek na os-*.jpg, nahled je hleda pod puvodnim jmenem.
      const ALIASY = {
        "os-hero.jpg": "hero-beton.jpg",
        "os-banner.jpg": "naramky-beton.jpg",
        "os-vznik.jpg": "ruka-puk-slavia.jpg",
      };
      const jmeno = ALIASY[path.basename(cesta)] || path.basename(cesta);
      const vFotkach = path.resolve(FOTKY, jmeno);
      if (vFotkach.startsWith(FOTKY) && fs.existsSync(vFotkach)) soubor = vFotkach;
    }

    const uvnitr = soubor.startsWith(ROOT) || soubor.startsWith(FOTKY);
    if (!uvnitr || !fs.existsSync(soubor) || fs.statSync(soubor).isDirectory()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("404");
    }
    res.writeHead(200, {
      "Content-Type": TYPY[path.extname(soubor)] || "application/octet-stream",
    });
    fs.createReadStream(soubor).pipe(res);
  })
  .listen(PORT, "127.0.0.1", function () {
    console.log("nahled bezi na http://127.0.0.1:" + PORT);
  });
