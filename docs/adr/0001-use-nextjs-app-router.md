# ADR 0001: Use Next.js App Router

**Status:** Accepted  
**Date:** 2026-07-16

## Context
We need to choose a primary framework for building the PromptDesk application. The application requires robust routing, server-side data fetching (for dashboard analytics), secure credential handling, and a highly interactive UI for diffing and evaluating prompts.

## Decision
We will use **Next.js 16 with the App Router**.

## Consequences

**Positive:**
- **React Server Components (RSC)**: Allows us to fetch data securely on the server without exposing endpoints or shipping heavy data-fetching libraries (like react-query) to the client.
- **Simplified Deployment**: Seamless deployment to Vercel with zero-configuration Edge Network optimization.
- **Nested Layouts**: Ideal for the dashboard structure where the sidebar remains static while the main content area navigates between prompts and evaluations.

**Negative:**
- **Learning Curve**: The App Router paradigm (mixing server and client components) is stricter than the older Pages router.
- **Ecosystem Churn**: Next.js App Router patterns are still evolving, occasionally leading to outdated third-party documentation.
