# Meetup compass

**[Open Meetup compass](https://peterkuo.github.io/find-me/)** · [Standalone HTML](https://peterkuo.github.io/find-me/offline.html) · [Browse all apps](https://peterkuo.github.io/webApps/)

Browser tabs check for a newer release each time you open or reload the page. Installed apps keep a separate cached version. Use **? → Check for updates and install** inside the installed app to upgrade it. The new version takes effect on the next launch. Clearing site data removes the installed copy. Save the offline HTML first to keep this version. Saved files never update themselves.

A pocket compass for meeting up on iPhone, iPad, Android phones and tablets. Share a fixed point and let the other person see how far away it is. A desktop browser can read codes and calculate distance if it has access to location. No account or map service is needed.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/find-me/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Meeting up

1. Choose **Share location** to either **Use current location** (allow location access, check time and accuracy) or **set a meeting point** in advance by pasting decimal coordinates or a full map link (Google Maps, Apple Maps, OpenStreetMap, or `geo:`). Add an optional place name (up to 40 characters), then send the QR screenshot, copy the code, or use the system share sheet. Shortened map links (such as `maps.app.goo.gl`) cannot be expanded offline; long-press the spot in Google Maps to copy coordinates or paste the full URL.
2. Choose **Find location → Scan QR code**. Allow the camera and center the other screen's code in the frame. On recognition the camera closes. Check the point, place name, and time, then tap **Start finding** and allow location and compass access. You can also open a shared link, select a QR photo, or paste a code, full map link, or decimal coordinates.
3. Hold the screen facing you at a comfortable angle. The orange arrow points from your current position to the shared point. Turn until it points up to face that direction. The letters on the rim show the cardinal directions. Stop to clear the session.

Tap the dial to enable the compass without sharing your location. If the browser already supplies headings, the rim responds immediately. Sharing and finding can also request orientation access. The QR code stays still while the rim turns. Without reliable direction readings the letters and arrow disappear. You can still share a point or check the distance. Magnetic interference, steep tilt and sensor limitations can affect the heading.

For manual entry, type latitude followed by longitude, for example `25.0330, 121.5654`. While editing on a phone, the scanner controls give way to the input field. Use the arrow beside the field or the keyboard's Go key to start.

Only the finder's own position updates. The displayed distance is a straight line. It ignores obstacles, rooms and floors. The time beside the shared point comes from the sender's device. Accuracy is approximate. When the two error circles overlap, the needle disappears. Check your surroundings and the signal. Keep the page visible. Indoors, metal, sensor calibration and magnetic declination can affect the readings.

## Privacy and offline use

Location is requested on an action. The scanner prefers the rear camera, requests no microphone access and processes video frames locally. It stops on recognition, Back, Help or switching away. The app processes photos and coordinates locally and stores only a manual language preference.  [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) logs visitor IP addresses for security. On hosted HTTPS pages the point, accuracy and time are in the URL fragment. Anyone with the link, code or image can read and forward the location. Copies in messages, clipboard and history may remain. The link has no expiry or revocation. Share privately.

On localhost and in a standalone file the QR contains a find-me code. The recipient needs their own copy. The in-app scanner can read this code or a shared HTTPS location QR without opening the URL. The app cannot update someone else's location without a new point.

For offline scanning, load the updated app on both devices while online, in the browser or home screen app you intend to use. Verify that both reopen without a connection. Have one device display its location QR and scan it **inside find-me** on the other. No photo or network connection is needed for decoding. The devices still need location fixes. If camera access is blocked, choose a saved photo or type the coordinates.

- **iPhone and iPad** — In Safari use Share → Add to Home Screen → Add.
- **Android phones and tablets** — In Chrome use ⋮ → Install or Add to Home screen, then follow the prompts.
- Launch once online and allow caching to finish. For a self-contained copy press **Ctrl+S** or **⌘S**, or choose **? → Download offline HTML**. Open the file with JavaScript enabled. Download again for updates. Location needs device support and permission. Some local file viewers block scripts, camera access or location. Use HTTPS if needed.

Choose from 18 languages with the globe menu. An explicit URL language overrides the saved selection for the visit. Automatic uses the first browser language and falls back to English.

## Development

The suggested Home Screen name follows the current interface language. Run `node tools/offline.mjs` after editing `tools/directory-names.json` or the base manifest. Keep `home-names.js`, all 18 manifests and the offline HTML together.

Use Node.js 22.15+ or 24+ and Git. No package installation is required. Run from the repository root.

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4293
```

Open the [local preview](http://127.0.0.1:4293/). Use a fresh port for uncached development. In another terminal run `node tools/demo.mjs` and open its printed URL to simulate walking toward Taipei 101 without using location services. Tap the dial on the demo home screen or start finding to simulate turning a tilted phone. To test the scanner without a real camera, run `node tools/demo.mjs 4292 --camera` and choose **Find location → Scan QR code** in the [local simulator](http://127.0.0.1:4292/?lang=en). A synthetic frame presents a test QR after three seconds. Both simulations run on loopback with the portable build and a visible label. To regenerate the home screen icons run `node tools/icons.mjs`.

Rebuild and commit `offline.html` with source changes. After release authorization and confirmation of the remote, run `node tools/publish.mjs` on a clean main branch. Verify the deployed Pages site separately. GitHub Pages serves the root of `main` at [find-me](https://peterkuo.github.io/find-me/).

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License and third-party notices](LICENSE) · [Sources](docs/RIGHTS.md) · [Handoff](docs/HANDOFF.md)

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Older builds are fixed and do not get updates. For a confirmed release, run `node tools/publish.mjs` on a clean main branch after verifying the previous deployment. The publisher archives that release before incrementing the version. See [handoff](docs/HISTORY.md).
