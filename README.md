# Ankush Varma: portfolio

React, CSS, GSAP and anime.js. No UI kit.

    npm install
    npm run dev      # local
    npm run build    # output in /dist, ready for Vercel, Netlify or GitHub Pages

## Edit

- **Photo:** replace `public/profile.webp` (portrait, 4:5, about 960x1200).
- **Text, links, projects:** `src/data/site.js`
- **Logos and their motion:** `src/data/stack.js`
- **Colours and type scale:** top of `src/styles.css`
- **Resume:** replace `public/Ankush_Varma_Resume.pdf`
- **Contact form:** copy `.env.example` to `.env` and add a Formspree URL. Without it the form opens the visitor's mail app.

## Coding stats that update themselves

`.github/workflows/update-stats.yml` runs every 6 hours on GitHub. It reads your LeetCode, CodeChef and GitHub
profiles, saves the numbers to `src/data/stats.json` and commits if anything changed. Vercel and Netlify rebuild on that commit.

1. Push this folder to a GitHub repo, with these files at its top level.
2. Connect the repo to Vercel or Netlify.
3. On GitHub, open Actions, choose "Update coding stats" and press "Run workflow" to test it.

If a site cannot be read, its last good numbers stay.

## Fonts

IBM Plex Sans (headings, text), IBM Plex Serif italic (statements) and IBM Plex Mono (numbers, terminal), bundled through npm under the SIL Open Font License. Where Lucida Console is installed, it is used for the terminal text.

## Windows and Android

The site works in any current browser. Once it is online it can also be installed like an app:

- **Windows:** open it in Edge or Chrome and choose the install icon in the address bar.
- **Android:** open it in Chrome, tap the menu, then "Add to Home screen" or "Install app".

The app name and icons are in `public/site.webmanifest`.

## The two sides

Turning the photo swaps the page between two sides: home, about and stack, then projects, coding and contact.
The words and links for each side are at the top of `src/components/Hub.jsx`. Links such as `yoursite.com/#projects` open the right side directly.
