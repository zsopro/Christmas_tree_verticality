# FenyőŐr – Christmas Tree Verticality

Mobilra optimalizált, karácsonyi megjelenésű webalkalmazás a karácsonyfa függőlegességének ellenőrzésére.

## Első MVP

- Élő kamerakép, első/hátsó kamera váltása.
- Képernyőre rajzolt függőleges és vízszintes segédskála.
- Három érintési ponttal megadható a fatörzs alja, közepe és teteje; a pontokat összekötő vonal szemlélteti a törzs tengelyét.
- A középső pont alapján a törzs vonalának esetleges görbülete is ellenőrizhető.
- Telefon dőlésérzékelőjének engedélyezése és megjelenítése.
- A hárompontos törzstengely képi irányának és a telefon roll értékének összevetése.
- Játékos, 1–10-es díszítés-pontszám helyi képelemzéssel (színváltozatosság, fényesség, eloszlás).
- Dőlési szög, irány és mérési eredmény megosztása.
- Reszponzív, kamera-központú mobil UI.

## Indítás

A webalkalmazást HTTPS-en vagy localhoston kell futtatni. Nyisd meg az index.html fájlt egy modern mobilböngészőben, engedélyezd a kamerát, majd külön engedélyezd a mozgásérzékelőt.

GitHub Pages esetén a repository Settings → Pages menüjében a main branch gyökérkönyvtára választható ki forrásként.

## Mérési folyamat

1. A kamera a fa törzsét mutatja.
2. A felhasználó sorrendben megjelöli a törzs alját, közepét és tetejét.
3. A három pontból kirajzoljuk a törzs tengelyét; az alsó és felső pont adja a dőlési szöget, a középső pont pedig jelzi a tengely görbületét.
4. A készülék DeviceOrientation gamma/beta értékével közelítjük a telefon képernyőjének gravitációhoz viszonyított elfordulását.
5. A korrigált képsíkbeli szög jelenik meg fokban.

## Fontos műszaki korlátok

Ez az első működőképes kezelőfelületi és mérési prototípus, nem teljes 3D dőlésmérő. A DeviceOrientation gamma/beta értékei böngésző- és eszközfüggők; a jelenlegi implementáció a képernyő tájolása alapján közelíti a roll komponenst. A DeviceOrientation beta/gamma értékeiből a kód gravitációs irányvektort becsül, majd a képernyő elfordulásával a képernyő koordinátarendszerébe transzformálja. Mindkét tengely kijelzése élő szenzoradatból történik. Ez eszközfüggő becslés, fizikai kalibráció nélkül nem hitelesített mérőeszköz.

A pontosabb mérés következő fejlesztési lépései:
- DeviceMotion gravitációs vektor és képernyőorientáció egységes koordinátarendszerbe transzformálása.
- Szenzor-kalibráció és stabilizálás.
- A kamera intrinzikus paramétereinek és perspektívájának kezelése.
- Két merőleges mérési sík eredményének 3D összesítése.
- Opcionális automatikus törzsfelismerés számítógépes látással.

## Díszítés szépségmérő

A szépségmérő a kamera aktuális képkockáját kizárólag helyben, a böngészőben elemzi. Egyszerű képi jellemzőket vizsgál: színtelítettség és színváltozatosság, világos képpontok aránya, valamint a színes részletek térbeli eloszlása. Ezekből 1–10 közötti játékos pontszámot képez. Ez nem mesterséges intelligenciával végzett tárgyfelismerés, nem ismeri fel biztosan a díszeket, és nem objektív esztétikai minősítés.

## Biztonság és adatkezelés

A kamera stream kizárólag a böngészőben jelenik meg; a prototípus nem tölti fel és nem tárolja a videót. Az alkalmazás csak felhasználói indítás után kér kamera- és mozgásérzékelő-hozzáférést.


## FenyőŐr arculat és reszponzív felület

A felület a `assets/fenyoor-emblem.svg` emblémát és az `assets/fenyoor-banner.svg` széles fejlécillusztrációt használja. Ezek a referencia arculat alapján készített, önálló vektoros grafikák.

- **Minden kijelzőn:** egyoszlopos, kamera-központú munkaterület; a kamerakép teljes rendelkezésre álló szélességet kap, a mérési eredmény alatta jelenik meg.
- **Asztali nézet:** magas, nagy kamerafelület; a mérési panel széles, jól olvasható két tengelyes eredményt mutat.
- **Mobil:** a kamerakép a képernyő legnagyobb eleme, a kezelőgombok alatta következnek.
- **Kis mobil:** az eredménykártyák és a kezelőgombok keskeny kijelzőre törnek.

A kamera és a mérés JavaScript-funkciói változatlanok maradtak. A reszponzív módosítások a HTML-szerkezetre és a CSS-elrendezésre korlátozódnak.

## Ellenőrzési státusz

- [x] A fejléc- és embléma-SVG fájlok bekerültek a repositoryba.
- [x] A HTML az új emblémára és fejlécgrafikára hivatkozik.
- [x] Az asztali és mobil CSS-töréspontok bekerültek.
- [x] A meglévő kamera- és mérési vezérlők azonosítói megmaradtak.
- [ ] Valós mobiltelefonos kamerateszt.
- [ ] Asztali böngészős vizuális ellenőrzés.
- [x] JavaScript szintaktikai ellenőrzés.
- [ ] Szenzorengedélyezés és mérési folyamat regressziós tesztje.
- [ ] Hárompontos tengelykijelölés ellenőrzése különböző faméretekkel.
- [ ] Díszítés-pontszám összevetése többféle fényviszonyban.
- [ ] Valós telefonos két tengelyes szenzorpróba: függőleges és vízszintes mozgatás.

A forráskód GitHubon ellenőrizhető; a valós eszközös és böngészős megjelenítési tesztet még nem tekintem lefutottnak.


## Szenzorstabilizálás és kalibrálás

A DeviceOrientation eseményekből számított dőlési szögek időállandós exponenciális simítást kapnak (0,48 s), a 0,25° alatti maradék kilengések nullázódnak. A kalibrálás az utolsó 0,9 másodperc legalább öt mintájából körkörös átlaggal rögzíti a telefon pillanatnyi helyzetét nullpontként; 1,2° feletti mintaszórásnál a kalibrálást elutasítja. A szenzorértékek a kalibrált nullponthoz képest jelennek meg. A fizikai készülékeken végzett ellenőrzés továbbra is szükséges, mert a böngészők és készülékek szenzorkimenete eltérhet.
