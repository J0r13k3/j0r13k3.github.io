# Art by Jorieke

Portfoliowebsite van illustrator Jorieke de Jong, gebouwd met Jekyll en bedoeld voor GitHub Pages. De producten worden verkocht via Etsy.

## Wat staat waar

| Wat | Bestand |
|---|---|
| Etsy-link, e-mail, telefoon, Instagram, menu | `_config.yml` |
| Homepage | `index.html` |
| Pagina's | `over-mij.html`, `portfolio.html`, `maatwerk.html`, `shop.html`, `veelgestelde-vragen.html`, `contact.html` |
| Portfolio (één bestand per illustratie, met verhaal) | `_werk/*.md` |
| Producten in de shop | `_data/producten.yml` |
| Veelgestelde vragen | `_data/faq.yml` |
| Markten waar je met je kraam staat | `_data/markten.yml` |
| "Wat ik maak" en de maatwerkstappen | `_data/aanbod.yml`, `_data/proces.yml` |
| Blogposts | `_posts/JJJJ-MM-DD-titel.md` |
| Kleuren en lettertypes | bovenaan `assets/css/style.css` |

## Etsy koppelen

1. Vul in `_config.yml` bij `etsy_url` het adres van je Etsy-winkel in.
2. Open `_data/producten.yml` en plak bij elk product achter `etsy:` de link naar dat product op Etsy.
   Laat je het leeg, dan gaat de knop naar je Etsy-winkel.
3. Prijzen staan bij `prijs:`. Houd ze gelijk aan Etsy, of maak ze leeg (`prijs: ""`) om geen prijs te tonen.

## Een nieuwe illustratie toevoegen

1. Zet de afbeelding in `assets/img/werk/`: een grote versie (`naam.jpg`, ±1600px) en een kleine (`naam-klein.jpg`, ±700px).
2. Maak in `_werk/` een bestand `naam.md`:

   ```
   ---
   title: "Titel van het werk"
   categorie: Verhalen
   collectie: Voorjaar 2027
   order: 9
   image: /assets/img/werk/naam.jpg
   thumb: /assets/img/werk/naam-klein.jpg
   intro: "Eerste zin van het verhaal."
   vraag: "Een vraag voor de lezer (mag weg)."
   print: "https://www.etsy.com/listing/..."   # link naar de print (mag weg)
   themas: [vos, verdriet, bos]                  # voor "Lijkt hierop"
   ---

   Hier het verhaal.
   ```

## Snelheid: kleinere afbeeldingen

- Op een werkpagina gebruikt de site `naam-middel.jpg` (ca. 1100 px breed) als die bestaat; de grote versie wordt alleen getoond als je inzoomt. Bestaat er geen `-middel`, dan wordt gewoon de grote gebruikt.
- Miniaturen (`-klein.jpg`) zijn ca. 560 px breed.
- Houd foto's onder de ~300 KB als het kan. Stuur ze anders naar mij, dan maak ik ze kleiner.

## Doorverwijzingen van de oude Shopify-site

