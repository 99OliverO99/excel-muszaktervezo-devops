# Excel műszakfeldolgozó automatizálás – DevOps projekt

## 1. A projekt célja

A projekt célja egy Excel-alapú műszakfeldolgozó alkalmazás fejlesztése és DevOps-folyamatba történő integrálása.

Az alkalmazás a megadott munkalapon szereplő műszakadatokat feldolgozza, kiszámítja a nappali és éjszakai munkaórákat, meghatározza a fizetendő béreket, majd az eredményeket külön napló- és összesítő munkalapon jeleníti meg.

A projekt célja emellett a forráskód verziókezelése, automatikus ellenőrzése, tesztelése és buildelése GitHub Actions segítségével.

## 2. Alkalmazott technológiák

- Microsoft Excel Online
- Microsoft Office Scripts
- TypeScript
- JavaScript
- Node.js
- GitHub
- GitHub Actions
- npm

## 3. Az alkalmazás működése

Az Office Script a következő feladatokat végzi el:

- A forrásmunkalap adatainak beolvasása.
- A dolgozók nevének normalizálása.
- A diák és normál dolgozók megkülönböztetése.
- A műszakok időtartamának feldolgozása.
- Az éjszakába átnyúló műszakok kezelése.
- A nappali és éjszakai munkaórák kiszámítása.
- A megfelelő órabérek alkalmazása.
- A fizetendő összegek meghatározása.
- A duplikált adatok kiszűrése.
- A napló és az összesítés létrehozása.
- Az eredmények formázása Excelben.

## 4. Projektstruktúra

```text
excel-muszaktervezo-devops/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── src/
│   ├── office-script.ts
│   ├── excel-script-types.d.ts
│   └── shift-calculations.ts
│
├── tests/
│   └── shift-calculations.test.js
│
├── package.json
├── tsconfig.json
└── README.md
```

## 5. Automatizált CI-folyamat

A GitHub Actions munkafolyamat a `main` ágra történő push vagy pull request esetén automatikusan elindul.

A folyamat lépései:

1. A repository letöltése.
2. Node.js környezet beállítása.
3. Függőségek telepítése.
4. TypeScript típusellenőrzés.
5. Automatizált tesztek futtatása.
6. Build artifact létrehozása és feltöltése.

A folyamat célja, hogy a hibás módosítások még a további felhasználás előtt felismerhetők legyenek.

## 6. Tesztelés

A projekt automatizált teszteket tartalmaz a műszakfeldolgozási és számítási logikához.

A tesztek ellenőrzik többek között:

- A műszakok feldolgozását.
- Az éjszakába átnyúló műszakokat.
- A hibás időformátumok kezelését.
- A nevek normalizálását.
- A diákok felismerését.
- A nappali és éjszakai órák számítását.
- A bérszámítás helyességét.

A legutóbbi sikeres GitHub Actions futás eredménye:

- 13 sikeres teszt
- 0 sikertelen teszt

A különálló számítási modul tesztjei nem helyettesítik a teljes Excel Office Script tényleges Excel-környezetben történő tesztelését.

## 7. Build és artifact

A TypeScript fordítása a következő paranccsal történik:

```bash
npm run build
```

A típusellenőrzés:

```bash
npm run check
```

A tesztek futtatása:

```bash
npm test
```

A sikeres GitHub Actions futás letölthető build artifactot hoz létre `excel-muszaktervezo-deployment` néven.

## 8. Telepítési és futtatási állapot

Az Office Script jelenleg Microsoft Excel Online környezetben futtatható.

A GitHub Actions automatikusan elvégzi a kód ellenőrzését, a buildet, a tesztelést és az artifact feltöltését.

A GitHub és a Microsoft Excel közötti automatikus telepítés, valamint az ütemezett Excel-futtatás még nem része a megvalósított folyamatnak.

A teljes telepítési folyamat további Microsoft-hitelesítési és integrációs beállításokat igényel.

## 9. Összegzés

A projekt egy Excel-alapú üzleti folyamat automatizálását valósítja meg, amelyhez verziókezelési és CI-folyamat kapcsolódik.

A GitHub Actions biztosítja a TypeScript-kód automatikus ellenőrzését, a tesztelést és a build artifact előállítását.

A projekt további fejlesztési lehetősége az Excel-környezettel történő automatikus telepítés és futtatás megvalósítása.
