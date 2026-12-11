# CONCORD AI — Phased Delivery Roadmap

This roadmap translates the approved master specification into deliverable increments. A feature is marked complete only after its workflow is implemented and tested; a visual placeholder is not a completed feature.

## Existing foundation (already present; needs further verification)
- Static web frontend hosted on GitHub Pages.
- Cloudflare Worker API and D1 database.
- Email/password account registration and login.
- Server-side AI provider routing with Groq and Cloudflare Workers AI configured; optional providers depend on secrets.
- Authenticated conversational AI, image upload, saved conversation records and conversation retrieval.
- Chat history and multi-turn context are implemented; live end-to-end student testing remains outstanding.
- Current authentication does not yet provide email verification or a working password-reset email flow.

## Phase 1 — Reliable student learning MVP
- Refine brand system and responsive student workspace.
- Student profile and exam focus.
- Education-specific tutoring instructions and explanation levels.
- Natural chat, persistent conversations, image support and robust error handling.
- JAMB/WAEC/NECO/Post-UTME exam catalogue and subject selection.
- Verified question-bank data model and first CBT workflow.
- Basic student progress and attempt history.

## Phase 2 — Exam preparation and personal study
- Syllabus/topic catalogue, notes and practice sets.
- CBT timer, navigation, mark-for-review, autosubmit, marking and explanations.
- Study planner, revision goals, bookmarks and performance recommendations.
- Admin question import/review tools with provenance metadata.

## Phase 3 — AI study tools and library
- Dedicated subject tools, quizzes, flashcards, summaries and study notes.
- PDF/Word document ingestion and library search.
- Research assistant with source references.
- Export supported learning materials.

## Phase 4 — Voice, video and content studio
- Speech-to-text and text-to-speech with browser/provider capability checks.
- Educational video library, transcripts and summaries.
- Lesson, worksheet, quiz and revision-guide generation.

## Phase 5 — Teachers, classrooms and community
- Teacher roles, classes, assignments, feedback and announcements.
- Subject communities, study groups and moderation.
- Optional live classroom integration.

## Phase 6 — Administration, monetisation and scale
- Secure admin roles, analytics, audit logs and provider management.
- Usage quotas, subscription entitlements and payment integration.
- Institutional accounts and reporting.
- Security, privacy, load and accessibility hardening.

## Current implementation boundary
The existing repository is a lightweight HTML/CSS/JavaScript frontend with a Cloudflare Worker and D1, not a Next.js/PostgreSQL application. Continue on this working stack for the first increments unless a deliberate migration is approved. Do not claim features such as payments, voice, classrooms, verified past-question archives or admin management are live until their integrations and workflows exist.
