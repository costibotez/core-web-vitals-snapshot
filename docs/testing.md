# Verification guide

## Automated checks

Run with Node.js 24:

```bash
npm ci
npm test
npm run build
npm run test:build
```

GitHub Actions runs the same commands for pull requests and pushes to main. The build checks verify that the manifest's entry points and icons exist, the measurement script is classic JavaScript and the requested permissions remain minimal.

## Browser smoke test before publishing

1. Open chrome://extensions, enable Developer mode and load the generated dist directory.
2. Open a normal HTTPS page, click the extension and verify that the popup loads without console errors.
3. Verify the measurement status progresses, the result card renders and the options page can save settings.
4. With a configured CrUX key, check a site with field data and one without. The headline must use field status when present and fall back to live measurements otherwise.
5. Check offline/no-key behavior, a page that cannot be scripted (such as chrome://extensions), and repeat a check to validate history and cache behavior.

The automated artifact checks do not replace a real-browser interaction test. Do not publish new extension builds before these smoke tests pass.
