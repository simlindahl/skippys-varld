# Ljud i Skippys värld

Världarnas fem teman, de fem bossarnas musik och Kattens dockskåp använder samma musikspelare. I vila sänks nivå och diskant gradvis. Löpning och hopp öppnar filtret. Bossmusiken behåller sin intensitet. De befintliga inspelningarna har ingen separat instrumentindelning, så växlingen sker i mixen.

Stegen följer löpcykeln. En kort tassinspelning spelar med olika tonhöjd och styrka på gräs och stock. Bäcken tonar in efter avstånd och använder en åtta sekunder lång slinga. Hjärtan bildar en stigande fras som börjar om efter en paus. Vid seger dämpas musiken för en kort fanfar. Ljudet försvinner även vid långtryck på paus och när handkontrollen tappar kontakten.

## Kör om testet

Starta spelet enligt repots README. Installera Playwright för Python och Chromium. Kör från roten med `SKIPPY_URL=http://localhost:8123/ python tests/audio.py`. Ange rätt adress för din server. `CHROMIUM` kan ange en befintlig körbar fil. Testet använder en ny profil och kopplar in tillfälliga kontroller i sidan för att välja bana. Det kontrollerar att samtliga elva teman spelas, pausas och återupptas, att alla fem effektfiler avkodas samt att ljudvalet överlever omladdning.

## Test av etapp 7

Chromium med Blazor WebAssembly och PixiJS, simulerade tangenttryck i 1152 × 720 och 1280 × 576. Båda körningarna klarade Fnisskogens fyra banor och öppnade Godislandet. Fyra segrar gav fyra fanfarer och högst ett musiktema samtidigt. Ett separat test med simulerad handkontroll kontrollerade kort och långt menytryck, frånkoppling och återanslutning.

Separat mätning av faktisk ljudutgång i stereo vid 44,1 kHz. Värdena avser utvalda avsnitt med olika musikförlopp. De är inte mått på högtalarvolym. Första 180 ms i varje avsnitt uteslöts ur RMS-mätningen.

| Avsnitt | Före, RMS dBFS | Efter, RMS dBFS |
|---|---:|---:|
| Vila i gläntan | −31,7 | −35,3 |
| Löpning | −31,0 | −30,7 |
| Vid bäcken | −29,2 | −32,6 |
| Paus | Tyst | Tyst |

Efter första lyssningen sänktes vattnet, hjärtats skarpa ljud ersattes av en mjukare ton och bossmusiken fick återvända tidigare under Kramkalaset. Högsta topp i sluttesterna med svamp, anka och boss var −12,84 dBFS. Ingen klippning. Ankan kvackade en gång vid färdens start. Musikens tidsposition ändrades inte under pausen.

Återstår på fysisk surfplatta i etapp 8: lyssna på låg volym, kontrollera ljud efter appbyte och prova med den riktiga handkontrollen.
