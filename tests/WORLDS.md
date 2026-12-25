# Etapp 9 · Från skogen till dockskåpet

![Sex banstarter i spelet](worlds.jpg)

Från vänster till höger, rad för rad.

- **Fnisskogen** är referensen. Den behåller filt, broderade kullar och interaktiva blommor.
- **Godislandet** har våffelbotten, glasyr och gelébitar som gungar i en våg vid landning.
- **Bubbelbukten** har sidenvågor, pärlor, koraller och stigande bubblor.
- **Kuddhimlen** har stoppade kuddar, mjuka knappar, får och fjädrar.
- **Månskensslottet** har sammetsveck, silvertråd och stjärnfall.
- **Kattens dockskåp** har en stickad matta, tassavtryck och pendlande garnnystan.

[sweet.js](../src/wwwroot/sweet.js) och [dream.js](../src/wwwroot/dream.js) bygger upprepade detaljer i små texturer och återanvänder dem. Bäckens mask och banans fysik är gemensamma. Hopp, svampstuds och ankturer kräver fortfarande spelarens knapptryck.

## Värld 4 · Kattens dockskåp

![Tre banstarter och Fröken Trassel](dollhouse.jpg)

Välj bana och titta nere till höger. Bubbelbukten leder till Kuddkojan. Efter Fröken Trassel fortsätter äventyret i Kuddhimlen och sedan Månskensslottet. Rädda kattungarna i Kuddkojan, Garnhissen och Leksaksloftet. Hos Fröken Trassel ska Skippy hoppa på tre rörliga garnnystan.

Sparfilens catOpen anger den högsta öppna banan i dockskåpet (20–23). Värdet 19 betyder att dockskåpet ännu är stängt. Sparade ban-ID:n följer den ursprungliga ordningen. itinerary i scene.js styr resvägen. Hemmet behåller det bästa antalet räddade kattungar, även från den tidigare bonusbanan.

## Skippys hem

![Skippys hem med räddade vänner och nattning](room.jpg)

[Hemmet](../src/wwwroot/home.js) byggs av den befintliga sparfilen. Efter de tre första avklarade banorna finns blommor, boll och bänk. Fler klarade banor ger fler blommor. En vald vän ger ett glittrande spår och vald hatt visas hemma. Dockskåpets bästa kattungeräddning avgör hur många som flyttar in. Att mata, krama och natta är fri lek. Ingen räknare och inga dagliga krav.

## Reproducera

Starta den publicerade Blazor-appen lokalt enligt [bygginstruktionerna](../README.md). Kör från repots rot med Python, Playwright och Chromium. Standard är http://localhost:8123/ och kan ändras med SKIPPY_URL. CHROMIUM kan peka på en egen körbar fil.

```sh
python tests/journey.py keyboard --replay
python tests/journey.py touch --replay
python tests/journey.py pad --replay
python tests/dollhouse.py
python tests/home.py
python tests/audio.py
SHOTS=/tmp/skippy-worlds python tests/worlds.py
```

## Resultat med sex världar

144 av 144 genomspelningar klarade i Chromium. Varje styrsätt testades på 24 banor och 24 omspel, inklusive sammanlagt 36 bossmöten. Alla tolv musikspår klarade ljudtestet. Styrningen simulerades med stegvis uppdatering av spelvärlden. Bildproven kördes separat.

## Tidigare mätning med dockskåpet som bonusbana

- **123 av 123 banprov** i Chromium. Per styrsätt klarades dockskåpet, 20 kampanjbanor och 20 förlängda omspel. Samtliga 30 bossmöten slutade med tre träffar. Tre kattungar och kampanjens upplåsningar fanns kvar efter omladdning.
- Genomspelningarna använder WASM och syntetisk inmatning vid 30 styrda steg per sekund. Menyval görs via DOM. Presentationen till GPU är avstängd i detta test. Bildtestet kör separat med PixiJS och WebGL. Alla 21 starter granskades i 1152 × 720, inklusive återgång från dockskåpet till skogen.
- Bildproven ledde till korrigerad glasyrkant, mjukare tygstruktur, frilagda fötter på mattan och stängda ögon vid nattning. Hemmet testades med tom och fylld sparfil, touch och tangentbord. Hemmets panel fick plats även i 740 × 360.
- Alla elva musikspår gick igenom ljudtestet. En lokal uppdatering med ombyggda cachemanifest behöll sparfilen vid byte tillbaka till huvudmenyn. Med avstängd server och webbläsaren offline startade alla 21 banval. Ett tidigare parallellt prov kraschade i Chromium. Omprovet gick igenom.
- Inga slutsatser om prestanda på Galaxy Tab eller hur lätt barnet uppfattar knapparna. Följ upp i [etapp 8](VERIFICATION.md).
