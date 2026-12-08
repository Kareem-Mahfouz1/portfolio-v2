# Kareem Mahfouz - Flutter engineer portfolio

Static, single-page portfolio. No build step. Deploy it as-is to GitHub Pages.

## Local preview

```powershell
python -m http.server 8080
```

Open `http://localhost:8080`.

## Deploy to GitHub Pages

This repository includes a GitHub Actions workflow that publishes the static
site whenever you push to `main` (or start it manually from the Actions tab).

1. Push this folder to a GitHub repository on the `main` branch.
2. On GitHub, open **Settings > Pages** and set the build source to **GitHub
   Actions**.
3. Open the **Actions** tab and wait for **Deploy static site to GitHub Pages**
   to finish. GitHub will show the published URL in the deployment details and
   under **Settings > Pages**.

All asset paths are relative, so project pages work from a subpath. `.nojekyll`
keeps GitHub from running Jekyll over the folder.

### Custom domain

Add a file named `CNAME` containing your domain, then point a DNS `CNAME` record
at `<username>.github.io`.

## Stack

Hand-written HTML, CSS and vanilla JS. GSAP + ScrollTrigger load from jsDelivr
for the horizontal project pan, parallax, magnetic buttons and scroll progress.
Fonts are self-hosted. Images live in `assets/`.

Motion respects `prefers-reduced-motion`. Without JavaScript or GSAP the page
still renders and all content stays readable.
