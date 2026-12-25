# Skippys värld · Utvecklingsplan

**Etapp 9 är genomförd.** Se [världarna och hemmet](tests/WORLDS.md). Etapp 8 är fortfarande öppen för [surfplattan](tests/VERIFICATION.md) och [det barnledda speltestet](tests/PLAYTEST.md).

Målet är ett välpolerat indiespel som ett litet barn kan styra själv. Spelet får vara generöst med tajmingen. Spelaren ska själv utlösa hopp, svampstuds och färder med ankan. Vi behåller Blazor WebAssembly och PixiJS.

## Så följer vi upp

Fnisskogen blir vår första genomarbetade helhet, från start till boss och belöning. Varje ruta nedan gäller en färdig och verifierad etapp. En tom ruta kan alltså innehålla fungerande delar.

Uppdatera planen i samma PR som arbetet. Länka PR och testresultat vid etappen, skriv vad som återstår och flytta nästa steg överst. Dela en stor etapp i mindre PR:er. Använd spelbilder utan personuppgifter i det publika repot.

## Etapper

- [x] **1. Välj bildspråk.** Visa samma hopp med samma kamera, hinder, hjärtan och kontroller i tre versioner. A är en handsydd sagovärld med filt och broderi. B är en miniatyrskog med djup och filmiskt ljus. C är en målad bilderbok med mjuka färgövergångar. Jämför läsbarhet och personlighet på surfplattan. Dokumentera vald bild, palett och material. Valt bildspråk är 75 % handsydd sagovärld och 25 % miniatyrskog. Himlen är ett enda stycke blått tyg utan sömmar. Se [målbild och spelbilder](tests/README.md#fnisskogen).
- [x] **2. Ge Fnisskogen djup.** Bygg vidare på [parallax, blommor, ljuspartiklar och stockskuggor](src/wwwroot/forest.js). Prova gräs, träd med sydda äpplen, bomullsmoln, mjuka ljusvariationer och skuggor. Jämför samma sekvens i 16∶10 och 20∶9. Skippys silhuett, samlarföremål, hinder och touchytor ska förbli tydliga.
- [x] **3. Ge Skippy personlighet.** Behåll andning, blinkningar, öron och svans. Kombinera grundrörelse, följdrörelser, ansiktsuttryck, blick och spontana beteenden. Prova nyfiken blick, hoppglädje, vinkning och sömn. Ett tryck ska avbryta vilan direkt och utföra den önskade rörelsen utan ryck. [PR 7](https://github.com/simlindahl/skippys-varld/pull/7) · [Spelbilder och testresultat](tests/README.md#skippys-personlighet).
- [x] **4. Finjustera styrningen.** Mät innan vi ändrar [fysiken](src/Level.cs). Testa strax innanför och utanför befintlig kantmarginal och hoppbuffert, korta och långa hopp, glid, stopp och vändning. Prova hörnkorrigering, lättare känsla vid hoppets högsta punkt, landningsrespons och kamerans framförhållning. Behåll de ändringar som gör det lättare att förstå och styra Skippy. [PR 8](https://github.com/simlindahl/skippys-varld/pull/8) · [Mätningar och spelbilder](tests/MOTION.md).
- [x] **5. Låt miljön svara.** Gräs böjs, blommor gungar vid landning och fjärilar kan flyga upp. Förfina svampens kompression, sporer, vattenringar och ankans kvack. Testa gång, hållen knapp och nytt hopptryck vid båda objekten. Bara det nya trycket får starta interaktionen. [PR 9](https://github.com/simlindahl/skippys-varld/pull/9) · [Spelbilder och tester](tests/ENVIRONMENT.md).
- [x] **6. Forma ett helt äventyr.** Prova följden Morgongläntan → Svampängen → Plaskebäcken → Fjärilsdalen → Trädtopparna → Herr Hicka → Kramkalaset. Namnen är arbetsnamn för avsnitt. Introducera, öva och kombinera mekaniker. Spela hela huvudvägen utan läskrav. Svårare sidovägar ska vara frivilliga. Bossen ska kunna klaras med det spelaren redan lärt sig. [PR 10](https://github.com/simlindahl/skippys-varld/pull/10) · [Speltest och bildserie](tests/ADVENTURE.md).
- [x] **7. Låt ljudet följa spelet.** Behåll världarnas, bossarnas och bonusbanans teman. Prova lugnare arrangemang i vila, rytm i löpning, bäckljud efter avstånd, steg efter underlag, melodiska hjärtan och segerfanfar. Kontrollera vila → löpning → bäck → paus → fortsätt → boss → seger. Inga dubbla spår. Ljudvalet ska bestå. [PR 11](https://github.com/simlindahl/skippys-varld/pull/11) · [Ljudtest och mätvärden](tests/AUDIO.md).
- [ ] **8. Verifiera helheten.** Kör checklistan nedan och dokumentera mätvärden, avvikelser och observationer från ett barnlett speltest. Var behöver spelaren hjälp? Vad vill hon göra igen? Åtgärda hinder för självständigt spel och testa om innan fler världar får samma behandling.
- [x] **9. Utöka världarna och hemmet.** För över det som fungerade i Fnisskogen, en värld i taget. Använd materialguiden nedan. Låt räddade vänner, blommor, leksaker, hattar och möbler ge bestående spår hemma. Prova matning, kramar och nattning utan dagliga krav. Kontrollera att belöningar och banval finns kvar efter omstart och uppdatering.

## Material att prova

| Miljö | Material |
| --- | --- |
| Fnisskogen | Filt, trä, mossa och broderier |
| Godislandet | Blank konfekt, gelé och sockervadd |
| Bubbelbukten | Siden, pärlemor och transparenta bubblor |
| Kuddhimlen | Dun, sammet och stickade moln |
| Månskensslottet | Midnattsblå sammet, silvertråd och stjärnljus |
| Kattens dockskåp | Miniatyrmöbler, pastellfärger och virkade detaljer |

## Kvalitetskontroll

Målen för surfplattan är ännu inte uppmätta. Ange modell, webbläsare, version av spelet och teststräcka vid varje jämförelse.

- [ ] Mät minst en minut med löpning, hopp och partiklar. Sikta på 60 FPS och högst 16,7 ms för bildtidens 95:e percentil. Kontrollera att knapptryck får direkt visuell respons.
- [ ] Mät fem varmstarter från appikonen till spelbar meny. Sikta på högst två sekunder. Jämför minnet efter tio banbyten i samma scen och undersök fortsatt tillväxt.
- [ ] Klara Fnisskogen med touch, tangentbord och Xbox. Koppla ur kontrollen mitt i ett hopp. Kontrollera autopaus, återanslutning och fortsatt spel med touch.
- [ ] Testa installerat liggande helskärmsläge, barnmeny, hem, banval och långtryck för vuxenmeny.
- [ ] Kör [bildtestet](tests/README.md) och granska före och efter. [Speltestet](tests/smoke.py) kontrollerar första hjärtat online och offline lokalt och på Pages. Testa också alla världar offline och uppgradering från äldre cache med bevarade framsteg.

## Parallellt arbete

Dela upp varje etapp efter vad som kan göras oberoende. Börja med en gemensam testscen. Ge varje del en ansvarig och bestäm vem som integrerar ändringar i delade filer.

| Spår | Första leverans | Samarbete |
| --- | --- | --- |
| Bild och miljö | Tre jämförbara koncept | Dela bildutsnitt och lager med animation och test |
| Animation och spelkänsla | Dokumenterad rörelsesekvens och testfall för hopp | Dela händelser för avstamp och landning med ljud och miljö |
| Ljud och bandesign | Karta över händelser och musikövergångar | Stäm av tajming med spelmekaniken |
| Test och prestanda | Baslinje för bildformat, styrning och surfplatta | Kör om samma sekvens efter integration |

## Uppföljning

| Datum | Resultat | Nästa beslut |
| --- | --- | --- |
| 2026-12-25 | [Första skogslagren](https://github.com/simlindahl/skippys-varld/pull/3), [Blazor-projektet](https://github.com/simlindahl/skippys-varld/pull/4) och [test efter publicering](https://github.com/simlindahl/skippys-varld/pull/5) finns på main. | Välj bildspråk i etapp 1. |
| 2026-12-25 | Etapp 1–2. Sydda skogslager, mjuk förgrund, knappäpplen, kantljus och textilkontroller. [Bildjämförelse](tests/README.md#fnisskogen). | Etapp 3. Mät även bildtid på surfplattan i etapp 8. |
| 2026-12-25 | Etapp 3. Blick, vinkning, sömn och hoppglädje. Hopp och riktning reagerade på första simulerade steget efter vila i båda formaten. | Mät styrning i etapp 4 och kontrollera upplevelsen på fysisk surfplatta. |
| 2026-12-25 | Etapp 4. Hoppbuffert 250 ms, kortare stopp och lugnare vändning än i första kameraförsöket. [Före och efter](tests/MOTION.md). | Etapp 5. Följ upp spelkänslan på fysisk surfplatta. |
| 2026-12-25 | Etapp 5. Gräs, blommor, fjäril, svampstuds, vatten och kvack. Gång, hållen knapp och nytt tryck testade för båda färderna. | Etapp 6. Följ upp ljudbalans och rörelser på surfplatta. |
| 2026-12-25 | Etapp 6. Sju avsnitt på fyra banplatser. Hela vägen till Godislandet klarades i två format. [Bildserie och speltest](tests/ADVENTURE.md). | Etapp 7. Följ upp hur bildledtrådarna fungerar på surfplatta. |
| 2026-12-25 | Etapp 7. Elva teman, en musikspelare, tyst paus och sparat ljudval. [Mätningar](tests/AUDIO.md). | Etapp 8. Lyssna på fysisk surfplatta och observera barnets spel. |
| 2026-12-25 | Etapp 9. [Nya världslager, belöningar och tester](tests/WORLDS.md). 123 av 123 automatiserade banprov gick i mål. | Behåll etapp 8 öppen tills speltestet och mätningarna på fysisk surfplatta är klara. |
