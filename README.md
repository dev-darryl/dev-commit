# dev-commit

A guided command-line tool for clean Git work: safe branches, formatting,
consistent commit messages and linked GitHub issues.

## Why I built it

I kept struggling with my commits and forgetting to switch branches, so I built
a tool that walks me through it. I built it with AI help.

## Requirements

- Node.js 18 or newer, and Git
- [GitHub CLI](https://cli.github.com), signed in with `gh auth login`, for issues
- Black, only if you want Python files formatted

## Install

```sh
npm install -g dev-commit
```

## Use

```sh
dev format   # format your changed files
dev commit   # branch, files, format, issue, message, push
```

## What `dev commit` does

1. Stops you committing on `main` or `master`
2. Lets you pick files, and blocks `.env`, `.pem` and `.key` files
3. Formats the files you picked
4. Links an existing GitHub issue or creates one
5. Builds a message like `fix(auth): stop crash on empty email (#12)`
6. Shows a preview, then commits and pushes

## Limits

- It only protects `main` when you commit through it.
- Formatting applies to the whole of each picked file.
