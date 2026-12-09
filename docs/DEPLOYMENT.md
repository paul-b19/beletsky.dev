# GitHub Pages production runbook

## Before enabling Pages

1. Review the workflow hardening on the feature branch, then make `paul-b19/beletsky.dev` public after owner approval. Free GitHub Pages uses a public repository. Confirm the repository's default Actions token is read-only and keep write tokens and secrets unavailable to fork pull requests.
2. Protect `main` before merging the approved implementation. Require pull requests and passing CI checks, and block force pushes and branch deletion.
3. In repository **Settings → Pages**, select **GitHub Actions** as the publishing source. In **Settings → Environments → github-pages**, restrict deployments to the exact branch `main` and leave tags ineligible. Verify these restrictions before any dispatch. For a solo repository, the owner controls the initial deployment through manual dispatch.
4. Back up current DNS records and hosting settings. Confirm the authoritative DNS provider and keep the current host available for rollback. Verify domain ownership in the owner's GitHub account under **Settings → Pages** using the exact TXT record GitHub provides. Keep that record in place.

## Approved production cutover

1. Coordinate the Pages custom domain and DNS cutover. Set the custom domain to `beletsky.dev` in repository Pages settings. Apply the current GitHub Pages DNS records at the authoritative provider and preserve unrelated records, including mail and domain verification. Keep the existing host available until verification is complete.
2. From **Actions → Deploy beletsky.dev → Run workflow**, select `main` and dispatch only after production approval. The workflow uses Node 24 and `npm ci`. It runs Astro checks, unit tests, the production build and Playwright checks before uploading `dist/`. The build uses `SITE_ORIGIN=https://beletsky.dev`, `SITE_BASE=/` and `SITE_PREVIEW=false`.
3. Check the deployment status, DNS, and certificate. Enable **Enforce HTTPS** when available. Verify the intended apex and `www` behavior, both locale routes, asset and font loads, canonical URLs, hreflang, sitemap and robots.txt. Confirm production pages are indexable. Retire the old host only after verification and the rollback window.

The workflow permits one production deployment at a time. Only the deployment job has `pages: write` and `id-token: write`. GitHub supplies the job token and OIDC identity. No personal access token or external hosting credential is required. Automatic deployment is a separate decision.

## Rollback

Restore the prior web DNS records and old hosting configuration if a cutover fails. Adjust the Pages custom-domain setting as needed, retain the verification TXT and mail records, and allow for DNS caching. For an application regression after cutover, revert the regression on `main` through the usual review process and manually dispatch the known-good build.

- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Deployment environments and branch restrictions](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)
- [Managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [Verifying the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
- [Enforcing HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
