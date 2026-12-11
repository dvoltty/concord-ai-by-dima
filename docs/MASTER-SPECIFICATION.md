# CONCORD AI by DIMA — Product Master Specification

**Product:** CONCORD AI by DIMA  
**Tagline:** Learn Smarter. Prepare Better. Achieve More.  
**Market:** Nigeria  
**Audience:** Secondary-school students, JAMB/WAEC/NECO candidates, Post-UTME applicants, undergraduates, teachers and schools.

## Product promise
A reliable educational AI and examination-preparation ecosystem. The assistant should teach reasoning, not merely return answers. Students should be able to maintain natural conversations, resume saved chats, practise with verified question banks, and track their learning.

## Brand and experience
- Deep royal blue, navy and electric-blue accents; white/light-blue surfaces and deep-navy dark mode.
- Responsive, accessible SaaS workspace with clear navigation, keyboard support, useful loading/empty/error states.
- Never publish fabricated testimonials, statistics, partnerships or claims of official past questions.
- Clearly label AI-generated practice questions; label official past questions only when provenance and permission are verified.

## Product modules
1. Public website: Home, About, Features, AI Learning, exam preparation pages, Study Materials, Practice Tests, Pricing, Contact, Help Centre, Sign In, Create Account, Privacy and Terms.
2. AI learning: contextual chat, saved sessions, beginner/intermediate/advanced/exam-focused explanations, follow-ups, image/document understanding, study mode and personalised tutoring.
3. Exam centre: JAMB UTME, WAEC, NECO and Post-UTME catalogues; subjects, syllabuses, topics, notes, verified question banks, mock tests, CBT, marking and review.
4. AI study tools: homework, maths, physics, chemistry, biology, English, essays, grammar, notes, flashcards, quizzes, summaries, study plans, revision, past-question explanation, formulas, dictionary, translation, research and citations.
5. Learning content: document/image analysis, voice learning, content studio, video lessons, digital library and research workspace.
6. Student experience: dashboard, profile, goals, planner/calendar, bookmarks, progress, achievements and notifications.
7. Classroom and community: teacher accounts, classes, assignments, discussions, groups, moderation and optional live-class integration.
8. Custom assistants: teacher/admin-created subject tutors with instructions and approved knowledge sources.
9. Admin: users, roles, institutions, syllabuses, question banks, content, provider configuration, usage, subscriptions, moderation, analytics and audit logs.
10. Monetisation: Free, Student Plus, Concord Pro and Institution plans; Paystack/Flutterwave only after merchant approval and credentials.
11. Security: authenticated APIs, role-based permissions, validation, rate limits, secure file handling, privacy controls, export/deletion, audit logs and age-appropriate safeguards.

## AI provider architecture
Provider adapters are server-side only. API keys must stay in Worker secrets or another secure secret store. Feature support must be detected per provider; failures must be handled without leaking credentials. Never claim an unconfigured provider or model is operational.

## Data integrity rules
- Do not invent historical examination questions or mislabel generated questions as official.
- Store source, year, subject, topic, licensing/provenance and review status for imported questions.
- Do not invent student statistics, testimonials, school partnerships or revenue.
- Do not expose private user data across accounts.
- Do not display non-functional controls as if they work.

## Definition of done
A module is complete only when its UI, authenticated API, data model, validation, error/empty/loading states and relevant tests are implemented. External integrations require real credentials and an end-to-end test before being described as live.
