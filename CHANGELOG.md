# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial project scaffolding (Next.js 16, Tailwind 4, Prisma 6)
- Comprehensive documentation suite (PRD, SRS, ARCHITECTURE, DFD, DATABASE, SECURITY, API, DEPLOYMENT)
- Supabase Auth setup
- Custom design system tokens in globals.css

### Changed
- Downgraded Prisma from v7.8.0 to v6.2.0 for `env()` compatibility in `schema.prisma`.
