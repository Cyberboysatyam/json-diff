# JSON Diff Workspace

A browser-only diff for comparing JSON API responses, fixtures and configuration files. Paste two values, select **Compare JSON**, and filter additions, removals or replacements. **Load example** gives a quick demo. **Ctrl/⌘ + Enter** runs the comparison.

## Use it

Download or clone the repository and open `index.html` in a current browser. There is no server, build step, package install, account, storage or network request. GitHub Pages can serve the same file if enabled.

- Objects compare by key, so key ordering does not produce noise.
- Arrays compare by index. Inserting at the start can show several changes rather than one move.
- Paths use JSON Pointer escaping. The root has an empty path in the report.
- The downloadable report contains original data values. Review it before sharing; it is a report, not JSON Patch.
- Limits per input: 250,000 characters, 50,000 nodes and 100 levels. Paths are limited to 2,048 characters. The report stops at 1,500 changes and explicitly flags truncation.
- Parsing uses JavaScript numbers, so identifiers requiring exact precision should be encoded as strings. JSON duplicate keys use last-key-wins parsing.

## Test

Run `node --test test.cjs`. The test suite loads the same JavaScript engine embedded in `index.html`. For a manual smoke test, open the page, load the example, check for five changes, filter by Removed, and download the report.

