# Fnisskogen · Unity 6
Prototyp baserad på Skippys Värld v17. Unity-export och enhetstest återstår.

Öppna mappen med Unity Hub och Unity 6 med Web Build Support. Byt aktiv plattform till Web. Välj Skippy → Build Fnisskogen Web. Menykommandot skapar scenen, ställer in texturer, bygger och skriver offlinecachen. Alternativt kör .\Bygg.ps1 i Windows med editorn stängd. Ange -Unity med sökvägen till Unity.exe för annan Unity 6-version.

Publicera innehållet i Web på en separat HTTPS-adress med application/wasm för .wasm. Installera via Chrome. Testa först när hela nedladdningen är klar. Ingen import av sparfiler.

Starta med ett tryck eller A. Styr med touch, piltangenter och mellanslag eller Xbox vänsterspak/styrkors och A. Hoppa vid svampen, eller hoppa förbi den och använd ankan vid stranden. Fliken pausar vid fokusförlust. Jämför samma sträcka i båda spelen, med samma skärmläge och enhet. Mät starttid och bildfrekvens separat. FPS räknar Unity Update-anrop under spel.

Fysiktest med .NET 10 från projektmappen
`dotnet run --project Tests`

## GitHub Actions
Push till main kör fysiktest, GameCI och exportkontroller. Ange UNITY_LICENSE, UNITY_EMAIL och UNITY_PASSWORD som Actions secrets för Unity Personal. Lägg NETLIFY_AUTH_TOKEN och NETLIFY_SITE_ID på miljön production för en separat tom Netlify-sajt. Använd aldrig originalspelets sajt-ID. Endast Web publiceras. Webbexporten sparas i sju dagar även om publiceringen misslyckas.
