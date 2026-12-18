# webFindMe

**[Open webFindMe](https://peterkuo.github.io/webFindMe/)** · [Standalone HTML](https://peterkuo.github.io/webFindMe/offline.html)

A pocket compass for meeting up on iPhone, iPad, Android phones and tablets. Share a fixed point and let the other person see how far away it is. A desktop browser can read codes and calculate distance if it has access to location. No account or map service is needed.

## Meeting up

1. Choose **Share location** and allow location access. Check the time and accuracy. Send the QR screenshot, copy the code, or use the system share sheet where available. Send a new point if you move.
2. Scan the QR with your phone camera or open the shared HTTPS link. No installation is needed. Alternatively, choose **Find location** and select a QR photo or paste the code. Decimal latitude and longitude separated by a comma also work. Start finding and allow location and compass access.
3. Hold the device flat. The red needle points toward the shared location. Without a compass the dial stays north-up, so align the top edge with north. The initial screen is illustrative. Stop to clear the session.

Only the finder's own position updates. The displayed distance is a straight line. It ignores obstacles, rooms and floors. The time beside the shared point comes from the sender's device. Accuracy is approximate. When the two error circles overlap, the needle disappears. Check your surroundings and the signal. Keep the page visible. Indoors, metal, sensor calibration and magnetic declination can affect the readings.

## Privacy and offline use

Location is requested on an action. The app processes photos and coordinates locally and stores only a manual language preference. There is no analytics script. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) logs visitor IP addresses for security. On hosted HTTPS pages the point, accuracy and time are in the URL fragment. Anyone with the link, code or image can read and forward the location. Copies in messages, clipboard and history may remain. The link has no expiry or revocation. Share privately.

On localhost and in a standalone file the QR contains a webFindMe code. The recipient needs their own copy. Use a screenshot or paste the text. Exchange requires a separate channel. The app cannot update someone else's location without a new point.

- **iPhone and iPad** — In Safari use Share → Add to Home Screen → Add.
- **Android phones and tablets** — In Chrome use ⋮ → Install or Add to Home screen, then follow the prompts.
- Launch once online and allow caching to finish. For a self-contained copy press **Ctrl+S** or **⌘S**, or choose **? → Download offline HTML**. Open the file with JavaScript enabled. Download again for updates. Location needs device support and permission. Some local file viewers block scripts or location. Use HTTPS if needed.

Choose from 18 languages with the globe menu. An explicit URL language overrides the saved selection for the visit. Automatic uses the first browser language and falls back to English.

## Development

Use Node.js 22.15+ or 24+ and Git. No package installation is required. Run from the repository root.

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 4288
```

Open the [local preview](http://127.0.0.1:4288/). Use a fresh port for uncached development. In another terminal run `node tools/demo.mjs` and open its printed URL to simulate walking toward Taipei 101 without using location services. This loopback-only server uses the portable build with a visible simulation label. To regenerate the home screen icons run `node tools/icons.mjs`.

Rebuild and commit `offline.html` with source changes. After release authorization and confirmation of the remote, run `node tools/publish.mjs` on a clean main branch. Verify the deployed Pages site separately. GitHub Pages serves the root of `main` at [webFindMe](https://peterkuo.github.io/webFindMe/).

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License and third-party notices](LICENSE) · [Sources](docs/RIGHTS.md) · [Handoff](docs/HANDOFF.md)
