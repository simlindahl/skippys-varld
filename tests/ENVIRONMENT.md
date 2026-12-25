# En skog som svarar

![Fjärilen lyfter från en blomma](flutter.jpg)

I Fnisskogen böjer sig gräset när Skippy springer. Landningen skickar en rörelse genom växterna med fördröjning efter avstånd. En fjäril får lyfta från närmaste synliga blomma. Den väntar en kort stund och följer en stigande båge. Bara en fjäril visas åt gången.

Svampen trycks ihop under tassarna, fjädrar förbi sin vilohöjd och återgår gradvis. Sporerna har olika starttid och bana. Ankan dyker ned under tyngden, kvackar vid färdens start och gungar tillbaka. Vattenringarna följer vattenytan. Bäckens effekter gäller alla banor som använder samma bäck.

![Överst syns fjäril, kompression och sporer. Nederst syns ankans dyk, återfjädring och färd.](environment.jpg)

## Upprepa testet

Kör `dotnet run --project tests/Motion.csproj`. Testet använder spelets Level.cs. Det provar gång, hållen knapp och nytt tryck. Det provar även att hålla kvar hoppet från avstamp utanför respektive zon till landning inuti. Ingen färd startade förrän knappen släpptes och trycktes igen.

I Chromium spelades C#-positioner upp i PixiJS vid 60 simulerade steg per sekund i 1152 × 720 och 1280 × 576. Båda sekvenserna startade med hopp på steg 114 och 324. Vägen till ankan hade ytterligare ett hopp på steg 432. Nytt tryck på steg 561 startade vald färd. Efter bildgranskning justerades gräsets höjd, fjärilens storlek och flygbana samt ankans läge under tassarna.

Kontrollera även på fysisk surfplatta att kvacket hörs lagom tydligt över musiken och att allt flyter när många sporer syns.
