# Från Morgongläntan till Kramkalaset

![Första hoppet, svampbyn, bäcken, fjärilarna, trädkronorna och festen](adventure.webp)

De fyra banplatserna och deras sparnycklar finns kvar. Avsnitten i första banan följer spelarens position. Namnen går att läsa högt men spelaren kan följa hjärtan, pilar, bubblor och målflaggor.

| Banplats | Huvudväg | Extra utmaning |
| --- | --- | --- |
| 1 | Hoppa över låga stockar i Morgongläntan. Följ svamphusen till Svampängen och välj studsen eller ankan vid Plaskebäcken. | Hoppa från stocken efter bäcken för att nå en hög stjärna. |
| 2 | Öva tätare hopp i Fjärilsdalen bland stora blommor och fjärilar. | Följ två bågar av gula prickar och håll in hoppet från stockarna. |
| 3 | Kombinera bäcken, olika höjder och två långsamt rörliga stockar bland Trädtopparna. | Ta den höga stjärnan mellan de två rörliga stockarna. |
| 4 | Hjälp Herr Hicka med tre hopp. Varje lyckat hopp fyller ett hjärta. | Kramkalaset startar vid tredje bubblan. Ingen stjärna krävs. |

## Speltest

I Chromium med Blazor WebAssembly och PixiJS kördes huvudvägen från tom sparfil med simulerade tangenttryck i 1152 × 720 och 1280 × 576. Testet höll höger, tryckte hopp nära hinder och valde nästa bana. Det läste positioner och tillgänglig interaktion, aldrig instruktionstext. Det samlade 2, 1 och 2 stjärnor och öppnade Godislandet efter tre hopp hos Herr Hicka. En extra körning i 1152 × 720 väntade med hopp tills Skippy hade stannat helt. Även den nådde kalaset. Testet stegar tiden och mäter inte bildfrekvens.

Efter den första granskningen fick molnen och vimplarna mer plats. Löven lämnar nu fri sikt till höga stjärnor och båda ögonen på Herr Hicka syns vid kramen.

## Upprepa fysiktestet

Kör från repots rot med Node 24 och .NET 8 eller 10.

```sh
node tests/forest.mjs
dotnet run --project tests/Motion.csproj -- --forest tests/bin/forest/plans.json tests/bin/forest
```

Testet läser banorna från scene.js och kör Level.Advance vid 60 simulerade bildrutor per sekund. Det sparar fyra huvudvägar och tre alternativa vägar i tests/bin/forest. Alla nio stjärnor gick att nå på de alternativa vägarna. Bossens träffar och vinst avgörs i PixiJS och kontrollerades i webbläsaren separat. Den längre omspelningsvarianten kontrollerades också i fysiktestet.

Återstår att se hur ett barn tolkar bildledtrådarna på surfplattan.
