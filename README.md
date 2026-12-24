# B3D Print Studio

Slovenská a anglická webová kalkulačka pre filamentovú tlač. Predvolené údaje sú ukážkové. Pred ponukou uprav sadzby, rezervy a DPH podľa svojich podmienok.

## Windows
Stačí Start.cmd. Pri štarte skontroluje main na GitHube. Prvé spustenie potrebuje internet. Potom funguje aj offline. Lokálna kópia v %LOCALAPPDATA%\B3DPrintStudio\8213e05 zachováva cestu verzie 1.3. Ďalšie súbory vrátane Test.cmd sú voliteľné. Test.cmd otvorí 16 kontrol výpočtu, všetky majú ukázať PASS. Ak máš zakázané lokálne stránky, použi lokálny HTTP server.

## iPhone / iPad
Na PC s Pythonom 3 v dôveryhodnej súkromnej Wi-Fi spusti iPhone.cmd. V Safari na tej istej sieti otvor vypísanú adresu počítača (pri viacerých adresách vyber IPv4 Wi-Fi z ipconfig). Firewall povoľ len pre súkromnú sieť. Server sprístupní súbory aplikácie cez HTTP na porte 8123 na všetkých rozhraniach. Ukonči Ctrl+C. Alternatívou je statický HTTPS hosting index.html, style.css, calc.js a ui.js a voľba Pridať na plochu v Safari.

## Výpočet
- Na kus zadaj gramy vrátane podpôr a čas v desatinných hodinách. Pri spoločnej podložke rozdeľ celkový čas a hmotnosť medzi kusy.
- Materiál vrátane odpadu, elektrina, stroj a obsluha tvoria základ rezervy tlače. Dokončovanie navyšuje len cenu minút dokončovania. Doplnky a obal sa účtujú na kus.
- Príprava a doprava sa účtujú raz. Cena bez DPH = náklady zaokrúhlené na centy / (1 − marža / 100). Marža sa vzťahuje aj na dopravu. DPH sa počíta zo zaokrúhlenej ceny bez dane. Zobrazené čiastky sa môžu pre zaokrúhlenie líšiť o centy.
- Posledná platná kalkulácia sa ukladá lokálne podľa adresy a prehliadača. Žiadna synchronizácia. Pri file:// závisí dostupnosť úložiska od prehliadača. Cez Ponuka / PDF vytlačíš zákaznícku ponuku bez interných nákladov a zisku.

## English
Save Start.cmd alone. It checks main on launch and caches the calculator for offline use. Test.cmd runs 16 browser checks. For Safari use iPhone.cmd with Python 3 on a trusted private network and open the printed Wi-Fi address. Stop with Ctrl+C. Example rates only. Enter per-unit weights and decimal hours. Order setup and delivery apply once. Net price equals cost divided by one minus the margin fraction. Save creates a local order snapshot. The customer printout excludes internal costs and profit.

## Filamenty • v1.2
Klepni na názov filamentu pri modeli. Filtruj typ alebo hľadaj značku, farbu a priemer. Zobrazí sa prvých 60 zhôd, zoznam zúžiš ďalším slovom. Môžeš pridať vlastný názov a cenu. Filter „Môj cenník“ obsahuje uložené ceny na tomto zariadení. Cena sa zapamätá pri úprave €/kg aj pri prepočte ceny cievky podľa čistej hmotnosti bez obalu. Ostatné modely si ponechajú pôvodnú cenu, kým filament znova nevyberieš.

[SpoolmanDB](https://donkie.github.io/SpoolmanDB/filaments.json) • 10 058 variantov, 87 výrobcov, 89 označení materiálov. Offline snapshot, MIT license included in catalog.js. Approximate EUR/kg defaults (≈) are B3D examples, not retailer quotes. Check purchase prices before quoting. For static hosting include catalog.js and filament.js.

### Vlastný filament / Custom filament
**＋ Pridať vlastný filament** → názov, cena celého balenia v eurách a čistá hmotnosť v gramoch. Napríklad 18 € za 750 g znamená 24 €/kg. Spotreba na kus je samostatný údaj. Rôzne gramáže pod rovnakým názvom nájdeš v „Môj cenník“ oddelene. Pri rovnakom názve a gramáži sa aktualizuje cena.

**＋ Add custom filament** → enter the name, total package price and net grams excluding the spool. Different package sizes are separate entries in My price list. Reusing the same name and weight updates the price.

## Marža a rezerva / Margin and reserve
Nad prvým modelom uprav cieľovú maržu (0 až 99,99 %) a voliteľnú rezervu zákazky (predvolene 0 %). Rezerva sa počíta raz z celkových nákladov vrátane dopravy a rezervy na náročnosť tlače. Pri nákladoch 100 €, rezerve 10 % a marži 20 % je cena bez DPH 137,50 € a plánovaný zisk 27,50 €.

The optional order reserve applies once to all costs including shipping and print risk. Target margin is profit as a percentage of the selling price before VAT.

## B3D Print Studio 2.0

- **Kalkulácia** – čas zadaj v hodinách a minútach. Spotreba a preplach sú na kus, pre každú farbu samostatne. Percento odpadu platí aj na preplach. Ak ho už slicer zahrnul do spotreby, zadaj preplach 0 g.
- **Materiály** – hviezdička označí obľúbený materiál. Pri výbere v modeli nájdeš filter Obľúbené. Odhady sú orientačné.
- **Tlačiarne** – hodinová sadzba profilu je obstarávacia cena delená životnosťou v hodinách plus údržba. Elektrina sa počíta samostatne. Pre aktuálny model vyber nový profil v poli Tlačiareň.
- **Zákazky** – Uložiť vytvorí kópiu vrátane sadzieb. Pri otvorení staršej zákazky sa do pracovnej kalkulácie načítajú aj jej sadzby. Zľava sa uplatní pri dosiahnutí celkového počtu kusov na celú cenu bez DPH po marži. Zisk v rozpise už zľavu zohľadňuje.
- **Nastavenia** – prenos medzi zariadeniami cez súbor JSON. Pred obnovou exportuj pôvodné údaje. Obnova ich nahradí. Súbor obsahuje citlivé ceny. Pred odinštalovaním aplikácie si vytvor zálohu.
- **Ponuka / PDF** – vo Windows vyber uloženie do PDF, na iPhone otvor náhľad tlače a použi zdieľanie. Ponuka uvádza modely, počty kusov, cenu zákazky a DPH.

Version 2.0 adds local order snapshots, printer depreciation, per-color purge, volume discounts, customer quotes and manual JSON transfer. Restore replaces local data. Back up before reinstalling.
