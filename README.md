<div align="center">
  <img src="public/logo.svg" alt="" width="76">
  <h1>Falcon Devs</h1>
  <p>CTF team website with a pixel-art eagle, competition results, and team writeups.</p>
  <a href="public/site.json">Edit site content</a> ·
  <a href="#local-preview">Local preview</a> ·
  <a href="#deploy-on-vercel">Deploy on Vercel</a>
</div>

## How it works

Tap the floating eagle to hear its cry and watch it break into a swarm of purple pixels. The pixels form the Falcon Devs logo, then fade into the homepage.

The site uses HTML, CSS, JavaScript, and Canvas. It loads content from [public/site.json](public/site.json) and serves the font, logo, and audio locally. There are no packages to install, build steps, or database credentials.

## Local preview

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8017 --bind 127.0.0.1 --directory public
```

Open [localhost on port 8017](http://127.0.0.1:8017/). Use the server because opening `index.html` directly can prevent the browser from loading the JSON file. Press Ctrl+C to stop the server.

## Update the site

Edit [public/site.json](public/site.json), save it, and refresh the preview. Everything in this file is public.

| To update | Edit | Format |
| --- | --- | --- |
| Team identity | `name`, `tagline`, `prompt` | Plain text |
| Navigation | `nav` | Keep all seven labels in their current order |
| Disciplines | `about.disciplineTitle`, `about.disciplines` | Each entry has a name, description, and icon. Choose `lock`, `web`, `bug`, `eye`, `search`, or `chip` |
| Recruitment | `join.skills` | List of short labels |
| Team profiles | `team.members` | One `["Handle", "Role", "Bio"]` per member |
| Competition history | `achievements.results` | One `["Place", "Event", "Year"]` per result |
| Hall of Fame totals | `achievements.stats` | Update totals separately when results change |
| Articles | `blog.posts` | The first three entries appear on the homepage |
| Contact details | `contact.email`, `contact.links` | Use full HTTPS links. Leave unused links blank |
| Footer | `legal`, `status` | Policy text and team status |

### Publish a writeup

Add an object like this to the beginning of `blog.posts`. Separate adjacent objects with a comma.

```json
{
  "slug": "packet-trail",
  "title": "Following the packet trail",
  "tag": "Forensics",
  "body": "We started with the capture timeline.\n\nA recurring request gave us our first clue."
}
```

Use a unique, URL-friendly slug. The example opens at `/#blog/packet-trail`. The slug `all` is reserved for the [post archive](http://127.0.0.1:8017/#blog/all) in the local preview. Use `\n\n` between paragraphs.

Check the JSON syntax before committing.

```sh
python -m json.tool public/site.json
```

## Intro and accessibility

- **Replay** — Finishing or skipping the intro sets `falcon.introSeen` in session storage. Refreshing the same tab goes straight to the site. Open the URL in a fresh tab session to test the intro again.
- **Motion** — Visitors who prefer reduced motion bypass the intro. The binary rain also stays still when reduced motion is enabled. Set `autoIntro` to `false` to bypass the intro for everyone.
- **Audio** — Set `volume` between `0` and `1`. To change the call, place an MP3, WAV, M4A, or OGG file in `public/` and set `introSound` to its filename. Use letters, numbers, hyphens, or underscores in the base name. The animation timing matches the included 4.16-second clip.

## Terminal

Open **Terminal** and type `help` to list commands. The terminal reads site content and has no shell access.

| Command | Action |
| --- | --- |
| `about`, `team`, `achievements`, `blog`, `join`, `contact` | Show the corresponding section in the terminal |
| `home` | Close the terminal and return to the homepage |
| `clear` | Clear the terminal history |
| `exit` | Close the terminal |

## Deploy on Vercel

Before publishing, replace the sample roster, results, writeups, and `team@example.com`. Review the social links and footer policies.

1. [Import HNU-Falcon-Devs/CTF_WEB into Vercel](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2FHNU-Falcon-Devs%2FCTF_WEB).
2. Keep the repository root as the project root. Select **Other** for the framework preset and leave the build command empty.
3. Confirm the output directory is `public`, as configured in [vercel.json](vercel.json). No environment variables are required.
4. Deploy and open the deployment URL in a fresh tab. Test the eagle, audio, homepage fade, and a writeup link.

The Jersey 10 font is distributed with its [SIL Open Font License](public/OFL.txt).
