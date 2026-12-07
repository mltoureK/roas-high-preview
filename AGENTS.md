# ROAS HIGH website

- The landing page is served from the repository root. Edit the Play demo in `index.html`, `demo.js`, and `styles.css`. Keep the optional invitation walkthrough accessible separately from Play.
- The connection and support panels use the `#infrastructure` and `#support` markup in `index.html`, the responsive artwork in `assets/`, and the overlay rules in `studio-story.css`.
- Plan terms and prices come from the fallback plan markup in `index.html`. Edit pricing interactions in `studio-pricing.jsx` and rebuild the checked-in browser bundle `studio-pricing.bundle.js` when the component changes. Pricing styles are in `studio-pricing.css`; the panoramic background uses `connected-workspaces.css`.
- Work on `dev`. Review mobile changes on the [design-review GPT Site](https://roas-high-design-review.prettymonad32.chatgpt.site/). After approval, promote the approved version from dev to `main` for [GitHub Pages](https://mltourek.github.io/roas-high-preview/). The [production GPT Site](https://roas-high-workspace-preview.prettymonad32.chatgpt.site/) has its own deployment. Verify each requested production URL.
- Scope releases to the approved changes. Preserve unrelated work in `first-launch/`, `purchase-tracking/`, and other worktrees.
