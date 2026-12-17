# TaskMint pack opening, mobile fixes (v9)

Three changes for phones. Only `pack.html` and `album.html` changed. If you already moved the code into your app, copy these small parts.

## 1. Swiping on the pack scrolls the page (pack.html)

Before, a touch on the pack was caught by the Rive canvas, so the page could not scroll there.

- In the Rive setup, add `isTouchScrollEnabled: true` next to `autoplay` and `autoBind`.
- In the CSS, add: `.stage, .stage canvas.rive { touch-action: pan-y; }`

Taps on the cards still work (they use the click listener on the canvas).

## 2. Open button under the pack, no fixed bottom bar (pack.html)

Before, the Open panel was fixed to the bottom of the screen on phones, on top of the site's bottom menu.

- In the `@media (max-width:900px)` block, `.buy` is no longer `position: fixed`. It sits right under the pack.
- The pack is sized so the pack and the Open button fit on one screen together:
  `width: min(100%, calc((100svh - var(--tm-mobile-chrome)) * .8))` with `--tm-mobile-chrome: 300px`.
  Use `svh`, not `dvh`: `dvh` changes while the phone's address bar hides on scroll, which resizes the pack during the opening.
  This 300px is the top bar, the site's bottom menu, the Open panel and the gaps. If your top bar or bottom menu is taller or shorter, change this one number.
- `scroll-margin-top: 84px` on `.stage` is the height of the sticky top bar. Change it to match yours.
- When "Open pack" or "Open another" is tapped on a phone, the pack scrolls into view (function `showStage()`), so the user watches the opening without scrolling back up.

## 3. Album card viewer is smooth (album.html)

Before, moving a card in the viewer on a phone moved the page behind it and lagged.

- When a card is open, the page behind is locked (function `lockPage()`: class `lb-lock` on `<html>`, and the body is pinned in place for iOS Safari). Closing restores the scroll position.
- `touch-action: none` on the viewer, so the finger moves the card, not the page.
- The tilt is updated once per frame (`requestAnimationFrame`), with no CSS transition while the finger moves, and eases back when the finger is lifted.
- No `backdrop-filter` blur behind the card on phones. The blur over a full page of card images was the main cause of the lag.

## 4. Pack no longer flashes empty while scrolling (pack.html)

On iPhone the browser fires `resize` every time the address bar shows or hides. Each time, the Rive canvas was resized, which clears it, so the pack flashed empty and jumped during scrolling and the opening.

- The `fit()` function in `initRive()` now resizes the canvas only when its real pixel size changes.
- The stage size uses `svh` (see point 2), so it no longer changes when the address bar moves.

## Also fixed

- If the Rive library can't load, the HTML version of the pack is shown again. Before, the stage stayed empty, because `window.rive` pointed to the canvas with `id="rive"`.
