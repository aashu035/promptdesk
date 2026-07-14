# Contributing to PromptDesk

Thank you for your interest in contributing to PromptDesk! This document provides guidelines for contributing.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/promptdesk.git`
3. Install dependencies: `npm install`
4. Copy environment variables: `cp .env.example .env.local`
5. Set up the database: `npx prisma db push`
6. Start the dev server: `npm run dev`

## Development Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes following the code style guidelines below
3. Write/update tests for your changes
4. Commit using conventional commits (see below)
5. Push your branch and open a Pull Request

## Code Style

- **TypeScript strict mode** — no `any` types, ever
- **ESLint + Prettier** — run `npm run lint` before committing
- **Component structure** — one component per file, co-locate styles
- **Naming** — PascalCase for components, camelCase for functions/variables, kebab-case for files

## Commit Messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(scope): add new feature
fix(scope): fix a bug
docs(scope): update documentation
style(scope): formatting changes
refactor(scope): code restructuring
test(scope): add or update tests
chore(scope): maintenance tasks
```

## Pull Request Guidelines

- Keep PRs focused — one feature or fix per PR
- Include a clear description of what changed and why
- Ensure all CI checks pass (lint, typecheck, build)
- Add screenshots for UI changes
- Link related issues

## Reporting Issues

- Use the GitHub issue templates
- Include steps to reproduce for bugs
- Include expected vs actual behavior
- Add screenshots or error logs when applicable
