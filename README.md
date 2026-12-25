# Skippys värld

[Spela på GitHub Pages](https://simlindahl.github.io/skippys-varld/)

Ett plattformsspel med Blazor WebAssembly och PixiJS. Spela i liggande läge med pekskärm, tangentbord eller handkontroll. Öppna spelet med internet första gången och vänta på ”Redo för offlinespel”.

[Utvecklingsplan och aktuell etapp](ROADMAP.md)

## Kör lokalt

Installera .NET 10 SDK och kör från repots rot.

```sh
dotnet run --project src
```

Öppna adressen som skrivs ut. För att testa en publicerad version kan du köra följande med Python 3.

```sh
dotnet publish src -c Release -o publish
python -m http.server 8123 --directory publish/wwwroot
```

## Hitta i koden

- [App.razor](src/App.razor) kopplar Blazor till spelets JavaScript.
- [Level.cs](src/Level.cs) sköter rörelse och kollisioner.
- [scene.js](src/wwwroot/scene.js) hanterar spelvärldar, styrning, ljud och rendering.
- [forest.js](src/wwwroot/forest.js) ger Fnisskogen djup med parallax.
- [Tester](tests) visar hur du jämför grafiken mellan versioner.

## Publicering

[GitHub Actions](.github/workflows/web.yml) bygger och testar ändringar i pull requests. När main uppdateras publiceras wwwroot på Pages. Blazor genererar listan över resurser för offlinebruk. Katalogen legacy innehåller enbart övergången från gamla adresser till spelets rot.
