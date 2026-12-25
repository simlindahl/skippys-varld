# Fnisskogen i två bildformat

Kör spelet på port 8123 enligt [bygginstruktionerna](../README.md). Installera Playwright för Python och Chromium med `python -m pip install playwright` och `python -m playwright install chromium`. Kör sedan `python capture.py efter` här. Sätt SKIPPY_URL för annan adress eller CHROMIUM för en lokal Chromium-fil.

Testet stegar spelets tick i 50 ms åt gången. Det ger jämförbara bilder vid start, löpning, hopp, landning, stopp och vändning. Testet mäter inte bildfrekvens. Jämför bilderna manuellt. Kontrollera särskilt öronens silhuett, hjärtan, stockarnas kontakt med marken och fria ytor vid touchknapparna.

## Så uppstår djupet

[forest.js](../src/wwwroot/forest.js) läser in de handsydda lagren från fyra WebP-bilder. [scene.js](../src/wwwroot/scene.js) flyttar sedan lagren med olika andelar av kamerans förflyttning. När kameran rör sig 100 enheter glider kullarna 16, träden 48, marken 100 och de närmaste bladen 126 enheter åt motsatt håll. Blommorna använder samma koordinater som marken så att de kan reagera på Skippys position. Kamerans framförhållning filtreras separat från fysiken.

## Fnisskogen

75 % handsydd sagovärld och 25 % miniatyrskog. Mossgrönt, solgult och varm gräddvit tråd mot blå väv. Referensens sömmar på himlen är avsiktligt borttagna i spelet. Behåll öppet utrymme kring Skippy och samlarföremålen. Kantljuset på Skippy använder WebGL. I Canvas-läget visas samma material utan ljusfiltret.

![Koncept före beslutet om obruten himmel](concept.webp)

### Första hoppet

| Före | Efter |
|---|---|
| ![Före](before.jpg) | ![Efter](after.jpg) |

![Samma hopp i 20∶9](wide.jpg)

![Bäcken med svamp och anka](brook.jpg)
