# Coeur – describe how you feel

A website that helps people describe symptoms to a health practitioner. You tap
where it hurts on Coeur the robot, choose words for how it feels, and the
"I feel…" sentence builds itself from **only your choices and your own words**.
Nothing is invented for you, nothing is diagnosed, and nothing is saved or sent.

Built with React + Vite. 2EH3 personal project.

## Run it on your computer

You need [Node.js](https://nodejs.org) (the LTS version).

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Put it online (free)

The site is hosted on [Netlify](https://netlify.com) and connected to this
GitHub repository.

1. Sign in to Netlify with GitHub.
2. **Add new site → Import an existing project → GitHub**, then pick this repository.
3. Click **Deploy**. The build settings come from `netlify.toml`, so there's nothing to type.
4. You get a public link like `coeur-2eh3.netlify.app` (rename it under
   **Site configuration → Change site name**).

Every push to the `main` branch updates the live site automatically.

`npm run build` checks the translation files first, so a broken translation
stops the deploy and leaves the live site as it was.

## Where things live

| File | What it holds |
|---|---|
| `public/coeur.png` | Coeur's full-body drawing, exactly as exported from Figma |
| `src/data.js` | Body plate positions and the ids of every option (no display text) |
| `src/i18n/index.js` | Language setup and the list of available languages |
| `src/i18n/locales/*.json` | **All text on the site**, one file per language |
| `src/export.js` | Export as .TXT and .PDF |
| `scripts/check-locales.mjs` | Checks every language file against English |
| `src/components/Robot.jsx` | Coeur and the clickable body plates |
| `src/components/SentenceCard.jsx` | The "I feel…" card that grows as you add details |
| `src/components/SearchBox.jsx` | "Search keyword…" for body parts and feelings |
| `src/styles.css` | Colours (from the revised palette), fonts and layout |

## Adding the body plate images

Each body plate is a clickable area over Coeur with an **empty placeholder
slot**. To give a plate its own image (for example a blue-highlighted arm):

1. Export the plate from Figma as a PNG with a transparent background, cropped
   to the plate.
2. Put it in `public/plates/`, e.g. `public/plates/right-upper-arm.png`.
3. In `src/data.js`, find that plate and set `image: 'plates/right-upper-arm.png'`.

To check that a plate's box lines up, open **Settings (gear) → Show body plate
outlines**. Box positions are `x, y, w, h` in pixels on the 1200 × 1800
`coeur.png`.

Left and right are from Coeur's point of view (as on a clinical body chart), so
Coeur's **right** arm is on the viewer's **left**. The small R / L letters on the
card show this.

## Adding a language

The site is in English and French. Every word shown to the user lives in
`src/i18n/locales/<code>.json`; the code only uses keys such as
`t('settings.title')`, so a new language needs **no code changes** beyond
registering it.

1. Copy `src/i18n/locales/en.json` to a new file named with the language's
   [ISO 639-1 code](https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes),
   e.g. `es.json` for Spanish.
2. Translate the **values** only. Never change the keys (left of the `:`).
3. Register it in `src/i18n/index.js`:
   ```js
   import es from './locales/es.json';
   // …
   { code: 'es', name: 'Español', dir: 'ltr', messages: es },
   ```
   Write `name` in the language itself, and use `dir: 'rtl'` for right-to-left
   languages such as Arabic or Hebrew.
4. Run `npm run check-locales`. It lists anything missing or broken. (`npm run
   build` runs it too and stops if something is wrong.)

### Rules for translators

- **Keep the markers.** `{{places}}` is replaced by text, and `<feeling/>` is
  where a dropdown appears. Move them anywhere the grammar needs, but keep each one.
  - English: `"<feeling/> in my <places/>"`
  - French: `"<feeling/> dans <places/>"`
- **Each body part has two forms.** `label` is used on its own (chips, hover
  caption, search results). `inSentence` is how it reads inside the sentence,
  with whatever article or possessive the language needs. In French this is
  "ma main gauche" or "mon avant-bras gauche", which depends on grammatical gender.
- **Feelings include their article** ("a stabbing pain", "une douleur lancinante").
- **`keywords`** are extra search words people might type. They don't need to
  match the English ones. Accents are ignored when searching.
- Lists ("a, b and c") and dates are formatted automatically for each language,
  using the browser's built-in `Intl` tools.
- The page starts in the visitor's browser language when it's available, and
  in English otherwise. The choice isn't saved, in keeping with "nothing you
  choose here is saved".
- PDF export uses a built-in font that covers Western European languages. For
  other writing systems (Arabic, Chinese, Hindi…), embed a suitable font in
  `src/export.js`.
- Have a native speaker review new translations, especially the medical wording.
