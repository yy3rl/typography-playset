# Type Fleet

A single-player typography playset: move a Title, Body text, and Byline around a pegboard to compose a miniature editorial layout. See [DESIGN.md](DESIGN.md) for the full design.

## Run it

It is a static page with no build step. Serve the folder and open it in a browser:

```sh
npx serve .
# or
python -m http.server
```

Opening `index.html` directly from disk also works in most browsers.

## Files

- `index.html` – page structure and screen-reader instructions
- `game.js` – board state, pointer, keyboard, and touch handling
- `style.css` – layout, views, and responsive rules
- `HelveticaNeue-Bold.ttf` – label typeface
