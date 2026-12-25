# Omslaget och Skippys kroppsspråk

![Startmenyn i 1152 × 720](cover.jpg)

## Stugan och Skippy

[Stugan](../src/wwwroot/cottage.js) bygger fönster, landskap, väggar, prydnader och fåtölj som geometri. [Skippy](../src/wwwroot/host.js) har ett eget lager med 21 leder. Rörelserna styrs i figurens lokala koordinater. Öronen följer huvudets rörelse med fördröjning. När hon vinkar och kramar hjärtat skickar figuren belastning och lutning till dynan varje bildruta. Dynan behöver alltså ingen egen kopia av koreografin.

En renderad stillbild av stugan används under laddning, vid minskad rörelse och som reserv om 3D saknas. Kör tools/build-three.sh om Three.js-exporterna behöver ändras.

## Två renderare, en uppsättning knappar

[cover.js](../src/wwwroot/cover.js) laddar Three.js när omslaget visas. [Fjärilen och blommorna](../src/wwwroot/title3d.js) modelleras i perspektiv med vikta vingar och en återanvänd tygstruktur. [Spelknappen](../src/wwwroot/playToken.js) ritas i samma WebGL-kontext med en ortografisk kamera. HTML-knappen bestämmer placering, storlek, fokus och inmatning. Det gör att pekytan är stabil när knappen rör sig.

Omslaget ritas högst ungefär 30 gånger per sekund på vanliga 60 Hz-skärmar. Det slutar ritas direkt vid menybyte. Efter 1,5 sekund frigörs material, geometri och renderare. En kort tur till kartan kan då återanvända scenen. Vid minskad rörelse eller om modulen inte kan laddas används vanliga knappar. Spelet använder fortfarande PixiJS.

Three.js 0.160.1 är paketerat lokalt för offlinebruk. Kör `bash tools/build-three.sh` bara när importer eller versioner ändras. Bygget väljer de exporter som används via T och THREE. Kontrollera diffen och kör omslagstestet efter ombyggnad. Ingen extern CDN behövs.

## Rörelse

![Tjugo poser från testet med sjömansmössa](whimsy.jpg)

Avstampet samlar kroppen och hoppet går från långsträckt till rundare nära högsta punkten. En landning ger efter i proportion till nedåthastigheten. Öron och mössa följer med en kort fördröjning när Skippy hittar något. Efter segern kommer en liten bugning, ett skutt och en kram. Bildtestet triggar firandet separat för att kunna granska kontakten mellan tassen och vännen.

## Prov i Chromium

Kör från repots rot med den publicerade appen på localhost:8123 eller ange SKIPPY_URL. CHROMIUM kan peka på en lokal körbar fil.

- `python tests/cover.py` provar offline, tre bildformat, återgång från karta, avlastning av 3D-lagret, första hjärtat, minskad rörelse och utebliven Three.js-modul.
- Kör [genomspelningarna](WORLDS.md) med alla tre styrsätten. De stegar spelvärlden och verifierar resultatet utan att mäta grafikkortets bildtid.
- Jämförde 20 mätpunkter i ursprungsversionen och två visuella iterationer. Position, vertikal hastighet och landningstid var lika vid den uppmätta precisionen. Fysik och inmatningsregler är oförändrade.

Prova kallstart och återgång till huvudmenyn på Galaxy Tab innan prestandan bedöms på fysisk enhet.
