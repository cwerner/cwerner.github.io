# christianwerner.net

A one-page site: an animated line scene, five short stories, no libraries and no build step.

| File | What it holds |
|---|---|
| `index.html` | All texts, links and small drawings |
| `research.html` | The longer research page with key papers, mainly for people who search for them |
| `style.css` | Layout and colours |
| `main.js` | Settings and start. `PACE` and `MESH` set pen speed and landscape brightness |
| `stories.js` | Topics, details, menu, mouse, touch and keyboard |
| `scene.js` | The animation. `STEPS` at the top sets how it simplifies on slow devices |
| `drawings.js` | The line drawings and the order of the topics |
| `tools.js` | Small helpers |
| `fonts/` | The Jost typeface, served from here so that no visitor data goes to Google |
| `robots.txt`, `sitemap.xml` | Notes for search engines |
| `share.png` | Preview picture when someone shares the link |
| `404.html` | Shown for old or mistyped addresses |
| `googlefbc982bd0080bec5.html` | Proves to Google Search Console that the site is yours. Keep it |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Try it on your computer

    python3 -m http.server

Then open http://localhost:8000.

## Put it online with GitHub Pages

1. Create a new public repository, for example `website`, and add all these files to its top level, including the hidden `.nojekyll`.
2. Go to **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. After a minute or two the page shows its address, usually `https://<user>.github.io/website/`.

## Move the domain here

Do this only when you are happy with the test address.

1. Old repository, `cwerner/chrwerner.github.io`: **Settings > Pages > Custom domain > Remove**. A domain can belong to only one repository.
2. This repository: enter `www.christianwerner.net` under **Settings > Pages > Custom domain** and save.
3. The DNS records can stay as they are if `www` points to `cwerner.github.io`.
4. Tick **Enforce HTTPS** once GitHub offers it.

The search and preview tags in `index.html`, plus `robots.txt`, `sitemap.xml` and `404.html`, all use `https://www.christianwerner.net/`. If you prefer the address without `www`, replace it in those files and in `research.html`.

After the move, add the site in Google Search Console and submit `sitemap.xml`, so the old pages drop out sooner.

Links to pages of the old site stop working after the move.

## Change something

- **Words and links:** edit them in `index.html`.
- **Show or hide a topic:** remove or add the word `hidden` in its `<section>` tag in `index.html`. The scene and the menu adjust by themselves. Projects is hidden for now. Hidden texts can still be read in the page source.
- **Add a detail (a longer text inside a topic):** put an `<article class="detail" id="my-detail">` before the closing `</section>` of the topic, then link to it from a drawing with `<a href="#my-detail">`. The comment above `<main>` in `index.html` has a template. The arrow, the way back and the scrolling come by themselves, and `/#my-detail` opens it directly.
- **Colour of a topic:** change `--ink` in its `<section>` tag. The drawing and the menu follow.
- **A link to one topic:** add its name to the address, for example `/#research`.
- **Keyboard:** left and right arrows switch topics, Escape goes back from a detail, then closes.
