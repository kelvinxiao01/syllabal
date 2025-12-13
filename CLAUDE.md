# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Syllabal is a monorepo containing a frontend and backend application:
- **syllabal-fe**: Next.js 16 frontend with TypeScript, React 19, and Tailwind CSS 4
- **syllabal-be**: Python backend (Python 3.13+) using uv for package management

## Development Commands

### Frontend (syllabal-fe)
```bash
cd syllabal-fe
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
```

### Backend (syllabal-be)
```bash
cd syllabal-be
python main.py       # Run the main application
```

## Architecture

### Frontend Structure
- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS 4 with PostCSS
- **Fonts**: Geist Sans and Geist Mono via next/font
- **TypeScript**: Strict mode enabled, path alias `@/*` maps to project root
- **ESLint**: Uses Next.js core-web-vitals and TypeScript configurations
- **App Directory**: All routes and pages live in `app/` directory following Next.js App Router conventions

### Backend Structure
- **Python Version**: Requires Python 3.13+
- **Package Manager**: Uses uv (configured in pyproject.toml)
- **Entry Point**: main.py contains the application entry point
- Minimal setup currently - appears to be in early stages

### Key Configuration Files
- Frontend: `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`
- Backend: `pyproject.toml`, `.python-version`

## Repository Structure
```
syllabal/
├── syllabal-fe/          # Next.js frontend
│   ├── app/              # Next.js App Router pages
│   │   ├── layout.tsx    # Root layout
│   │   ├── page.tsx      # Home page
│   │   └── globals.css   # Global styles
│   └── public/           # Static assets
└── syllabal-be/          # Python backend
    └── main.py           # Application entry point
```

## Path Aliases
Frontend uses `@/*` to reference files from the project root (configured in tsconfig.json).
