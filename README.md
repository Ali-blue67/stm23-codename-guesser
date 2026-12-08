# STM23 Wishlist Codename · The Codename Guesser

A Christmas-themed guessing game. Players drag classmates' faces onto Secret Santa codenames, send their guesses to Google Sheets, and see the crowd's top pick for every codename on the **Results** tab.

## What's in the folder

```
index.html                  the page
config.js                   ← settings you edit (Web App URL, names, codenames)
css/styles.css              styling (light + dark mode)
js/app.js                   drag & drop, tap-to-place, sending, results
js/characters.js            the decorative holiday/cosplay heads
assets/favicon.svg          browser tab icon
assets/qr-code.png          ← your QR code (add it yourself, see assets/README.txt)
faces/                      ← put the face photos here (see faces/README.txt)
google-apps-script/Code.gs  the Google Sheets backend
```

---

## Step 1 — Connect the Google Sheet (about 5 minutes)

1. Open your sheet: https://docs.google.com/spreadsheets/d/1Je7Xuo10u3j00Ak8rHbrDbBAIUfo1bAx79p_1LHcGo8/edit
2. Go to **Extensions → Apps Script**.
3. Delete whatever is in `Code.gs` and paste in **everything** from `google-apps-script/Code.gs`. Click **Save** (💾).
4. In the toolbar's function dropdown, choose **`setup`**, then click **Run**.
   - Google will ask for permission: **Review permissions →** pick your account **→ Advanced → Go to (project name) → Allow**.
   - This creates three tabs in your sheet:
     - **Responses**: the logbook (`Codename | Person they voted | Submitted at | Submission ID`)
     - **Summary**: the "average answer" table: the most-guessed person for each codename, their votes, total guesses, share %, and the number of players
     - **Vote Matrix**: every codename against every person, with vote counts
5. Click **Deploy → New deployment**. Click the ⚙️ gear and choose **Web app**.
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
   - Click **Deploy**, then **copy the Web app URL** (it ends in `/exec`).
6. Open `config.js` and paste the URL in:
   ```js
   appsScriptUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```

> **Changed `Code.gs` later?** Use **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. That keeps the same URL. "New deployment" gives you a new URL, which you'd then need to paste into `config.js` again.

## Step 2 — Add the face photos

Open `faces/README.txt` for the exact file name for each person, for example `fritz-joaquin-abas.png`. Drop the PNGs into `faces/`, then commit and push. Each placeholder swaps itself for the real photo. No code changes are needed.

- Use a **transparent background**, cropped to the head, roughly square (400×400 px is plenty).
- The site adds a thin **white outline** automatically. If your PNGs already have one, set `autoWhiteOutline: false` in `config.js`.
- Replacing a photo later? Change `imageVersion: 1` to `2` in `config.js` so phones don't keep showing the cached old one.

## Step 2½ — Add the QR code (optional)

Make a QR code for your GitHub Pages address, save it as **`assets/qr-code.png`** (a square image), then commit and push. It shows on the **Results** tab in place of the placeholder box. Players can tap it to enlarge it, which is handy for projecting at the party. You can also put the address in `config.js → siteUrl` to print it under the QR.

## Step 3 — Put it on GitHub Pages

1. Create a repo (e.g. `stm23-codename`) and upload **the contents** of this folder, so `index.html` sits at the top level.
2. Go to **Settings → Pages → Source: Deploy from a branch → `main` / root → Save**.
3. After a minute your site is live at `https://YOUR-USERNAME.github.io/stm23-codename/`.

---

## How it works for players

- **Guess tab:** faces live in the **Gift Sack**, a tray docked at the bottom of the screen (on phones it scrolls sideways). Drag a face onto a codename tag. On a phone, swipe a face **up** out of the sack, or press and hold it. Tap-to-place also works (tap a face, then tap a tag), and so does the keyboard (Tab and Enter, Esc to cancel).
- Dropping a face onto a tag that's already filled **swaps** the two. Drag a placed face back into the sack (or tap its ✕) to remove it.
- **Search** only filters the Gift Sack.
- **Seal & send my guesses** plays a 2-second gift-wrapping animation, saves to the sheet, shows *"Guesses wrapped & delivered!"* and clears the board for another round. If sending fails, the board is **not** cleared and the player can try again. Retries never create duplicate rows.
- Progress is kept in the browser, so an accidental refresh doesn't wipe a half-finished board.
- **Results tab:** for each codename it shows the face of the most-guessed person, with their vote count and share (e.g. "5 of 9 guesses · 56%"). Ties are labelled. It refreshes every 60 seconds while open, or press **Refresh**.
- 🌙 / ☀️ toggles dark mode, and the choice is remembered.

### Handy settings in `config.js`

| Setting | What it does |
|---|---|
| `showResults: false` | Hides the results until your big reveal |
| `resultsRefreshSeconds` | How often the Results tab updates itself |
| `codenames`, `people` | The lists. If you change codenames, update `CODENAMES` in `Code.gs` too and run `setup` again |

**Preview without the sheet:** add `?demo` to the address (e.g. `index.html?demo#results`) to see the Results tab filled with sample data.

## Testing locally

Opening `index.html` by double-clicking mostly works, but face photos load more reliably from a local server. In VS Code, use the **Live Server** extension → "Open with Live Server".
