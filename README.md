# Family Tree Site

An interactive, pannable/zoomable family tree. Visitors can drag around,
search for a name, and tap any card to see that person's details in a
pop-up. Nobody can edit it from the website itself — the only way to
change it is by editing [data.js](data.js) and pushing to this repo,
which only you can do.

## Files

| File | Purpose |
|---|---|
| `data.js` | **The only file you edit.** All people, dates, bios, relationships. |
| `index.html` | Page structure. |
| `styles.css` | Visual design. |
| `app.js` | Renders the tree, pan/zoom, search, pop-ups. Read-only logic — no need to touch it. |

## Adding / editing people

Open `data.js`. Each person is one object in the `people` list, e.g.:

```js
{
  id: "p14",
  name: "Grace Rivera",
  birthYear: 2023,
  occupation: "",
  bio: "",
  photo: "",
  parentIds: ["p8", "p9"],
  spouseId: "",
},
```

- `id` must be unique and is never reused — pick the next free number.
- `parentIds` links a child to their parent(s) (use the parents' `id`s).
- `spouseId` links a married/partnered couple.
- Leave `deathYear` out entirely for someone still living.
- `photo` can be a link to an image (e.g. one you upload to this same repo
  under an `images/` folder and reference as `"images/grace.jpg"`). Leave
  it as `""` to show initials instead.

Save the file, then:

```powershell
git add data.js
git commit -m "Add Grace Rivera"
git push
```

The live site updates automatically within a minute or two.

## Hosting on GitHub Pages (one-time setup)

1. Push this project to your GitHub repository (see commands below).
2. On GitHub, go to the repo's **Settings → Pages**.
3. Under "Build and deployment", set **Source** to "Deploy from a branch",
   branch `main`, folder `/ (root)`. Save.
4. After a minute, your site will be live at:
   `https://<your-username>.github.io/<repo-name>/`

## Pushing this project for the first time

```powershell
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

(Replace the URL with your actual repo's URL.)

## Notes on privacy

The hosted site will show whatever you put in `data.js` to anyone who has
the link — GitHub Pages on a free account only publishes from a **public**
repo, and the published site itself isn't access-controlled (it's just
unlisted — not linked from anywhere, so only people you share the URL
with would find it). If you want real access control, either:
- upgrade to GitHub Pro/Team, which lets you publish Pages from a
  **private** repo (still just "anyone with the link", but the source
  code and commit history stay private), or
- ask me to add a simple shared-password gate in front of the site
  later — easy to add if you want it.
