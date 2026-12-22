# FenyőŐr – Christmas Tree Verticality

Mobilra optimalizált, karácsonyi megjelenésű webalkalmazás a karácsonyfa függőlegességének ellenőrzésére.

## Első MVP

- Élő kamerakép, első/hátsó kamera váltása.
- Képernyőre rajzolt függőleges és vízszintes segédskála.
- Két érintési ponttal megadható a fatörzs alsó és felső pontja.
- Telefon dőlésérzékelőjének engedélyezése és megjelenítése.
- A törzs képi irányának és a telefon roll értékének összevetése.
- Dőlési szög, irány és mérési eredmény megosztása.
- Reszponzív, kamera-központú mobil UI.

## Indítás

A webalkalmazást HTTPS-en vagy localhoston kell futtatni. Nyisd meg az index.html fájlt egy modern mobilböngészőben, engedélyezd a kamerát, majd külön engedélyezd a mozgásérzékelőt.

GitHub Pages esetén a repository Settings → Pages menüjében a main branch gyökérkönyvtára választható ki forrásként.

## Mérési folyamat

1. A kamera a fa törzsét mutatja.
2. A felhasználó megjelöli a törzs alsó és felső pontját.
3. A két pontból kiszámítjuk a törzs képsíkbeli szögét.
4. A készülék DeviceOrientation gamma/beta értékével közelítjük a telefon képernyőjének gravitációhoz viszonyított elfordulását.
5. A korrigált képsíkbeli szög jelenik meg fokban.

## Fontos műszaki korlátok

Ez az első működőképes kezelőfelületi és mérési prototípus, nem teljes 3D dőlésmérő. A DeviceOrientation gamma/beta értékei böngésző- és eszközfüggők; a jelenlegi implementáció a képernyő tájolása alapján közelíti a roll komponenst. A képsíkra merőleges (előre/hátra) dőlés külön, 90 fokkal elfordított mérési menetet igényel. A második tengely automatikus értéke egyelőre nincs bekötve.

A pontosabb mérés következő fejlesztési lépései:
- DeviceMotion gravitációs vektor és képernyőorientáció egységes koordinátarendszerbe transzformálása.
- Szenzor-kalibráció és stabilizálás.
- A kamera intrinzikus paramétereinek és perspektívájának kezelése.
- Két merőleges mérési sík eredményének 3D összesítése.
- Opcionális automatikus törzsfelismerés számítógépes látással.

## Biztonság és adatkezelés

A kamera stream kizárólag a böngészőben jelenik meg; a prototípus nem tölti fel és nem tárolja a videót. Az alkalmazás csak felhasználói indítás után kér kamera- és mozgásérzékelő-hozzáférést.
