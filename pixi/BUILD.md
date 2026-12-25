# Skippys Värld med PixiJS och Blazor WebAssembly

Kör från katalogen `pixi` med .NET 10 och Node 22 eller senare. JavaScript, bilder, ljud och PixiJS ligger i `dist`. Ändra båda kopiorna av `index.html` samtidigt.

```sh
set -e
out=$(mktemp -d)
dotnet publish src/Skippy.csproj -c Release -p:CompressionEnabled=false -o "$out"
test -f "$out/wwwroot/_framework/dotnet.js"
rm -rf dist/_framework
cp -R "$out/wwwroot/_framework" dist/
node refresh.cjs
python3 -m http.server 8123 --directory dist
```

Öppna [spelet lokalt](http://localhost:8123/). Kör `node refresh.cjs` när innehållet i `dist` ändras så att offlinecachen får rätt version. Vid ändringar i C# krävs också ett nytt bygge.

Pages publicerar katalogen `dist` under `/skippys-varld/pixi/`. Spelets service worker begränsas till aktuell sökväg för att hålla Unity och PixiJS åtskilda. Kontrollera efter publicering att spelet går att starta om offline efter att ”Redo för offlinespel” visas.
