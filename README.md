# Falcon Devs

## Deploy on Vercel

Import [HNU-Falcon-Devs/CTF_WEB](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2FHNU-Falcon-Devs%2FCTF_WEB) from GitHub. Keep the repository root as the project root, use the Other preset and leave the build command empty. The included vercel.json serves public directly. No dependencies or environment variables are required.

## Local preview

Run from the project directory with Python 3

    python -m http.server 8017 --bind 127.0.0.1 --directory public

Open http://127.0.0.1:8017/ in your browser. Opening index.html directly can block JSON loading.

Edit public/site.json and refresh. Keep the seven navigation entries in their original order. Members use [name, role, bio]. Results use [place, event, year]. Set the summary stats separately. Each blog post needs a unique URL-friendly slug other than "all". Blank social links stay hidden. Use full HTTPS addresses. Replace the example email, roster, competition results and sample articles before launch.

Tap the eagle to start the 4.16-second animation with eagle.mp3. Finishing or skipping it sets a sessionStorage flag so refreshes in this tab go straight to the site. A fresh tab session starts over. Set autoIntro to false to disable the entry screen and intro. Reduced motion preferences also bypass both. Set introSound to a local MP3, WAV, M4A or OGG filename in public to swap the audio. Volume ranges from 0 to 1.

Only the contents of public are needed for static hosting. Everything in site.json is public. Keep private information out of it.
