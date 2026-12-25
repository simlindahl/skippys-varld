# Fnisskogen · etapp 8

Testad spelversion [f091f6d](https://github.com/simlindahl/skippys-varld/commit/f091f6d5694845556c466fc3dc6037688556e245). Lokalt publicerade Blazor WASM-filer i Chromium 158.0.8127.0 på Linux. [Barnets speltest](PLAYTEST.md) och verifiering på Galaxy Tab återstår.

## Styrning och spel

- Alla fyra banor klarades med vardera tangentbord, simulerad touch och simulerad Xbox, totalt 12 av 12. Herr Hicka fick tre träffar och nästa värld låstes upp i alla tre fallen. Testet körde spelets logik med styrda tidssteg utan bildrendering i 1280 × 800. Det visar att banorna går att klara, men säger inget om hur lätt ett barn hittar lösningen.
- Separat multitouchprov i Chromium gav samtidig rörelse och hopp. Avbruten touch stoppade rörelsen. Paus, hem, karta och återgång fungerade. Vuxenmenyn öppnades med långtryck på skärmen och med Menu efter drygt tre sekunder.
- Både en försvunnen kontroll vid avläsning och händelsen gamepaddisconnected pausade mitt i hoppet utan positionsändring. Ett redan nedtryckt A återupptog inte spelet. Efter neutralläge gick det att fortsätta med A eller touch.
- Rörelseprovet i [Motion](Motion.csproj) och rutterna från [forest.mjs](forest.mjs) gick igenom. Tre stjärnor gick att nå på varje vanlig bana. Ett för tidigt knapptryck accepterades 250 ms före markkontakt och ett sent cirka 192 ms efter kanten.

## Prestanda

SwiftShader körde WebGL på CPU i 1152 × 720 med andra tester igång. På första banan sprang Skippy fram och tillbaka mellan x 224 och 1535 med 17 landningar och partiklar i 55 bilder. Under 60,71 s registrerades 305 bilder. Tidsstämplar direkt efter renderanropen gav **5,01 FPS och p95 470,3 ms**. Båda målen missades här. Mät om på fysisk GPU innan vi ändrar grafiken.

Efter tvingad skräpinsamling låg JS-heapen på 9,18 MB före banbyten, 9,28 MB efter tio och 9,30 MB efter tjugo. Samma startbana vid varje avläsning. Ökningen avtog. Det utesluter inte läckor i WASM eller grafikminnet.

Fem omladdningar med aktiv service worker till titelmenyn tog 13,37 / 5,04 / 5,83 / 6,66 / 4,82 s. Median 5,83 s. Ett omprov i 576 × 360 gav median 4,08 s. Alla 111 cacheposter fanns vid omprovet. Belastningen varierade. Det här mäter inte start från appikonen.

## Bild och offline

[Bildtestet](README.md) gav tolv bilder i 1152 × 720 och 1280 × 576. Jämfört med tidigare startbilder har scenen fått mer sömmar och växtlighet. I båda formaten syns öron och hjärtan tydligt under hoppet. Stockarna möter marken och touchknapparna ligger fria vid start, löpning, hopp, landning, stopp och vändning.

[Ljudtestet](audio.py) och [första hjärtat](smoke.py) online och offline gick igenom lokalt. Med förifylld upplåsning, avstängd server och webbläsaren offline gick det att ladda om och starta alla 21 val. Uppspelningstiden ökade för alla elva musikspår. Första hjärtat gick att ta i var och en av de fem världarna och dockskåpet. Stående fönster spärrade spelvyn och liggande öppnade den igen.

Vid simulerad återanslutning byttes cache från tBX42Nxw till zt0+IY41. Alla 107 äldre manifestresurser verifierades mot SHA-256. Den tidigare service workern återskapades med äldre versionskommentar. Testserverns filtid behövde korrigeras så den äldre versionen verkligen var äldre. Även vid omprov med aktiv spelloop låg dokumentet kvar i spelvyn, laddades om vid huvudmenyn och behöll exakt samma sparprofil med bland annat sju hjärtan och två stjärnor.

## På Galaxy Tab · gör separat från leken

Anteckna modell, Chrome-version och spelversion. Använd Morgongläntan för jämförelsen.

- [ ] Starta från ikonen fem gånger med varm cache. Ta tid till spelbar meny, mål högst två sekunder. Kontrollera liggande helskärm även efter rotation och återgång från bakgrunden.
- [ ] Spring, hoppa och samla hjärtan en minut. Kontrollera direkt respons och att långtryck inte öppnar Android-menyer. För mätning kan du köra [frames.js](frames.js) i fjärranslutna DevTools. Sikta på 60 FPS och p95 högst 16,7 ms. Skriptet mäter intervall mellan webbläsarens bildanrop, inte GPU-tid eller fördröjning från finger till skärm.
- [ ] Jämför minnet i samma vy före och efter tio banbyten. Upprepa om det fortsätter stiga.
- [ ] Prova Xbox via Bluetooth. Stäng av kontrollen i ett hopp, kontrollera paus och fortsätt med touch. Upprepa med återanslutning. Prova Menu i tre sekunder.
- [ ] Öppna spelet i flygplansläge efter färdig cache. Kontrollera ljud, framsteg och återgång till nätet. Rensa inte appens data.
