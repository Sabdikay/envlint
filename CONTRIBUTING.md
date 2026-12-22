# Contributing to envlint

Thanks for considering contributing to `envlint`!

## Development Setup

Requirements: Node.js 18+. No `npm install` needed because `envlint` has zero dependencies.

```bash
npm test
npm run lint:self
```

## Good First Issues

- Add new high-signal secret detection rules in `src/secret-scanner.js` with unit tests in `test/envlint.test.js`
- Add `.gitignore` pattern support when walking directories
- Add `--format sarif` output for GitHub Code Scanning
- Add `.envlintrc.json` config file support for custom ignore paths and rules

## Pull Request Checklist

1. Keep runtime dependencies at zero.
2. Add or update unit tests in `test/envlint.test.js`.
3. Never commit real credentials — use synthetic strings or `envlint-ignore`.
4. Ensure both `npm test` and `npm run lint:self` exit with code `0`.
