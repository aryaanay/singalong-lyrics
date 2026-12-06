# Singalong Lyrics

Sing along to Hindi and Korean songs in YouTube Music. Open the web player's
Lyrics tab to see the same words written in Latin letters. For example,
“मुझे प्यार है” becomes “mujhe pyaar hai.”

## Android (Firefox)

1. Add [Violentmonkey for Firefox Android](https://addons.mozilla.org/en-US/android/addon/violentmonkey/).
2. Open the raw contents of [the mobile userscript](mobile/singalong-lyrics.user.js)
   in Firefox to bring up Violentmonkey's install prompt. If Firefox downloads
   it instead, copy the script into a new script in the Violentmonkey dashboard
   and save it.
3. Open [YouTube Music](https://music.youtube.com/) in Firefox. If the mobile
   site offers to open the app or has no Lyrics tab, enable **Desktop site**
   in Firefox's menu and reload.
4. Play a song and open **Lyrics**. **Show original lyrics** switches scripts.

This runs on the website. The native YouTube Music app and Chrome on Android
are outside this version's scope. Live playback on a physical Android device
has yet to be verified.

## Desktop (Chrome)

Open `chrome://extensions`, enable **Developer mode**, and click
**Load unpacked**. Select the project folder containing `manifest.json`,
reload YouTube Music, then play a song and open **Lyrics**.

## How it works

Conversion runs locally on the lyrics already displayed by YouTube Music.
It uses no external lyrics service. Pronunciation is approximate and songs
need lyrics available in the player. The script targets YouTube Music's lyric
markup, which can change.

After editing the shared extension files, regenerate the mobile script with
`node scripts/build-mobile.mjs`.
