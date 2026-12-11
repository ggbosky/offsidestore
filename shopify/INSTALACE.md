# OffsideStore — motiv pro Shopify

`offsidestore-motiv.zip` je kompletní motiv postavený na Dawn. Nahraješ ho
jako celek, nic se nekopíruje po souborech.

Všechno se dá měnit v editoru motivu: texty, barvy, fotky, odkazy. Bloky
(čísla v heru, kroky výroby, otázky) jdou přidávat, mazat a přetahovat myší.

Kluby v sekci **Komu fandíš** i v konfigurátoru se berou **z kolekce**. Co
přidáš do kolekce v adminu, objeví se na webu samo.

---

## 1. Nahraj motiv

Admin → **Internetový obchod → Motivy → Přidat motiv → Nahrát zip soubor** →
vyber `offsidestore-motiv.zip`.

Zatím ho **nepublikuj**. Klikni **Přizpůsobit** a projdi si kroky níž.

## 2. Přepni obchod do češtiny

Motiv už má češtinu jako výchozí jazyk, ale **jazyk obchodu je samostatné
nastavení** a řídí se podle něj pokladna, systémové e-maily i názvy
automatických kolekcí (např. `/collections/all`, která se jinak jmenuje
*Products*).

Admin → **Nastavení → Jazyky** → u češtiny **Změnit výchozí**. Pokud tam
čeština není, nejdřív **Přidat jazyk**.

> Dokud to neuděláš, bude část textu anglicky — a motiv s tím nic nenadělá,
> protože ty texty nepatří jemu, ale obchodu.

## 3. Založ kolekci s náramky

Admin → **Produkty → Kolekce → Vytvořit kolekci**, pojmenuj třeba
*Náramky* a přidej do ní klubové náramky.

Každý produkt = jeden klub. Fotku nahraj k produktu — objeví se v dlaždici
i na produktové stránce. Dokud fotku nemá, použije se výchozí fotka ze sekce.

Nepovinné metafieldy produktu, kterými se dá dlaždice doladit:

| Metafield | K čemu je |
| --- | --- |
| `custom.club_abbr` | zkratka, např. `SPA` (jinak poslední slovo z názvu) |
| `custom.club_from` | začátek barevného přechodu, hex |
| `custom.club_to` | konec přechodu, hex |
| `custom.club_ink` | barva zkratky, hex |

## 4. Delší nápis jako jedna položka v košíku

Shopify neumí ze storefrontu změnit cenu položky v košíku, cena vždy přijde
z varianty. Delší nápis proto stojí na produktu **Základní konfigurační
náramek** (handle `zakladni-konfiguracni-naramek`), který má **variantu pro
každý počet znaků** a v její ceně už jsou znaky navíc započítané. Do košíku
pak jde **jediná položka** a klub, nápis a barva tkaničky se k ní připíšou.
Stejně to uvidíš v pokladně i v objednávce.

### Nejrychleji: naimportuj přiložené CSV

Admin → **Produkty → Importovat** → vyber `naramek-na-miru.csv` →
**Nahrát a pokračovat** → **Importovat produkty**. Vznikne produkt
**Náramek na míru** s variantami 4 až 12 znaků (302 až 398 Kč, tedy 290 Kč
+ 12 Kč za každý znak navíc), bez sledování skladu. Konfigurátor si ho najde
sám, v editoru nic nastavovat nemusíš.

Ceny pak měníš přímo u variant produktu. Do kolekce s kluby ho nepřidávej.

### Nebo ručně

1. Otevři produkt (třeba **Základní konfigurační náramek**) → **Varianty →
   Přidat možnost**. Název *Počet znaků*, hodnoty `4` až `12`.
2. U každé varianty nastav cenu (290 Kč + 12 Kč za každý znak nad tři).
3. U všech variant vypni **Sledovat množství**.

Konfigurátor bere první produkt s variantami v tomhle pořadí: vybraný
v **Offside — Konfigurátor → Náramek na míru**, `naramek-na-miru`,
`zakladni-konfiguracni-naramek`. Číslo čte z názvu varianty, takže hodnota
může být i „6 znaků“. Nápisy do tří znaků jdou do košíku jako dosud, tedy
jako náramek vybraného klubu.

### Záloha: příplatek za znak

Když pro daný počet znaků varianta chybí, konfigurátor použije starý způsob:
náramek klubu a k němu samostatnou položku „příplatek za znak“ v množství
podle znaků navíc. Produkt příplatku jde naimportovat z
`priplatek-za-znak.csv` (**Produkty → Importovat**). Když jsou varianty
nastavené, příplatek se nepoužije, a pokud v obchodě nic jiného nepotřebuješ,
můžeš ho skrýt.

> Dokud neexistuje varianta ani příplatek, delší nápis nejde vložit do
> košíku. Konfigurátor radši nevloží nic než levnější náramek. V editoru
> motivu ti hláška řekne, co založit; zákazník vidí jen výzvu, ať napíše.

