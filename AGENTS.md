<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Homepage sections live in src/components/home/ with sample data in data.ts; no backend yet, so the homepage stays static and fast to iterate.
- The KisanVault brand mark is the trademark vector in src/components/home/BrandMark.tsx (green circle + outlined seedling), coloured from the --brand-green / --brand-ink tokens; keep it as the logo and site icon instead of generating raster logo art.
