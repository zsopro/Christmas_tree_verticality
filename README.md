# FenyőŐr

Kamera-központú, mobilra és asztali böngészőre optimalizált karácsonyfa-dőlésmérő és játékos díszítésértékelő.

## Fő funkciók
- Élő kamera és hárompontos törzskijelölés (alj, közép, tető).
- Két tengelyes DeviceOrientation-alapú dőlésadat, automatikus nullpontra támaszkodó kézi kalibrálás nélkül.
- Adaptív aluláteresztő szűrés, amely nyugalomban erősebben csillapítja a remegést, szándékos mozgatásnál gyorsabban követ.
- Köríves, −15°…+15° skála és külön előre/hátra, balra/jobbra adatok.
- Helyi képelemzésen alapuló 1–10 szépségpontszám, rövid indoklással.
- Egyetlen eredményrögzítő gomb: megosztható PNG-kép készül a fa fotójával, dőlésével, irányával, szépségpontszámával és indoklásával.

## Használat
1. HTTPS-en nyisd meg az oldalt.
2. Indítsd el a kamerát; a mozgásérzékelő engedélyét a böngésző kérheti.
3. Érintsd meg a törzs alját, közepét és tetejét a kameraképen.
4. Az élő dőlésadatot a kamera alatti körskálán és tengelyértékeken olvasd le.
5. Nyomd meg az „Értékelés és kép rögzítése” gombot a szépségméréshez és a megosztható eredményképhez.

## Szenzormérés korlátai
A kézi kalibrálás megszűnt. A rendszer a DeviceOrientation beta/gamma értékeiből becsüli a gravitációs irányt a telefon képernyő-koordinátarendszerében. Az adaptív aluláteresztő szűrés a rövid szenzorzajt csillapítja. A böngésző API és a gyártói szenzor-fúzió eszközönként eltérhet; a „minden telefonon azonos pontosság” nem garantálható pusztán az azonos szenzortípus miatt. A mérés tájékoztató jellegű, nem hitelesített műszer.

## Szépségpontszám
A kamera aktuális képkockáját a böngésző helyben elemzi színtelítettség, fényesség, színváltozatosság és térbeli eloszlás szerint. Ez játékos képi becslés, nem objektív esztétikai ítélet és nem automatikus dísztárgy-felismerés.

## Adatvédelem
A kamera képe és az elemzés alapértelmezetten a böngészőben marad. A PNG csak a felhasználó által indított megosztáskor vagy letöltéskor kerül átadásra.

## Tesztstátusz
- [x] Kalibrálógomb eltávolítása a felületről és a mérési folyamatból.
- [x] Kamera-központú, görgetésmentes elrendezés kialakítása.
- [x] Körskála és két tengely kijelzése.
- [x] Eredménykép-generálás és natív megosztás/letöltési tartalék.
- [ ] Valós Android/iOS eszközön szenzor- és kameraellenőrzés.
- [ ] Különböző képarányú telefonokon görgetésmentes vizuális ellenőrzés.
