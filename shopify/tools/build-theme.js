/*
 * Sestavi nahratelny Shopify motiv: vezme cistou Dawn, prida nase sekce,
 * styly a fotky, prepne motiv do svetle palety a zabali to do platneho zipu.
 *
 * Pouziti:
 *   node shopify/tools/build-theme.js <slozka-s-dawn> <vystup.zip>
 *
 * Proc vlastni zip: Compress-Archive i .NET ZipFile na Windows zapisuji
 * cesty se zpetnym lomitkem a Shopify takovy archiv odmitne.
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const [, , DAWN, OUT] = process.argv;
if (!DAWN || !OUT) {
  console.error("pouziti: node build-theme.js <dawn-slozka> <vystup.zip>");
  process.exit(1);
}

const ROOT = path.resolve(__dirname, "..");
const PROJECT = path.resolve(ROOT, "..");

function kopiruj(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

/* ---------- 1. Nase sekce, styly a skripty ---------- */

let pocet = 0;
for (const slozka of ["sections", "assets", "snippets"]) {
  const dir = path.join(ROOT, slozka);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (fs.statSync(path.join(dir, f)).isDirectory()) continue;
    kopiruj(path.join(dir, f), path.join(DAWN, slozka, f));
    pocet++;
  }
}
console.log("sekce a assety: " + pocet);

/* ---------- 2. Fotky jako vychozi obrazky ---------- */

const fotky = {
  "hero-beton.jpg": "os-hero.jpg",
  "naramky-beton.jpg": "os-banner.jpg",
  "ruka-puk-slavia.jpg": "os-vznik.jpg",
};
for (const [zdroj, cil] of Object.entries(fotky)) {
  const p = path.join(PROJECT, "public", "foto", zdroj);
  if (fs.existsSync(p)) kopiruj(p, path.join(DAWN, "assets", cil));
}
let pocetFotek = Object.keys(fotky).length;

// Vsechno z public/foto/ pojmenovane os-* jde do assets rovnou pod svym
// jmenem. Diky tomu staci pridat obrazek do slozky a sekce si na nej muze
// sahnout pres asset_url, bez zasahu do tohohle skriptu.
// (shopify/fotky/ je v .gitignore, takze by takovy obrazek zustal jen na
// jednom pocitaci a build by jinde tise vynechal.)
const vlastniDir = path.join(PROJECT, "public", "foto");
if (fs.existsSync(vlastniDir)) {
  for (const f of fs.readdirSync(vlastniDir)) {
    if (!f.startsWith("os-")) continue;
    if (fs.statSync(path.join(vlastniDir, f)).isDirectory()) continue;
    kopiruj(path.join(vlastniDir, f), path.join(DAWN, "assets", f));
    pocetFotek++;
  }
}
console.log("fotky: " + pocetFotek);

/* ---------- 3. Sablony ---------- */

const tplDir = path.join(ROOT, "templates");
if (fs.existsSync(tplDir)) {
  for (const f of fs.readdirSync(tplDir)) {
    kopiruj(path.join(tplDir, f), path.join(DAWN, "templates", f));
  }
  console.log("sablony: " + fs.readdirSync(tplDir).length);
}

/* ---------- 4. Nase CSS do hlavicky layoutu ---------- */

