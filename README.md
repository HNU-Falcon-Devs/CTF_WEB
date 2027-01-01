<div align="center">
  <img src="public/logo.png" alt="Society of Young Computer Professionals, Holy Name University" width="112">
  <h1>Falcon Devs</h1>
  <p>Organization portfolio with projects, member profiles, competition results and a JSON blog.</p>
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

## Update the Blog gallery

In [public/blog.json](public/blog.json), find `img1` through `img10` under `images`. To swap the first picture, put `img1.jpg` in `public/blog/` and edit the matching entry:

```json
"img1": {
  "image": "blog/img1.jpg",
  "alt": "The team at the campus showcase"
}
```

Use the actual filename and extension. Replacing an existing file with the same name and format keeps its path unchanged. Entries appear in file order. Add `img11` to extend the gallery or set `published` to `false` inside an entry to hide it. The mosaic repeats every ten pictures. Use landscape images for slots 1, 7 and 10 and a portrait for slot 9. Move an image to another frame by swapping its path and alt text.

## Update the site

Edit [public/site.json](public/site.json), save it, and refresh the preview. Everything in this file is public.

| To update | Edit | Format |
| --- | --- | --- |
| Team identity | `name`, `tagline`, `prompt` | Plain text |
| Mouse hover | `hoverEffect` | Use `binary` for 0s and 1s, `hex` for hexadecimal, or `off` to disable. Reduced motion skips this effect. |
| Navigation | `nav` | Keep all six labels (Blog is inserted automatically) in their current order |
| Categories | `about.disciplineTitle`, `about.disciplines` | Each entry has a name, description, and icon. Choose `lock`, `web`, `bug`, `eye`, `search`, `chip`, `image`, `phone`, or `board` |
| Recruitment | `join.skills`, `join.benefits`, `join.applyUrl` | Use [title, description] pairs for requirements and strings for benefits. Leave the application URL blank to show just the contact links, or supply an HTTPS form link. |
| Team profiles | `team.members` | One profile object per member, in display order |
| Competition history | `achievements.results` | One object per event. See the example below |
| Event table | `achievements.columns` | Rank, event name, year and points labels |
| Contact details | `join.email`, `join.links` | Use full HTTPS links. Leave unused links blank |
| Footer | `footer`, `legal`, `status` | Policy text and team status |

### Add a competition

Add a result to `achievements.results` in [public/site.json](public/site.json).

```json
{ "place": 1, "name": "Skyline CTF", "year": 2026, "points": null, "url": "" }
```

Set `place` to the team rank. Leave `points` as `null` to sum member scores matching the event name and year (for example `Skyline CTF 2026`). Missing scores display a dash. Enter a number, including zero, to use the official team score instead. An optional HTTPS URL links the event name.

### Add a team member

In `team.members[].events[]`, set `"individualPlace": 12` to display #12. Leave it null for an unknown rank. Points and team placement never determine the individual rank. Both tables sort by rank, then newest year, with unranked entries last.

Copy a profile inside `team.members` in [public/site.json](public/site.json). Separate profiles with commas. Change `team.text` when the sample roster has been replaced.

```json
{
  "name": "Kestrel",
  "events": [
    { "name": "Skyline CTF 2026", "points": 1250 },
    { "name": "Summit CTF 2026", "points": 850 }
  ],
  "photo": "avatars/kestrel.svg",
  "role": "Captain",
  "bio": "I build web challenges and coordinate our competition weekends.",
  "socials": {
    "GitHub": "https://github.com/YOUR_HANDLE",
    "LinkedIn": "https://www.linkedin.com/in/YOUR_HANDLE/",
    "Website": ""
  }
}
```

- Place a square photo in [public/avatars](public/avatars) and set `photo` to its local path, such as `avatars/kestrel.webp`. Empty or missing images show initials. The included pixel avatars are available to reuse.
- Use the exact names from `about.disciplines` for skill icons. The first skill receives a star. Any role label works.
- Tap anywhere on a member card to open the bio and scores. Social links open separately. Add one entry per competition to that member's `events` array. Use numbers without quotes for points. The site adds them automatically, so the example above totals 2,100. Use `[]` for a new member with no events. Team rank is entered separately.
- Each key in `socials` becomes a link label. Use full HTTPS URLs. Blank links stay hidden. The sample profiles link to the team organization.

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
| `about`, `team`, `achievements`, `projects`, `blog`, `join`, `contact` | Show the corresponding section in the terminal |
| `home` | Close the terminal and return to the homepage |
| `clear` | Clear the terminal history |
| `exit` | Close the terminal |

## Deploy on Vercel

Before publishing, verify the roster, results, and contact address `falcondevs@gmail.com`. Review the social links and footer policies.

1. [Import HNU-Falcon-Devs/falconDevsWebsite into Vercel](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2FHNU-Falcon-Devs%2FfalconDevsWebsite).
2. Keep the repository root as the project root. Select **Other** for the framework preset and leave the build command empty.
3. Confirm the output directory is `public`, as configured in [vercel.json](vercel.json). No environment variables are required.
4. Deploy and open the deployment URL in a fresh tab. Test the eagle, audio, homepage fade, and the contact link.

The Jersey 10 font is distributed with its [SIL Open Font License](public/OFL.txt).

## Organization achievements and projects

Edit `public/site.json`. In `achievements.filters`, keep All first and Others last. Categories outside the middle labels appear under Others. Use the following examples only for real records.

For `achievements.results`, set a numeric `place` for ranked events or a text `result` for recognition. Optional `prize` includes the currency. Put public files inside `public/` and use relative paths. Only share photos and certificates you have permission to publish.

```json
{
  "name": "Campus Demo Day",
  "year": 2026,
  "category": "Startup",
  "result": "Finalist",
  "description": "Presented our prototype.",
  "prize": "PHP 5,000",
  "certificates": ["media/certificate.pdf"],
  "photos": ["media/demo.jpg"]
}
```

Add a matching entry to each participant’s `events`. The name must match the event name plus year. Individual points and place are optional. Set `individualPlace` for a personal rank and `achievements.results[].place` for the team rank. Use the member’s `awards` array for standalone award names.

```json
{"name":"Campus Demo Day 2026","role":"Presenter","contribution":"Led the live demo","award":"Best Speaker"}
```

Add entries to `projects.items`. Exact member names link the project to their profiles.

```json
{"name":"Campus App","category":"Mobile Development","description":"A student timetable.","url":"","linkLabel":"View project","members":["Member name"]}
```
