# Singalong Lyrics

Sing along to Hindi and Korean songs on YouTube Music, even if you can't read
Devanagari or Hangul. Open the player's **Lyrics** tab and read the original
words in Latin letters.

| Original lyrics | Singalong Lyrics |
| --- | --- |
| मुझे प्यार है | mujhe pyaar hai |
| 사랑해 | saranghae |

Use **Show original lyrics** to switch back anytime. Conversion happens on your
device using lyrics already displayed by YouTube Music.

## Install on desktop Chrome

1. [Download the repository ZIP](https://github.com/aryaanay/singalong-lyrics/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Refresh [YouTube Music](https://music.youtube.com/), play a song, and open **Lyrics**.

## Install on Firefox for Android

1. Install [Violentmonkey for Firefox Android](https://addons.mozilla.org/en-US/android/addon/violentmonkey/).
2. Open the [raw userscript](https://raw.githubusercontent.com/aryaanay/singalong-lyrics/main/mobile/singalong-lyrics.user.js)
   to bring up its install prompt. If Firefox downloads it instead, paste its
   contents into a new script in the Violentmonkey dashboard and save it.
3. Open [YouTube Music](https://music.youtube.com/) in Firefox. If the site
   prompts you to open the native app or hides the Lyrics tab, enable **Desktop
   site** in Firefox and reload.
4. Play a song and open **Lyrics**.

## What to expect

This version covers Hindi and Korean and uses approximate pronunciation. It
requires a song with lyrics available in the web player. Changes to YouTube
Music's page structure may affect the display. The Spotify and native YouTube
Music apps are outside this release's scope.

Hindi and Korean conversion and the mobile bundle build were checked before
publication. Live YouTube Music playback on desktop and Android remains unverified.

## Development

After editing the shared extension files, regenerate the Android userscript
with `node scripts/build-mobile.mjs`.
