# Styrning i Fnisskogen

Med standardinställningen Studsig får spelaren trycka tidigare inför en landning och stannar lite närmare platsen där hon släppte knappen. Sparade egna inställningar för bromskraft gäller fortfarande.

| Mätning vid 120 fysiksteg/s | Före (041cc47) | Efter |
|---|---:|---:|
| Sista godkända hopp efter kanten | 191,7 ms | 191,7 ms |
| Första nekade hopp efter kanten | 200 ms | 200 ms |
| Tidigaste godkända tryck före landning | 175 ms | 250 ms |
| Första nekade tryck längre före landning | 183,3 ms | 258,3 ms |
| Markkontakt till lyft vid köat hopp | 158,3 ms | 116,7 ms |
| Stopp från 260 px/s | 22,24 px på 183 ms | 18,81 px på 158 ms |
| Vändning till nollfart | 13 px på 108 ms | 13 px på 108 ms |
| Kort hopp, höjd och total tid inklusive avstamp | 190,75 px / 1 000 ms | 190,75 px / 1 025 ms |
| Tid inom 5 px från toppen, kort hopp | 150 ms | 167 ms |
| Håll 500 ms, höjd och total tid | 232,50 px / 1 125 ms | 232,50 px / 1 150 ms |
| Håll hela vägen, höjd och glidtid | 236,08 px / 1 433 ms | 236,08 px / 1 433 ms |

En sjunkande tass får fånga en kant upp till 8 logiska pixlar ovanför tassen. Vid 7 px landade Skippy efter ändringen, vid 9 px stoppades hon fortfarande. Gång och hållen knapp startade varken anka eller svamp. Båda fungerade vid nytt tryck.

## Kör om mätningen

Kör `dotnet run --project tests/Motion.csproj` från repots rot med .NET 8 eller 10. Projektet kompilerar spelets Level.cs direkt. För att exportera första hoppet över stocken, stoppet och vändningen i 60 Hz, lägg till `-- trace.json`. För baslinjen, använd en separat arbetskopia med enbart src/Level.cs hämtad från 041cc47 och lägg till `-- trace.json --baseline`. Lokala mätningar gjordes med .NET 8. Tid avser simulerad tid, inte fysisk skärmfördröjning.

## Visuell kontroll

Samma indata spelades upp i Chromium med riktiga positioner från Level.Advance i PixiJS, vid 1152 × 720 och 1280 × 576. Överst visas baslinjen. Nederst visas den valda versionen. Landningen visas två bildrutor efter första kontakt i båda fallen.

![Högsta punkt, landning och vändning](motion.jpg)

Första försöket gav 26 px mer sikt framåt men en toppfart för kameran på 327 px/s vid vändning i 16∶10. Den valda versionen ger 13 px mer sikt och högst 270 px/s i sekvensen, jämfört med 267 px/s före. Svampen och ankan har egna hastigheter. Återstår att bedöma känslan på fysisk surfplatta.

![Vändningen i 20∶9](turn.jpg)