## 5. Propoj sekce s kolekcí

Admin → **Motivy → Přizpůsobit** → domovská stránka. U sekcí
**Offside — Komu fandíš** a **Offside — Konfigurátor** vyber v nastavení
kolekci z kroku 3.

Totéž u šablony produktu: **Offside — Produkt** → *Kolekce pro „Další kluby"*.

## 6. Obsahové stránky

V souboru `obsah-stranek.html` je připravený text osmi stránek včetně
obchodních podmínek a ochrany osobních údajů. U každé je napsaný handle
(URL), pod kterým ji má smysl založit.

Admin → **Internetový obchod → Stránky → Přidat stránku**, přepni editor do
režimu HTML (ikona `<>`) a vlož obsah. V **Šabloně** vyber `page`.

### Stránka Příběh

Admin → **Stránky → Přidat stránku**. Název *Náš příběh*, obsah nech
prázdný, v **Šabloně** vyber `page.pribeh`. Ulož a zkontroluj, že URL
(handle) je `pribeh`, na ni vede odkaz v hlavičce.

Všechny texty a fotky pak měníš v **Přizpůsobit → stránka Náš příběh**:
úvod v nastavení sekce, zbytek jako bloky (Kapitola, Citát, Dvě fotky,
Očíslovaný seznam, Závěr). Bloky jde přidávat, mazat a přetahovat.
Kapitoly se číslují samy. Kde fotku nevybereš, použije se fotka motivu.

## 7. Zveřejni zásady

Admin → **Nastavení → Zásady** (zásady vracení peněz, ochrany osobních
údajů, podmínky služby, doručování, kontaktní údaje, právní upozornění).

Co tam zveřejníš, objeví se ve sloupci **Právní** v patičce. Nic se nikam
neopisuje — patička čte přímo ty zásady.

### Názvy a pořadí

Shopify pojmenovává zásady podle jazyka obchodu, takže dokud není obchod
česky, vrací *Terms of service* a spol. Názvy si proto určuješ sám:
editor motivu → **Patička** → blok *Právní zásady* → pole
**Co vypsat a jak to pojmenovat**. Jeden řádek = jedna zásada:

```
terms-of-service | Obchodní podmínky
refund-policy | Vrácení a reklamace
shipping-policy | Doprava a doručení
privacy-policy | Ochrana osobních údajů
contact-information | Kontaktní údaje
legal-notice | Právní upozornění
```

- **Pořadí řádků** určuje pořadí v patičce.
- **Smazání řádku** zásadu z patičky odstraní. V Shopify zůstává zveřejněná
  a dostupná přes odkaz, jen ji nenabízíš v patičce.
- Zásada, kterou nemáš zveřejněnou, se přeskočí — řádek může zůstat.
- Handle poznáš z adresy: `/policies/terms-of-service` → `terms-of-service`.

Stejné pole má i sekce **Offside — Právní zásady**, která určuje nadpis
na samotné stránce zásady.

### Vzhled stránky

Text zásad se obvykle vkládá z Wordu nebo Dokumentu a nese si s sebou barvy
písma a pozadí, které se s barvami motivu nemusí potkat.
Motiv tyhle barvy přebíjí, včetně těch zapsaných přímo ve značce, takže
můžeš vkládat odkudkoliv a číst to půjde vždycky.

## 8. Publikuj

Až všechno sedí: **Motivy → Akce → Publikovat**.

---

## Struktura stránek

| Šablona | Sekce |
| --- | --- |
| Domovská stránka | Hero → Komu fandíš → Konfigurátor → Jak vzniká → Časté dotazy → Závěrečné CTA |
| Produkt | Offside — Produkt |
| Kolekce | Offside — Kolekce |
| Stránka | Offside — Stránka |

Pořadí sekcí na domovské stránce se dá kdykoli přetáhnout myší.

---

## Co se dá nastavit

### Offside — Hero
Štítek nad nadpisem, tři řádky nadpisu zvlášť (prostřední je světle
červený), text, dvě tlačítka, fotka, ztmavení fotky, výška úvodu (nejvýš
820 px) a akcentní barva. Fotka vyplňuje celou šířku se zakulacenými
spodními rohy. Text leží vlevo na tmavém přechodu s jemnou červenou
září, na telefonu dole. Čísla dole jsou bloky a leží v bílé kartě
s ikonkami přes spodní hranu fotky.

### Offside — Komu fandíš
Kolekce, počet klubů, text tlačítka, popisek pod názvem a záložní barvy pro
produkty bez metafieldů. Kliknutí na dlaždici přepne panel i akcentní barvu
sekce. Tlačítko vloží produkt rovnou do košíku.

### Offside — Konfigurátor
Kolekce, náramek na míru s variantami podle počtu znaků, záložní příplatkový
produkt (nebo jeho handle), počet znaků v základní ceně
a maximum, paleta barev tkaniček, akcentní barva. Tři kroky: klub, barva,
písmena. Cena se přepočítává při každém stisku klávesy a je vidět přímo
v tlačítku.

