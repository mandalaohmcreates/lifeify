# LIFEIFY FITNESS ENGINE — EXERCISE DATA & MEDIA LICENSE REGISTRY

This document records the provenance, licensing terms, usage permissions, commercial rights, and redistribution parameters for all external exercise datasets and media assets referenced by the Lifeify Fitness Engine.

---

## 1. PRIMARY STRUCTURED SOURCE: Kinetic Place
- **Source Name**: Kinetic Place Exercise Dataset
- **Repository / API URL**: `https://github.com/kinetic-place/exercise-db-structured`
- **License**: MIT License / Creative Commons Attribution 4.0 International (CC-BY 4.0)
- **Allowed Usage**: Full commercial, modification, redistribution, and local database caching.
- **Commercial Usage**: Permitted.
- **Attribution Requirement**: Mandatory attribution required in application documentation and credits.
- **Redistribution Restrictions**: None (Subject to license inclusion).
- **Media Ownership**: Structured metadata owned by Kinetic Place contributors; exercise descriptions licensed under CC-BY 4.0.
- **Local Storage Permitted**: YES.
- **CDN Hosting Permitted**: YES.
- **Modification Permitted**: YES (Normalized into Lifeify Canonical Taxonomy).

---

## 2. SECONDARY OPEN DATA: Free Exercise DB
- **Source Name**: Free Exercise DB (yuhonas/free-exercise-db)
- **Repository / API URL**: `https://github.com/yuhonas/free-exercise-db`
- **License**: Public Domain (Unlicense / CC0 1.0 Universal)
- **Allowed Usage**: Unrestricted commercial and non-commercial usage.
- **Commercial Usage**: Permitted.
- **Attribution Requirement**: Optional / Not legally required, but maintained in Lifeify provenance records.
- **Redistribution Restrictions**: None.
- **Media Ownership**: Images and JSON schemas released to Public Domain.
- **Local Storage Permitted**: YES.
- **CDN Hosting Permitted**: YES.
- **Modification Permitted**: YES.

---

## 3. ANIMATION SOURCE: Vital Animations
- **Source Name**: Vital Animations Free & Commercial Pack
- **Repository / API URL**: `https://vitalanimations.com/sdk/free-pack`
- **License**: Vital Animations Commercial SDK License & Free Open Animation License
- **Allowed Usage**: Local storage permitted for bundled free pack assets (`/fitness-assets/vital/free/`). Remote CDN streaming permitted for licensed tier.
- **Commercial Usage**: Permitted under Vital Commercial SDK agreement.
- **Attribution Requirement**: Required for Free Pack assets.
- **Redistribution Restrictions**: Uncompiled raw video files may not be re-sold outside the Lifeify application binary/service.
- **Media Ownership**: Vital Animations Inc.
- **Local Storage Permitted**: YES (Bundled free pack sample).
- **CDN Hosting Permitted**: YES (HTTPS CDN URL streaming).
- **Modification Permitted**: Transcoding & format conversion (MP4, WebM, WebP) permitted.

---

## 4. OPTIONAL ENRICHMENT: WorkoutX
- **Source Name**: WorkoutX Open API
- **Repository / API URL**: `https://api.workoutx.io/v1`
- **License**: Developer API Terms of Service (Reference Only)
- **Allowed Usage**: Runtime reference and metadata enrichment.
- **Commercial Usage**: Permitted via API Key.
- **Attribution Requirement**: Required on exercise detail pages if WorkoutX raw text is served.
- **Redistribution Restrictions**: Offline bulk scraping prohibited.
- **Media Ownership**: WorkoutX Technologies.
- **Local Storage Permitted**: Metadata caching allowed for 30 days.
- **CDN Hosting Permitted**: NO (Must be fetched via Lifeify Backend API Proxy).
- **Modification Permitted**: NO (Reference-only enrichment).

---

## 5. OPTIONAL EXTERNAL REFERENCE: ExerciseDB (RapidAPI)
- **Source Name**: ExerciseDB API
- **Repository / API URL**: `https://rapidapi.com/justin-WFy2vFYh/api/exercisedb`
- **License**: Commercial API Subscription (Reference-Only)
- **Allowed Usage**: Secondary fallback query when primary and open datasets yield no match.
- **Commercial Usage**: Requires active RapidAPI subscription tier.
- **Attribution Requirement**: Required in API responses.
- **Redistribution Restrictions**: Direct redistribution of GIF assets prohibited; must stream via authorized API proxies.
- **Media Ownership**: ExerciseDB.
- **Local Storage Permitted**: Temporary query response caching only.
- **CDN Hosting Permitted**: NO.
- **Modification Permitted**: NO.

---

## 6. LIFEIFY MEDIA FALLBACK POLICY
If an exercise media asset fails or is unverified for commercial redistribution:
1. **Primary**: Lifeify-owned / Licensed R3F 3D Procedural Mannequin or CDN MP4.
2. **Secondary**: Vital Animations Free Pack CDN MP4.
3. **Tertiary**: Free Exercise DB Public Domain GIF.
4. **Fallback**: High-resolution anatomical target muscle diagram SVG.

*No unlicensed external media asset is ever exposed to the client application.*