const layoutPath = path.join(DAWN, "layout", "theme.liquid");
let layout = fs.readFileSync(layoutPath, "utf8");
if (!layout.includes("offside-global.css")) {
  const kotva = "{{ 'base.css' | asset_url | stylesheet_tag }}";
  if (!layout.includes(kotva)) throw new Error("v theme.liquid chybi base.css");

  const odkazy =
    "    {{ 'offside-global.css' | asset_url | stylesheet_tag }}\n" +
    "    {{ 'offside.css' | asset_url | stylesheet_tag }}\n" +
    "    {{ 'offside-stranky.css' | asset_url | stylesheet_tag }}\n";

  // V hlavicce kvuli prvnimu vykresleni, jinak problikne bila.
  layout = layout.replace(kotva, kotva + "\n" + odkazy);

  // A jeste jednou na konci tela. Dawn si styly jednotlivych sekci nacita
  // az v <body>, takze by nase pravidla jinak prebil: vyhrava to, co je
  // v dokumentu pozdeji. Soubor uz prohlizec ma, nestahuje ho znovu.
  if (!layout.includes("</body>")) throw new Error("v theme.liquid chybi </body>");
  layout = layout.replace("</body>", odkazy + "  </body>");

  fs.writeFileSync(layoutPath, layout);
  console.log("theme.liquid: styly pripojeny v hlavicce i na konci tela");
} else {
  console.log("theme.liquid: styly uz pripojeny");
}

/* ---------- 4b. Prihlaseni v kosiku jen na prani ---------- */

/*
 * Dawn v prazdnem kosiku a v supliku kosiku nabizi "Mate ucet? Prihlaste
 * se". Obchod ucty zatim nepouziva, tak to schovame za prepinac v
 * Nastaveni motivu -> OffsideStore (vychozi vypnuto). Zapnout jde kdykoliv
 * pozdeji bez zasahu do kodu.
 */
const podminkaUctu = "{%- if shop.customer_accounts_enabled and customer == null -%}";
const novaPodminka =
  "{%- if settings.os_prihlaseni_v_kosiku and shop.customer_accounts_enabled and customer == null -%}";
for (const soubor of ["sections/main-cart-items.liquid", "snippets/cart-drawer.liquid"]) {
  const p = path.join(DAWN, soubor);
  let t = fs.readFileSync(p, "utf8");
  if (t.includes(novaPodminka)) continue;
  if (!t.includes(podminkaUctu)) throw new Error(soubor + ": nenasel jsem blok s prihlasenim");
  fs.writeFileSync(p, t.split(podminkaUctu).join(novaPodminka));
}

const ssPath = path.join(DAWN, "config", "settings_schema.json");
const ss = JSON.parse(fs.readFileSync(ssPath, "utf8"));
if (!ss.some((g) => g.name === "OffsideStore")) {
  ss.push({
    name: "OffsideStore",
    settings: [
      {
        type: "checkbox",
        id: "os_prihlaseni_v_kosiku",
        label: "Nabízet v košíku přihlášení k účtu",
        info: "Text „Máte účet? Přihlaste se“. Odkaz na přihlášení v pokladně se vypíná v Nastavení → Zákaznické účty.",
        default: false,
      },
    ],
  });
  fs.writeFileSync(ssPath, JSON.stringify(ss, null, 2) + "\n");
}
console.log("kosik: prihlaseni schovane (Nastaveni motivu -> OffsideStore)");

/* ---------- 5. Svetla paleta motivu ---------- */

const sdPath = path.join(DAWN, "config", "settings_data.json");
const sd = JSON.parse(fs.readFileSync(sdPath, "utf8"));
const preset = typeof sd.current === "string" ? sd.presets[sd.current] : sd.current;

const svetle = {
  background: "#FFFFFF",
  background_gradient: "",
  text: "#1C2733",
  button: "#EC0016",
  button_label: "#FFFFFF",
  secondary_button_label: "#1C2733",
  shadow: "#122646",
};
for (const klic of Object.keys(preset.color_schemes)) {
  preset.color_schemes[klic].settings = Object.assign(
    {},
    preset.color_schemes[klic].settings,
    svetle,
  );
}
// Dawn bere sirku jen po stovkach (1000-1600). Neplatna hodnota (treba
// 1240) zneplatni cele settings_data a editor pak hlasi chybejici barevna
// schemata. Nase sekce si sirku 1240 px drzi vlastnim CSS.
preset.page_width = 1200;
preset.buttons_radius = 40;
preset.buttons_border_thickness = 0;
preset.card_color_scheme = preset.card_color_scheme || "scheme-1";
// "current" v cisté Dawn je jen jmeno predvolby ("Dawn"). Editor motivu
// ale hleda barevna schemata primo v "current" a bez nich hlasi "barevna
// schemata musi byt definovana v settings_data a settings_schema".
// Zapiseme proto do "current" celou kopii predvolby, tak jak to Shopify
// samo ulozi po prvnim ulozeni v editoru.
sd.current = JSON.parse(JSON.stringify(preset));

