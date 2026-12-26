# Tre rundor genom sex världar

Målet är minst 20 % mer sträcka i första rundan och fler olika hoppföljder.
Behåll 24 ban-ID:n, manuella hopp, högst 31 hjärtan per bana och tre kattungar
i varje vanlig dockskåpsbana. Första rundan ska inte få fler stopp än tidigare.
Efter spelarens första seger prioriteras tajming och kombinationer.
Den gamla sparfilen visar vilka banor som är avklarade men saknar varvräknare.
Alla 24 avklarade ger runda två. Därefter krävs en seger på varje bana igen för
runda tre, som behålls framöver. Banorna kan tas i valfri ordning.

Kör från repots rot med Node i modulläge och .NET.

~~~sh
node --experimental-default-type=module tests/routes.mjs routes.json
dotnet run --project tests -- --routes routes.json
SKIPPY_HOLDOUT=1 dotnet run --project tests -- --routes routes.json
# Mot en lokalt publicerad version på port 8123
python tests/journey.py touch --replay
~~~

## Resultat i Level.cs

|Runda|Variant|Sträcka i spelpixlar|Mönster|Hopp|Stopp|Misslyckade|
|---|---|---:|---:|---:|---:|---:|
|1|Original|149144|174|270|5|0|
|1|Jämn|199697|207|392|5|0|
|1|Vald|199697|232|385|5|0|
|2|Original|175088|206|335|9|0|
|2|Jämn|247411|242|518|9|0|
|2|Vald|247411|306|534|60|0|
|3|Original|175088|206|335|9|0|
|3|Jämn|261715|243|559|9|0|
|3|Vald|261715|342|617|135|0|

Jämn har samma antal tillagda hinder och samma slutpunkt som vald men jämna
avstånd och höjd 100. Sträckan är summan från start till flagga inklusive
bossarenor. Mönster är antalet olika par av på varandra följande steg per
bana, summerat över 24 banor. Ett steg kodas med avstånd (<200, <400, övriga)
och höjd (<100, <135, övriga eller rörligt). Samma mönster i två banor räknas
två gånger. Det mäter geometrisk variation, inte hur roligt Junie har.

Simuleringen håller höger och trycker kort vid avstånd 125, 148 eller 185.
Hopp räknas vid 148. Stopp summeras över alla tre körningar när framstegen
under 30 bildrutor är mindre än 0,1 pixel per ruta. Gräns 80 s vid 30 Hz
till flagga eller arena. Första utkastet gav 15 stopp i första rundan.
Enklare rörelsemönster sänkte det till 5. Extra kontroll vid avstånd 161
gav 0, 16 och 41 stopp och samtliga banor gick att nå.

Speltestet med syntetisk touch körde 72 banbesök inklusive bossar i WASM.
Bildkontrollen använde flyttad kamera i Fnisskogen och Månskensslottet.
Kontrollera på surfplattan om Junie förstår när stjärnorna på porten tänds,
om hon väntar på hissen och om hon själv vill försöka igen efter ett missat hopp.
