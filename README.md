TaskMint landing page v6

Live demo: https://timirna.github.io/taskmint-demo/
Cash Spin page: https://timirna.github.io/taskmint-demo/spin.html (spin.html?win=50 always lands on a chosen reward)

This is a design preview. Search engines are asked not to index it (robots.txt and a noindex meta tag).

## Log in, Register and Forgot password pop-ups

Files: assets/popups/popups.js and assets/popups/popups.css (the script loads the CSS itself).
They open from any link to /login, /register or #signup, from data-auth="login|register|forgot", from the URL hashes #login, #register and #forgot, or from code with TaskMintAuth.open('login').
All texts are in the TEXT object at the top of popups.js for translation. Connect the forms to your existing login, register, reset and Google sign-in in onSubmit() and onGoogle(), marked "CONNECT HERE".

## Credits

Spin page coin: "CC0 - Gold Coin Blank" by plaggy on Sketchfab (https://sketchfab.com/3d-models/cc0-gold-coin-blank-79453f714c0e46ce98fdb4f145e06462), TaskMint mark added.

Payout logos (PayPal, Amazon, Litecoin, Roblox, Adidas, Nike, Zalando, Apple, Steam, Google Play, Netflix, MediaMarkt): Simple Icons (https://simpleicons.org, CC0). The brand names and logos belong to their owners.
