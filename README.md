# kellyshao.com

My portfolio, built with React, Vite and TailwindCSS.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
```

## Deploy

Every push to `main` runs [the deploy workflow](.github/workflows/deploy.yml),
which builds to `dist/` and publishes it to GitHub Pages at kellyshao.com.
`npm run build` does the same build locally.

## Editing content

All copy lives in [`src/data/content.js`](src/data/content.js): profile, skills,
projects and social links. Add a project by appending an object to `recentWork`
or `studentWork`, drop its image in `public/images/work/`, and reference it as
`images/work/<file>`. Projects without an `image` render an icon placeholder card.

## Past versions

- [portfolio-og](https://github.com/keshao728/portfolio-og): the original static
  HTML/jQuery site (2022 to 2025)
- [portfolio-2026](https://github.com/keshao728/portfolio-2026): this React site
  before the 3D redesign
