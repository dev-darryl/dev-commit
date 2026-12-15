# dev-commit

A guided Node.js CLI for a smooth git workflow. It handles formatting, branch protection, file selection, and commits with GitHub issue linking.

## Commands

```bash
dev format   # Format your changed files with Prettier and Black
dev commit   # Branch guard, pick files, link issues, and commit + push
```

## Features

- **Format**: Auto-formats web files with Prettier, Python with Black
- **Branch Guard**: Prevents commits to main/master
- **File Selection**: Pick specific changed files or format all
- **Secret Protection**: Blocks commits with .env, .pem, or .key files
- **Issue Linking**: Link commits to GitHub issues (#123)
- **Commit Preview**: See your message before pushing

## Requirements

- Node.js 18+
- Git
- GitHub CLI (`gh`) for issue linking (optional)

## Installation

```bash
npm install -g dev-commit
# or npm install in a project
```

## Usage

```bash
# Format your work
dev format

# Commit with guidance
dev commit
```

## Project Structure

- `bin/dev.js` - Entry point
- `src/prompt.js` - User interaction
- `src/git.js` - Git commands
- `src/format.js` - Prettier and Black
- `src/branch.js` - Branch handling
- `src/files.js` - File selection and secrets
- `src/issue.js` - GitHub issues
- `src/commit.js` - Commit building

## Built With AI Help

This project was built with assistance from an AI coding partner to teach clean code structure and best practices.

## License

MIT