### Offside — Produkt
Výchozí fotka (než produkt dostane vlastní), poznámka pod tlačítkem, kolekce
pro „Další kluby" a řádky tabulky detailů jako bloky.

Klubový náramek je hotový kus, takže se na něm nic nenastavuje — personalizace
žije jen v konfigurátoru.

### Offside — Jak vzniká
Fotka vlevo, kroky vpravo. Každý krok je blok, čísla se přečíslují sama.

### Offside — Časté dotazy
Každá otázka je blok. Rozbaluje se nativně, funguje i bez JavaScriptu. Sekce
vkládá strukturovaná data, takže se otázky můžou objevit ve výsledcích Googlu.

### Offside — Patička
Značka, heslo, text, odběr novinek a sloupce odkazů jako bloky. Dva druhy
sloupců:

- **Sloupec odkazů** — odkazy po řádcích ve tvaru `Text | /cesta`.
- **Právní zásady** — vypíše zásady z Nastavení → Zásady, nic se nevyplňuje.

Odkaz na stránku nebo prázdnou kolekci, která v obchodě neexistuje, se
vynechá, a když ve sloupci nezbude nic, zmizí celý sloupec. Patička tak
nikdy neslibuje odkaz, který končí na 404. Vypínač je v nastavení sekce
(*Skrýt odkazy na neexistující stránky*).

Výpis všech kolekcí je **vypnutý**. Shopify zakládá i automatické kolekce
jako *Home page*, takže se v patičce objevovaly věci, které tam nepatří.

### Offside — Závěrečné CTA
Dva řádky nadpisu, text a dvě tlačítka.

---

## Když delší nápis nejde do košíku

Všechno nerovná se chyba v motivu — projdi to shora.

**„Nenašel jsem produkt Příplatek za znak"**

1. Existuje produkt v **Produkty**? Pokud ne, naimportuj `priplatek-za-znak.csv`.
2. Má správný **handle**? Produkty → produkt → dole **Upravit SEO** →
   *Popisovac URL* musí být `priplatek-za-znak`. Shopify ho generuje z názvu,
   takže přejmenování produktu handle **nezmění**.
3. Má zapnutý prodejní kanál **Internetový obchod**? Nepublikovaný produkt
   motiv nevidí, i když v adminu existuje.
4. Pořád nic? Vyber ho napevno: editor motivu → **Offside — Konfigurátor**
   → *Příplatek za znak*.

**„Produkt jsem našel, ale nemá žádný kus skladem"**

Produkt → sekce *Inventura* → **vypni Sledovat množství**. Admin to zapíná
automaticky s nulou kusů, takže produkt existuje, ale košík ho odmítne.
Příplatek není fyzické zboží, nemá se co vyprodávat.

**Jiná hláška pod tlačítkem**

To už je text přímo od Shopify — konfigurátor ho propouští beze změny,
ať je vidět skutečný důvod. Řekni mi ho a dohledám zbytek.

---

## Přihlášení v košíku

Text „Máte účet? Přihlaste se“ je v košíku schovaný. Zapneš ho v
**Přizpůsobit → Nastavení motivu → OffsideStore**. Odkaz na přihlášení
v pokladně řídí Shopify samo v **Nastavení → Zákaznické účty**, kde se
zobrazování odkazů na přihlášení vypíná.

## Poznámky

**Velikosti.** Náramky jsou univerzální s posuvným uzlem, nikde se velikost
nevybírá. Nedávej proto produktům varianty S/M/L — konfigurátor i produktová
stránka berou první dostupnou variantu.

**Fotky.** Dlaždice a karty počítají s fotkami na výšku v poměru 3:4 (běžná
fotka z telefonu). Taková fotka vyplní dlaždici přesně a nic se neořízne.
Fotka s jiným poměrem se po krajích trochu ořízne, aby dlaždici vyplnila.

**Jazyk.** Motiv má výchozí češtinu (`locales/cs.default.json`), takže texty
jako „Váš košík" nebo „Pokračovat v nákupu" jsou česky rovnou. Pokladna,
systémové e-maily a názvy automatických kolekcí se řídí jazykem obchodu — viz
krok 2. Nadpis na stránce kolekce jde přepsat v nastavení sekce
**Offside — Kolekce** (*Vlastní nadpis*).

**Barvy.** Každá sekce má vlastní akcentní barvu — je to záměr, aby šlo
nechat jednu sekci v klubové barvě.

**Styly.** Všechno je prefixované `.os-`. Doladit se dá v `assets/offside.css`,
`assets/offside-stranky.css` a `assets/offside-global.css`.

**Netestováno na živém obchodu.** Syntaxi Liquidu, platnost všech schémat,
JavaScript i strukturu zipu jsem ověřil a vzhled proklikal ve statickém
náhledu, ale na tvůj Shopify nevidím, takže jsem motiv nespustil naostro.
Kdyby něco neslo, pošli mi chybovou hlášku z editoru.
