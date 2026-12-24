# B3D Print Studio 2.1 • App Store Connect

## Test na iPhone

1. Vo verzii 2.0 exportuj JSON a skontroluj uložený súbor. Pred testom zachovaj pôvodnú inštaláciu.
2. Stiahni B3D-unsigned z úspešného zostavenia B3D iPhone. Rozbaľ ZIP. Pri podpise cez Sideloadly zachovaj rovnaký Apple účet a identifikátor ako pri 2.0. Zmena identifikátora vytvorí oddelené úložisko.
3. Over prvé spustenie, sprievodcu, prepínanie všetkých piatich záložiek, klávesnicu pri zadávaní cien, tmavý režim a štart v režime lietadlo.
4. Over 750 g za 18 € → 24 €/kg. Vytvor viacfarebný model, nastav čas 2 h 15 min, ulož zákazku, aplikáciu ukonči a otvor uloženú kópiu.
5. Cez Ponuka / PDF ulož PDF do Súborov. Skontroluj diakritiku, dlhé názvy a viac strán. PDF nesmie obsahovať interné sadzby ani zisk.
6. Vyskúšaj export a obnovu JSON s testovacími údajmi. Obnova prepíše miestne dáta.

## Odoslanie po teste

- Apple Developer Program, overená identita držiteľa, akceptované zmluvy a prípadné overenie obchodníka v EÚ. Over vlastníctvo názvu a práv na obsah vrátane katalógu SpoolmanDB. Licencia MIT je v catalog.js.
- Registruj explicitný identifikátor sk.b3d.printstudio, ak je voľný. Skontroluj zhodu s Xcode a App Store Connect. Vytvor novú aplikáciu pre iOS. Návrh SKU B3D-PRINT-IOS.
- Otvor B3D.xcodeproj v Xcode 26 alebo novšom. Vyber Team, automatické podpisovanie a fyzické zariadenie alebo Any iOS Device. Pri ďalšom odoslaní zvýš číslo buildu. Product → Archive → Validate App → Distribute App → App Store Connect. Testovacia nepodpísaná IPA je určená výhradne na lokálnu skúšku. Certifikáty a prístupové kľúče neukladaj do repozitára.
- Pridaj zostavenie do TestFlight. Over súhrn ochrany súkromia, použité API a exportné vyhlásenie. V aktuálnej verzii bez analytiky sa navrhuje Data Not Collected. Over právne a kontaktné údaje vrátane priameho kontaktu vydavateľa v podpore a politike. Verejné odkazy pred odoslaním skontroluj bez prihlásenia.
- Vyplň dostupnosť, cenu, vekový dotazník, autorské práva, kontakty pre kontrolóra a aktuálne snímky z podporovaného iPhonu pre oba jazyky. Over čitateľnosť snímok a absenciu súkromných údajov. Až po teste a schválení vlastníkom odošli na kontrolu.

## Návrh údajov / Listing draft

**B3D Print Studio** · Utilities / Productivity

**SK** · Kalkulácia cien 3D tlače

Vypočítaj cenu zákazky podľa spotreby materiálu, času tlače, elektriny a práce. Zohľadni viac farieb, preplach, dokončovanie, amortizáciu tlačiarne aj cieľovú maržu. Ukladaj si vlastné ceny balení, porovnávaj zákazky a zdieľaj ponuku v PDF bez interných nákladov. Kalkulačka funguje offline. Pred prvou ponukou uprav ukážkové sadzby podľa svojich nákladov.

Kľúčové slová – filament,model,kalkulačka,marža,cenová ponuka,náklady,tlačiareň,PLA,PETG

**EN** · 3D printing cost calculator

Estimate a print order from material, print time, electricity and labor. Account for multiple colors, purge, finishing, printer depreciation and target margin. Save pack prices, revisit orders and share PDF quotes without internal costs. Works offline. Adjust the sample rates before quoting.

Keywords – filament,quote,margin,printer,PLA,PETG,order,pricing,material,estimate

Privacy URL – https://github.com/B3dsk/my_Print3D_cAlcUlator/blob/main/store/Privacy.md

Support URL – https://github.com/B3dsk/my_Print3D_cAlcUlator/blob/main/store/Support.md

**Review notes**

No login, subscription, external hardware or network connection is required. The estimator and catalogue are bundled locally. On first launch choose Start estimate. Enter a model name and quantity. Tap Quote / PDF to open the system share sheet. Save a snapshot, open Orders, and tap Open copy. Printers supports depreciation and energy profiles. Settings contains privacy, onboarding and local JSON backup tools. All prices are editable examples.