// Kontrola: kazda hodnota typu range/select musi projit pravidly schematu,
// jinak Shopify potichu zahodi cele nastaveni motivu.
{
  const schema = JSON.parse(fs.readFileSync(path.join(DAWN, "config", "settings_schema.json"), "utf8"));
  const defs = {};
  for (const g of schema) for (const st of g.settings || []) if (st.id) defs[st.id] = st;
  const vychozi = JSON.parse(fs.readFileSync(path.join(DAWN, "config", "settings_data.json"), "utf8"));
  const puvodni = typeof vychozi.current === "string" ? vychozi.presets[vychozi.current] : vychozi.current;
  for (const [klic, hodnota] of Object.entries(sd.current)) {
    const d = defs[klic];
    if (!d || hodnota === puvodni[klic]) continue; // hodnoty z cisté Dawn nechavame
    if (d.type === "range") {
      const krok = d.step || 1;
      const ok = hodnota >= d.min && hodnota <= d.max && Number.isInteger(Math.round(((hodnota - d.min) / krok) * 1e6) / 1e6);
      if (!ok) throw new Error(`settings_data: ${klic}=${hodnota} neprojde rozsahem ${d.min}-${d.max} po ${krok}`);
    }
    if (d.type === "select" && !d.options.some((o) => o.value === hodnota)) {
      throw new Error(`settings_data: ${klic}=${hodnota} neni mezi moznostmi`);
    }
  }
}
fs.writeFileSync(sdPath, JSON.stringify(sd, null, 2) + "\n");
console.log("paleta: " + Object.keys(preset.color_schemes).length + " schemat na svetlou");

/* ---------- 6. Cestina jako vychozi jazyk motivu ---------- */

/*
 * Dawn ma kompletni cesky preklad, jen jako vychozi jazyk veze anglictinu
 * (soubor s priponou .default). Bez teto zameny by zakaznik videl
 * "YOUR CART", "Continue shopping" a dalsi anglicke texty Dawnu.
 * Prehozeni pripony je zpusob, jakym se vychozi jazyk motivu urcuje.
 */

const locDir = path.join(DAWN, "locales");
const prejmenuj = [
  ["en.default.json", "en.json"],
  ["en.default.schema.json", "en.schema.json"],
  ["cs.json", "cs.default.json"],
  ["cs.schema.json", "cs.default.schema.json"],
];

// Kdyz uz cestina vychozi je (stavime nad drive sestavenym motivem),
// neni co prehazovat.
if (fs.existsSync(path.join(locDir, "cs.default.json"))) {
  console.log("jazyk: cestina uz vychozi je");
} else {
  const chybi = prejmenuj
    .map(([z]) => z)
    .filter((f) => !fs.existsSync(path.join(locDir, f)));
  if (chybi.length) throw new Error("v locales chybi: " + chybi.join(", "));

  for (const [zdroj, cil] of prejmenuj) {
    fs.renameSync(path.join(locDir, zdroj), path.join(locDir, cil));
  }
  console.log("jazyk: vychozi je cestina (cs.default.json)");
}

/* ---------- 7. Zabaleni ---------- */

execFileSync(
  process.execPath,
  [
    path.join(__dirname, "make-zip.js"),
    DAWN,
    OUT,
    "assets",
    "config",
    "layout",
    "locales",
    "sections",
    "snippets",
    "templates",
  ],
  { stdio: "inherit" },
);
