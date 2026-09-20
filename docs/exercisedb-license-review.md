# ExerciseDB License & Provenance Review — Lifeify Health Platform

## Executive Summary
This document provides a comprehensive legal, licensing, and media provenance evaluation for integrating **ExerciseDB** (https://github.com/ExerciseDB/exercisedb-api) into the **Lifeify** Health, Nutrition & 3D Fitness Platform.

---

## 1. Repository & Code License
- **Repository URL**: https://github.com/ExerciseDB/exercisedb-api
- **Code License**: **AGPL-3.0** (GNU Affero General Public License v3.0)
- **Code Scope**: The source code powering the API server, endpoint routes, database schemas, and data adapters.
- **AGPL-3.0 Implications**:
  - Lifeify's architecture isolates ExerciseDB logic inside a decoupled provider adapter (/services/fitness/providers/exercisedb/).
  - Lifeify's core application, UI components, AI engines, and medical engines communicate with ExerciseDB strictly via generic REST protocols and canonical models (LifeifyExercise).
  - No AGPL-3.0 licensed code is bundled into client-side JavaScript bundles or proprietary user code.

---

## 2. Dataset & Media License Audit
- **Exercise Metadata**: AGPL-3.0 / Open Data. Permitted for normalization in Lifeify Canonical Database with attribution.
- **Animated GIFs**: ExerciseDB Asset CDN. Served via remote CDN URL.
- **Keyframe JPG Images**: yuhonas/free-exercise-db (Unlicense / Public Domain). Permitted for local or remote CDN.
- **Vital MP4 3D Videos**: Lifeify Vital Animations (Purchased Commercial License). Permitted for local storage.

---

## 3. Local Caching & Media Storage Rules
1. **Metadata Caching**: Caching of normalized JSON exercise records in server memory or database is fully permitted.
2. **Media Storage**: Animated GIFs and raw ExerciseDB media are streamed directly from remote URLs by default.
3. **Manual Overrides**: Administrator edits to muscle mappings, exercise families, and difficulty ratings are preserved in database tables (is_manual_override = true).

---

## 4. Architectural Isolation Principle
`	ext
Lifeify Frontend UI
      ↓ (Uses Lifeify API endpoints)
Lifeify Backend API
      ↓ (Uses Lifeify Canonical Model)
ExerciseService
      ↓ (Encapsulates data sources & fallback)
ExerciseDB Adapter (/services/fitness/providers/exercisedb/)
      ↓ (Isolated HTTP Client & Rate Limiter)
ExerciseDB API (External AGPL-3.0 Data Provider)
`

---

## 5. Compliance Checklist
- [x] AGPL-3.0 code isolated behind HTTP API adapter boundary
- [x] Canonical abstraction layer (LifeifyExercise) created
- [x] Remote media streaming used for initial integration
- [x] Manual override protection enabled for admin edits
- [x] Provenance record logged in Admin Governance Panel (/admin/fitness/exercises)