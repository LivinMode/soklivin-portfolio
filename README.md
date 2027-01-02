# Chhay Soklivin（チャイ・ソクリヴィン）| Portfolio

Portfolio website in Japanese and English, with a 3D scene and a small game.

**Built with:** SvelteKit, TypeScript, Three.js, ESLint, Prettier, Cloudflare Workers

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.17 or newer.

```sh
npm install
npm run dev -- --open
```

## Change the content

Links, skills, projects and all the words are in `src/lib/content.ts`.

### Add a project

1. Put a wide picture (16:9) in `static/images`.
2. In `src/lib/content.ts`, copy the example block above `projects` and paste it at the end of the list.
3. Change the words. `stack` is the list of technologies shown on the card.

The page arranges itself: three projects in a row, and the last row sits in the middle.

| Folder               | What is inside                                  |
| -------------------- | ----------------------------------------------- |
| `src/routes`         | The page                                        |
| `src/lib/components` | One file per section, the navbar and the loader |
| `src/lib/scene`      | The 3D world and the lantern physics            |
| `src/lib/game`       | The game                                        |
| `static`             | Photos, 3D models and game pictures             |

## Check the code

```sh
npm run format   # Prettier tidies the code
npm run lint     # Prettier and ESLint
npm run check    # TypeScript
npm run build    # makes the final site in build/
```

## Put it on GitHub

1. Create an empty repository at <https://github.com/new> called `soklivin-portfolio`. Don't add a README.
2. In this folder, run:

```sh
git init -b main
git add .
git commit -m "Set up portfolio"
git remote add origin https://github.com/YOUR-USERNAME/soklivin-portfolio.git
git push -u origin main
```

### Working with Issues and pull requests

For each change, create an Issue on GitHub (for example #1 "Add GitHub link"), then:

```sh
git switch -c add-github-link
# edit the files, then:
npm run format
git add .
git commit -m "Add GitHub link"
git push -u origin add-github-link
```

Open the pull request on GitHub, write `Closes #1` in its description, and merge it.
Afterwards, go back to main with `git switch main` and `git pull`.

## Put it online with Cloudflare Workers

1. Create a free account at <https://dash.cloudflare.com/sign-up>.
2. Run:

```sh
npx wrangler login
npm run deploy
```

The command prints your public address, like `https://soklivin-portfolio.YOUR-SUBDOMAIN.workers.dev`.

### Deploy automatically after every merge

In the Cloudflare dashboard, open the `soklivin-portfolio` Worker, then **Settings → Builds → Connect**,
and choose the GitHub repository. Use these settings:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
