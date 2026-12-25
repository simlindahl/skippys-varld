# Fnisskogen · Unity 6
Prototyp baserad på Skippys Värld v17. 

[Spela Fnisskogen](https://simlindahl.github.io/skippys-varld/) i liggande läge. Öppna i Chrome på Android och välj Installera app i menyn. Låt spelet ladda klart med nätverk första gången.

## Lokalt bygge (valfritt)

Öppna mappen med Unity Hub och Unity 6 med Web Build Support. Byt aktiv plattform till Web. Välj Skippy → Build Fnisskogen Web. Menykommandot skapar scenen, ställer in texturer, bygger och skriver offlinecachen. Alternativt kör .\Bygg.ps1 i Windows med editorn stängd. Ange -Unity med sökvägen till Unity.exe för annan Unity 6-version.

Publicera innehållet i Web på en separat HTTPS-adress med application/wasm för .wasm. Installera via Chrome. Testa först när hela nedladdningen är klar. Ingen import av sparfiler.

Starta med ett tryck eller A. Styr med touch, piltangenter och mellanslag eller Xbox vänsterspak/styrkors och A. Hoppa vid svampen, eller hoppa förbi den och använd ankan vid stranden. Fliken pausar vid fokusförlust. Jämför samma sträcka i båda spelen, med samma skärmläge och enhet. Mät starttid och bildfrekvens separat. FPS räknar Unity Update-anrop under spel.

Fysiktest med .NET 10 från projektmappen
`dotnet run --project Tests`

## Publicering från mobilen

Ändringar i Assets, Packages eller ProjectSettings på main startar [Fnisskogen](https://github.com/simlindahl/skippys-varld/actions/workflows/web.yml). GitHub Actions kör fysiktesterna, beställer ett WebGL-bygge från Unity Build Automation på Windows Micro, granskar PWA-filerna och publicerar på GitHub Pages. Play test startar sedan spelet i Chrome med och utan nätverk.

Under Run workflow kan du ange ett befintligt byggnummer för att publicera det igen utan fler Unity-minuter. Ett tomt fält startar ett nytt bygge från main. Kontrollera återstående Windows-minuter under Usage i Unity Cloud innan du startar många byggen.

Unity läser GitHub direkt med en fine-grained token med Contents och Metadata i läsläge. Förnya den innan den löper ut och uppdatera anslutningen under Source control. Låt Unitys Auto-build vara avstängt för att undvika dubbla byggen.

GitHub använder tjänstekontots Basic-värde utan prefixet Basic i Actions-hemligheten UNITY_BUILD_BASIC. Vid nyckelbyte, testa en ompublicering innan den gamla nyckeln tas bort. Unity Hub och lokala licensfiler behövs bara om du vill bygga lokalt.
