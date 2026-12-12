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

## Delivered increment — VNext foundation (2026-12-12)
- Added a premium midnight-indigo / violet visual layer for the authenticated learning workspace, including responsive productivity modal layouts and reduced-motion support.
- Added an intelligence-mode selector and passed the selected mode to the existing server-side tutor prompt, including structured Deep Thinking. Modes guide the assistant; they do not imply separate model deployments or live web browsing.
- Added authenticated D1-backed Notes and Tasks storage, scoped to the signed-in account.
- Added a scientific calculator with a restricted expression parser (no dynamic code evaluation) and a Pomodoro focus timer.
- Added Markdown/TXT conversation export and browser print.
- Added appearance choices and a DIMA ecosystem link switcher.
- Preserved the existing users, sessions, conversations, messages, provider secrets, D1 binding and Workers AI binding.
- Deployed the updated Worker. GitHub Pages deployment is being tracked separately; a real signed-in smoke test is still required.

## Remaining work from the master specification
- Conversation pinning, folders, rename/delete/archive, full-text chat search and secure share-link management.
- Real PDF export, file/document ingestion beyond existing image support, uploads library and secure storage.
- Verified/licensed exam question bank, CBT attempt engine and progress analytics.
- Multi-source web research with real retrieval and citations; the current Deep Research mode is guidance only and does not browse the web.
- Voice conversation, voice selection and playback controls beyond browser speech APIs already present in the language centre.
- Cross-device profile/personalization controls, notifications, classroom roles and full role-based admin.
- Email verification and password recovery after an authenticated email-delivery workflow is configured and tested.
- Provider/model selector with explicit per-model routing and measured context/usage metadata.
- End-to-end tests across account creation, DIMA ONE SSO, chat history, uploads, tools and mobile browsers.

## Current implementation boundary
The existing repository is a lightweight HTML/CSS/JavaScript frontend with a Cloudflare Worker and D1, not a Next.js/PostgreSQL application. Continue on this working stack for the first increments unless a deliberate migration is approved. Do not claim features such as payments, voice, classrooms, verified past-question archives or admin management are live until their integrations and workflows exist.

## Delivered increment — conversation and workspace integration (2026-12-12)
- Connected persisted message IDs from the chat API to the frontend conversation model, including IDs restored from saved history.
- Wired Like/Dislike to the authenticated feedback endpoint and Save to the authenticated saved-response library endpoint.
- Added a saved-answer library that reads account-owned saved responses from D1.
- Added project management UI backed by account-scoped APIs: create, list, assign the current conversation, view/open project conversations, and delete.
- Added a conversation manager with search, rename, pin/unpin, archive/restore, delete confirmation, open, and share actions, backed by the existing owner-scoped API.
- Added share-link creation and revocation UI; public shared links open in a read-only view through the existing share-view endpoint.
- Added account-scoped individual message deletion, in addition to conversation deletion.
- Added server-side session revocation on sign out and owner-scoped search across conversation titles and message content.
- Connected Regenerate to a fresh server-side AI request using saved context for the latest text-based response; image-based regeneration is explicitly declined because original image files are not retained.
- Added searchable conversation history with pinned sorting, archive filtering, restore, rename and share controls.
- Added browser speech input when the browser exposes SpeechRecognition, plus read-aloud with speechSynthesis capability checks.
- Added unit conversion, percentage calculation, formula references, official examination-source links and scholarship-provider source links. These directories do not claim to be live news or scholarship feeds.
- Added branded print layout for browser “Save as PDF”, Markdown/TXT export, per-message copy, and browser speech synthesis read-aloud.
- Added optional browser speech recognition input where supported; it does not claim support on browsers without the API.
- Updated product tagline to “Your Intelligence. Your Learning. Your Possibilities.”
- Preserved the existing server-side automatic AI provider routing and did not expose provider secrets or pretend the disabled model-routing selector is a live manual model selector.
- Frontend JavaScript and Worker source syntax checks passed. GitHub Pages deployment and real signed-in workflow testing are tracked separately.

## Explicitly not yet delivered / external dependencies
- PDF/Word document ingestion, secure file library and image generation provider integration. Current chat attachment support is image-only.
- Dedicated live examination news and scholarship aggregation; current pages are source directories that link to official/provider websites.
- Live web retrieval and source-backed Deep Research. Current Research mode only guides answer structure and must not invent citations.
- Verified/licensed official JAMB, WAEC, NECO and Post-UTME question bank, CBT attempt engine and progress analytics. Existing exam page is a subject catalogue only.
- Scholarship/news aggregation with verified providers, deadlines, publication dates and source links.
- Full profile editing, password change, email verification and automated password reset. The current password recovery route explicitly returns not implemented.
- Manual model selection, provider-specific quota/usage UI, paid subscriptions and payment processing.
- Voice conversation streaming, server-side speech-to-text, classroom/community features and admin moderation.
- Browser and mobile device QA at every requested viewport, plus real account registration, SSO, chat, share/revoke and saved-library smoke tests.
