# Search and answer discovery for Dnyx Draft

## Page ownership

| Search intent | Primary page | What a visitor should find |
| --- | --- | --- |
| What is Dnyx Draft? Is it free? | draft.dnyxgroup.com | Open-source Markdown editor, MIT license, local storage and sharing limits |
| Online Markdown editor with live preview | app.draft.dnyxgroup.com | Immediate editing, Mermaid diagrams and KaTeX math |
| GitHub README generator | /readme-builder on the editor domain | Section-by-section README creation |
| SVG live preview | /svg-editor on the editor domain | Source editing and SVG download |
| Restore Markdown notes from ZIP | docs/workspace-guide.md | Recovery steps, supported archives and exclusions |

## Release checklist

1. Match repository description, release notes and both site descriptions to actual behavior. Use specific terms where they answer a question.
2. Update the visible FAQ before changing its generated FAQPage data. Keep WebApplication fields and llms.txt links consistent. Treat machine-readable descriptions as supplementary.
3. Check rendered titles, descriptions, social cards and canonicals. Only list supported language routes. Keep room, snapshot and API URLs out of sitemaps.
4. After both domains are live, verify robots.txt, sitemap.xml and llms.txt on each origin. Submit each sitemap to the corresponding verified search property.
5. Review indexing, relevant query impressions, clicks and referral traffic after four weeks. Compare with the prior four weeks. Check whether sample answers cite the correct source and describe network use accurately. Record missing data separately from zero traffic.

## Future package preparation

Keep private flags until publication is separately approved. Before publishing, confirm package scope ownership, exported entry points and type declarations, review the packed file list, include MIT and dependency notices, and test a clean install from the tarball. The GitHub release does not publish npm packages.
