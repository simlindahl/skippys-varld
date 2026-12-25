# Omslaget och Skippys kroppsspråk

![Startön](cover.jpg)

[Startön](../src/wwwroot/welcome.js) består av ett tyghav, fyra hörnöar, en äng, logotypen med Skippy, garn, båt och anka. Knapparna har egna träffytor med bilder från start-keys.webp. [Stilmallen](../src/wwwroot/welcome.css) placerar om lagren när skärmens proportioner ändras. Spelet visas i liggande läge.

[Skippys hem](../src/wwwroot/home.js) använder ett separat tygmotiv med lager för nattning och belöningar. [Ikonerna](../src/wwwroot/icons.js) delar tygmönster och sömmar. Kör `python tests/title.py` för att prova touch, tangentbord och simulerad handkontroll offline och `python tests/home.py` för att prova matning, kramar, nattning och sparade belöningar.

![Skippys hem och pausmenyn](felt.jpg)

Välj bana öppnar sex öar på en gemensam karta. En ö öppnar en egen karta med fyra stora knappar. Tillbaka går en nivå upp. Skippy står vid den senast valda banan.

![Världskarta](map.jpg)

[atlas.js](../src/wwwroot/atlas.js) placerar riktiga HTML-knappar och resultat ovanpå sju bilder utan inbakad text. [thread.js](../src/wwwroot/thread.js) syr ihop spelbara stopp i samma koordinatsystem (1600 × 900). När en ny bana öppnas sys vägen dit. Efter en boss visas istället vägen till nästa ö. Nästa startar den upplåsta banan direkt. Vid minskad rörelse visas garnet direkt.

![Bankartorna med exempel på sparade resultat](trails.jpg)

## Sparade resultat

- save.at anger nästa eller senast valda bana. save.done markerar en seger. De ursprungliga banornas ID:n ändras aldrig.
- save.furthest sparar den högsta passerade procenten. Sista procenten kräver en seger. På bossbanorna ger vägen till arenan två tredjedelar och träffarna resten.
- save.hearts och save.hits sparar personbästa i hjärtan respektive bossträffar. De uppdateras även på oavslutade försök. En ny spelomgång börjar vid banans start.
- Tidigare avklarade banor får en hel ring. Gamla sparfiler saknar uppgifter om avstånd i avbrutna försök.

## Rörelse

![Tjugo poser från testet med sjömansmössa](whimsy.jpg)

Avstampet samlar kroppen och hoppet går från långsträckt till rundare nära högsta punkten. En landning ger efter i proportion till nedåthastigheten. Öron och mössa följer med en kort fördröjning när Skippy hittar något. Efter segern kommer en liten bugning, ett skutt och en kram. Bildtestet triggar firandet separat för att kunna granska kontakten mellan tassen och vännen.

## Prov i Chromium

Kör från repots rot med den publicerade appen på localhost:8123 eller ange SKIPPY_URL. CHROMIUM kan peka på en lokal körbar fil.

Kör `python tests/cover.py` för offlineprov med tre bildformat, 24 träffytor och tangentbordsstart. Se även [genomspelningarna](WORLDS.md).
