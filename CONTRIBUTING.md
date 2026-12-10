# Contributing

Thanks for helping.

## Run and test

```sh
npm install
npm run dev
npm run lint && npm run typecheck && npm test && npm run build
```

## Changing a state's rules

State facts live in `src/data/`. A change needs a source: link the state's statute or education department page in the pull request. If you find a mistake, an issue with the source is just as welcome.

## Pull requests

1. Fork the repo and branch from `main`.
2. Keep the change small and add a test for any change in `src/lib/` or `src/data/`.
3. Run the checks above, then open the pull request and say what changed and why.
