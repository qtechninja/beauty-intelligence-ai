# MVP Plan: Beauty Intelligence AI

## Description
An AI-powered beauty analysis MVP that lets users upload a photo, receive a structured skin/feature analysis via OpenAI Vision API, track history, and compare before/after results.

## Tech Stack
- **frontend**: Next.js 14 + React + Tailwind CSS
- **backend**: Next.js API Routes (App Router)
- **database**: Supabase (Postgres + Auth + Storage)
- **testing**: Playwright

## Features
1. Image upload + OpenAI Vision API analysis — user uploads a photo, GPT-4 Vision returns a structured beauty report (skin tone, texture, hydration score, recommendations)
2. Dashboard — displays latest analysis with visual score rings, AI-generated insights, and product recommendations
3. Analysis history — paginated list of past analyses with thumbnail, date, and top score
4. Before & After comparison — side-by-side viewer with score delta badges showing improvement metrics
5. Supabase Auth — email/password sign-up and login with protected routes

## Pages
- Landing
- Login
- Dashboard
- Analyze
- History
- Compare

## API Endpoints
- POST /api/analyze — uploads image to Supabase Storage, calls OpenAI Vision API, saves structured result
- GET /api/analyses — returns paginated analysis history for authenticated user
- GET /api/analyses/[id] — returns single analysis with full AI response JSON
- POST /api/compare — accepts two analysis IDs, returns side-by-side diff with score deltas

## Data Models
### Analysis
Fields: id, userId, imageUrl, skinScore, hydrationScore, textureScore, recommendations, rawResponse, createdAt

### Comparison
Fields: id, userId, beforeAnalysisId, afterAnalysisId, scoreDelta, createdAt
