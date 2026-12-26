# photodolly

One photo goes in, a short MP4 or looping GIF with a camera move comes out. All of it runs in the browser.

Read `CONTRACT.md` first: it lists the files, what every module takes and returns, and the rules for the page.

- Plain ES modules, no build step, no dependencies besides `vendor/` and ONNX Runtime Web from jsDelivr.
- `node --test` runs the tests. They can't see the picture: after changing `scene.js`, `relief.js` or `moves.js`, serve the folder and look at all six moves on the three sample photos, at 100% and 160% strength.
- The page is in 21 languages in `words.js`, and the README in `docs/readme/`. Change all of them together. Button names inside messages must match the buttons.
- Interface English is plain and short. No exclamation marks, no em dashes.
