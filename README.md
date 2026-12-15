# dev-commit

A command-line tool for a structured Git workflow. Guides you through formatting, branch selection, file staging, and commit creation with GitHub issue linking.

## Commands

```bash
dev format   # Format changed files (Prettier for web, Black for Python)
dev commit   # Branch check, select files, create message, and push
```

## Features

- **Code Formatting**: Automatically formats web files (JS, TS, JSON, CSS, HTML, Markdown) with Prettier and Python files with Black
- **Branch Protection**: Prevents accidental commits to main/master branches
- **File Selection**: Choose specific files to commit or select all
- **Secret File Detection**: Blocks commits containing .env, .pem, or .key files
- **GitHub Integration**: Link commits to GitHub issues and auto-reference in commit messages
- **Message Preview**: Review your commit message before pushing
- **Main Branch Sync**: After push, optionally switch back to main and pull with fast-forward

## Requirements

- Node.js 18 or later
- Git
- GitHub CLI (`gh`) - optional, for issue listing and creation
- Black - optional, for Python file formatting

## Installation

```bash
npm install -g dev-commit
```

Or install locally in a project:

```bash
npm install dev-commit
```

## Usage

Format all changed files:

```bash
dev format
```

Start the guided commit workflow:

```bash
dev commit
```

The commit flow:

1. Verify you're on a feature branch (not main/master)
2. Select which files to stage
3. Format selected files
4. Link to a GitHub issue (optional)
5. Enter commit type, scope, and message
6. Preview and confirm
7. Commit and push
8. Optionally switch to main and pull

## Project Structure

```
bin/dev.js           # Entry point
src/
  git.js            # Git command execution
  prompt.js         # User input handling
  files.js          # File status and selection
  branch.js         # Branch management
  format.js         # Code formatting
  issue.js          # GitHub issues
  commit.js         # Commit message building
test/               # Test suite
```

## License

MIT
