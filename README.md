# Yamani & Adam · 31 juli 2027

Bröllopssidan med program, kartlänkar och OSA. Inbjudans QR-kod går till [yamaniadam.netlify.app](https://yamaniadam.netlify.app/).

## Förhandsvisa lokalt

Kör följande i repots rot för att titta på designen. Öppna sedan [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --directory public
```

För att även köra OSA-funktionen lokalt, använd Node.js och Netlify CLI. Starta `netlify dev` i repots rot och öppna adressen som visas. Inskick från den miljön går till bröllopets riktiga Google-formulär.

## Ändra och publicera

- Redigera program, adresser och texter i `public/index.html`.
- Ändra färger, typsnitt och layout i `public/styles.css`. Fotot och liljorna ligger i `public/assets/`. Rubrikerna använder medföljande Great Vibes. Brödtexten använder Avenir på enheter där typsnittet är installerat och faller annars tillbaka på nästa tillgängliga typsnitt i CSS. För identisk Avenir på alla enheter behövs egna licensierade webbfontfiler.
- Nedräkningen och formulärets beteende finns i `public/script.js`.
- När designen är godkänd kan Adam koppla repot eller en egen fork till sitt **befintliga Netlify-projekt**. Det behåller adressen som redan är tryckt på inbjudan. Välj grenen `main` och lämna byggkommandot tomt. Publiceringsmapp och funktionsmapp anges i `netlify.toml`.

## OSA och Google Formulär

Svarskortet har fem frågor. `netlify/functions/osa.mjs` skickar svaren till Google Formulär. För att gäster ska kunna svara direkt här behöver formuläret tillåta svar utan Google-inloggning. Kontrollera det genom att öppna Googles formulärlänk i ett privat webbläsarfönster. Kontrollera särskilt **Inställningar → Svar → Begränsa till ett svar**.

Ett besök på `/osa/status` testar tillgängligheten utan att skicka ett svar. `open` betyder att formuläret går att fylla i utloggad. `signin` betyder att Google kräver inloggning. Vid `unavailable` kunde tillgängligheten inte bekräftas.

När Google bekräftar inskicket visas ”Tack för ditt svar!”. Om Google-formuläret byts ut, uppdatera formuläradressen och Googles fält-ID:n både i HTML-formuläret och i funktionen.