In de map `_redirects` staat voor elk oud adres (producten, collecties, pagina's, beleid) een doorverwijzing naar de nieuwe pagina. Zodra je Etsy-shop live is, kunnen de productadressen naar de juiste Etsy-listing wijzen.

## Een blogpost schrijven

Maak in `_posts/` een bestand zoals `2026-12-05-mijn-titel.md`:

```
---
title: "Mijn titel"
intro: "Eén of twee zinnen voor het overzicht."
image: /assets/img/blog/mijn-foto.jpg
permalink: /blogs/blog/mijn-titel/
---

Je tekst.
```

De blogadressen (`/blogs/blog/...`) zijn hetzelfde als op de oude Shopify-site, zodat bestaande links blijven werken.

## Lijkt hierop

Onder elk werk staan drie werken die erop lijken. De site kiest de werken met de meeste gemeenschappelijke `themas:` (bijvoorbeeld vos, verdriet, afscheid, rust, thuiskomen, grenzen, jezelf, nacht, bos, stilte, dieren, troost, kracht, verbinding). Geef een nieuw werk dus ook een paar thema's.

## Welk verhaal past bij jou?

Het spelletje op `/welk-verhaal/` gebruikt de vragen en teksten uit `_data/verhaal-quiz.yml`. Daar kun je vragen, antwoorden en de persoonlijke teksten bij elke uitkomst aanpassen.
Heeft een verhaal een `print:`-link (zie hierboven), dan staat er bij de uitkomst "Bestel de print". Anders staat er "Vraag naar deze print", met een link naar het contactformulier waarin de naam van het werk al is ingevuld.

## Een markt toevoegen

Open `_data/markten.yml`, kopieer het voorbeeld bovenin, haal de `#`-tekens weg en vul het in:

```
- naam: Kerstmarkt Bedum
  datum: 2026-12-19
  tot: 2026-12-20
  tijd: 11.00 – 17.00 uur
  plaats: Bedum
  adres: Marktplein
  link: https://www.kerstmarktbedum.nl
  notitie: Met nieuwe winterprints!
```

Alleen `naam`, `datum` en `plaats` zijn nodig. De pagina sorteert zelf op datum, en markten die voorbij zijn, komen vanzelf onder "Eerder op de markt".
Staan er geen komende markten, dan verwijst de pagina naar je Instagram.

## Verslag van een markt (foto's en filmpjes)

Na een markt zet je bij die markt in `_data/markten.yml` een kort verslag, foto's en/of filmpjes:

```yaml
- naam: Kerstmarkt Buiten
  datum: 2026-12-19
  plaats: Groningen
  verslag: |
    Wat een fijne dag! Koud, maar zoveel lieve mensen aan de kraam.
  fotos:
    - /assets/img/markten/kerstmarkt-1.jpg
    - foto: /assets/img/markten/kerstmarkt-2.jpg
      tekst: Mijn kraam vol kunstprints
  videos:
    - /assets/video/kerstmarkt.mp4
```

Foto's gaan in `assets/img/markten/` (jpg, liefst niet groter dan ~2000 px breed), filmpjes als mp4 in `assets/video/`. Zodra de datum voorbij is, staat de markt vanzelf onder "Waar ik ben geweest"; foto's zijn aanklikbaar om ze groot te bekijken.

## Een expositie toevoegen

Exposities staan in `_data/exposities.yml` (voorbeeld en uitleg staan bovenin dat bestand). Geef een `datum` (eerste dag) en eventueel `tot` (laatste dag). De pagina Markten zet een expositie vanzelf onder "Nu te zien", "Binnenkort" of "Eerdere exposities". Na afloop kun je er net als bij markten een `verslag`, `fotos` en `videos` bij zetten.

## Nieuwsbrief (MailerLite)

1. Maak in MailerLite een inschrijfformulier: *Forms › Embedded forms*, gekoppeld aan je nieuwsbriefgroep, en kopieer de embedcode.
2. Plak die code (het `<script>`-stukje én het `<div class="ml-embedded" …>`-stukje) in `_includes/mailerlite-embed.html`, onder de uitlegregels.
3. Zet in `_config.yml` `nieuwsbrief: true`.

Het inschrijfblok verschijnt dan op de homepage, de pagina Markten, onder elke blog en op `/nieuwsbrief/`, en er komt een link in de footer.
Heb je (nog) geen embedcode, maar wel een link naar een MailerLite-formulierpagina? Vul die in bij `mailerlite_formulier_url`, dan staat er een knop naartoe.

De mails zelf (welkomstmail en nieuwsbrieven) staan als HTML in de map `nieuwsbrief-mail/`. Die plak je in MailerLite bij *Custom HTML*; ze komen niet op de website.

## Contactformulier (optioneel)

Maak een gratis formulier aan op formspree.io en vul de code in bij `formspree_id` in `_config.yml`. Zolang dat leeg is, staan er knoppen om te mailen en te bellen.

## Blog: onderwerpen en woorden

Elk blogbericht in `_posts` heeft bovenin:

```yaml
categorie: "Hoogsensitiviteit"          # Hoogsensitiviteit, Creativiteit, Mijn verhaal of Atelier & shop
woorden: ["overprikkeling", "rust", "tips"]  # alle woorden die de blog omschrijven
```

De onderwerpen (en hun volgorde) staan in `_data/blog-categorieen.yml`. De woorden staan op de blogpagina in groepen (Gevoel, Prikkels & rust, enz.); die groepen staan in `_data/blog-woorden.yml`. Een nieuw woord dat daar niet in staat, komt vanzelf onder "Meer". Op de blogpagina kun je filteren op onderwerp en op woord; onder elk bericht staan de woorden als link, en "Lees ook" toont blogs met dezelfde woorden. Hergebruik liefst bestaande woorden (bijv. emoties, grenzen, lichaam, overprikkeling, rust, herstel, inspiratie), dan blijft het overzichtelijk.

## Vindbaarheid (SEO)

- Elke pagina krijgt automatisch een titel, beschrijving, deelplaatje en gestructureerde data voor Google (`_includes/schema.html`): bedrijf en maker op de homepage en Over mij, elk werk als kunstwerk, broodkruimels bij blogs en werken, en komende markten/exposities als evenement.
- Is de titel van een blog lang? Zet dan `seo_titel: "Kortere titel"` in de front matter. Op de pagina zelf blijft de gewone titel staan; Google toont de korte.
- Geef een blogfoto een beschrijving met `image_alt: "..."` (anders wordt de titel gebruikt).
