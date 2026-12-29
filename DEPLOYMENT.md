# SCB Homes website: how it works

- Live address: https://scbhomesinc.com, hosted on Netlify.
- Pushing to the `main` branch on GitHub updates the live site. Work on another branch until you are ready.
- Only the `scb-homes-site/` folder is public. This file and `tools/` are not.

## Change something

1. Page text is in `tools/pages.mjs`. Layout, menu, footer and the estimate form are in `tools/build.mjs`.
2. Your own details go in `tools/site-info.json`: public email, licence, insurance, WCB, price ranges, photos and reviews. Real details only. Anything left empty stays off the site.
3. Run this from the project folder:

       node tools/build.mjs

   Don't edit the `.html` files directly. The next build overwrites them.

Photos go in `scb-homes-site/assets/`, then in `site-info.json`:

    "photos": [{ "src": "/assets/kitchen.jpg", "alt": "Basement suite kitchen in Mill Woods", "width": 1600, "height": 1200 }]
    "reviews": [{ "text": "The customer's exact words", "name": "Name they agreed to show", "source": "Google" }]

## Forms and leads

There are two Netlify forms: `estimate` (step by step) and `contact`. Every request is saved in Netlify under **Forms**.
Set the email notification to **any form**. An alert set up only for `contact` will not send estimate requests.
Send one test through each form after every change to them.

## Undo a bad update

In Netlify, open **Deploys**, pick the last good one and choose **Publish deploy**.
