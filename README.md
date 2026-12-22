# Lutao Dai — personal website

Hexo sources for https://lutaodai.github.io/. The customized Keep 3.3.0 theme is included in `themes/keep`; its license is retained. The public website and existing article URLs are unchanged.

## Edit, review, publish

1. Create a branch from `master` and edit articles in `source/_posts` or the theme.
2. Open a pull request targeting `master`. The **Build and validate** check builds the site and checks existing URLs, the feed, local links and rendered math. The workflow's **site-preview** artifact contains the generated website for review (download it and serve locally).
3. Review the diff and merge when satisfied. Only a push to `master` publishes; branch builds and pull requests never deploy. GitHub Pages must use **GitHub Actions** as its publishing source.

For this single-owner repository, merging the pull request is the owner's approval. A required second-person review would prevent the owner from merging their own contributions alone.

## Local preview

Install Node.js 22 and Pandoc, then run:

```sh
npm ci
npm run build
npm run check
npm run server
```

The repository is now the source of truth. Do not publish with the old Dropbox `.deploy_git` workflow or edit generated HTML. If using a local checkout, make source edits there and submit a pull request.

## Structure

- `source/_posts`: article Markdown. Filenames determine existing permalinks.
- `themes/keep`: customized theme, including the academic homepage.
- `scripts/atom-feed.js`: Atom feed at `/atom.xml`.
- `.github/workflows/pages.yml`: branch/PR checks and approved-branch deployment.

Credentials, node_modules, caches, generated output and local deployment history are excluded. Actions uses GitHub-provided short-lived credentials for Pages; no personal token is stored in the repository.

## Rollback

Revert a merged source change through another pull request. For migration rollback, the historical generated-site commits remain in Git history; switching Pages back to a dedicated branch containing the last generated deployment is possible without rewriting history.

## Publication and revision dates

The six legacy articles explicitly keep `updated` equal to `date`, as requested. They do not acquire a new date from a rebuild or this editorial pass. New posts created using the scaffold include `revision_tracking: git`: their revised date comes from the latest commit touching that article (never earlier than publication). Before the first commit, the explicit `updated` date is used. GitHub Actions checks out full history. A later content-edit commit advances the revised date automatically; rebuilding alone does not. Remove `revision_tracking` to manage an article's `updated` date manually.

Each new article should also have a one-sentence `description` for search and sharing. Use informative alt text for figures, and empty alt text for decorative images.
