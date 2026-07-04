# AI LearnBridge Requirement Template

This is a draft specification for the AI LearnBridge platform. It is based on the current repository structure and the existing AI resume builder, blog, auth, and course pages.

## 1. Project Overview
- Project name: AI LearnBridge
- Goal / mission: Build a modern learning and career acceleration platform that combines AI-powered resume building, blog content generation, course discovery, and user productivity tools.
- Target users: Learners, job seekers, early-career professionals, mentors, content creators, and platform administrators.
- Primary value proposition: Provide an integrated AI-enabled experience for building resumes, generating professional content, tracking learning roadmaps, and managing user progress through a polished React/Vite frontend and secure API backend.

## 2. Key Features
List the main features and capabilities the project should provide.

1. Secure user authentication and profile management via JWT.
2. AI-powered resume builder with content enhancement, templates, and PDF export.
3. AI-assisted blog creation and content management with author workflows.
4. Shared AI tools section visible on both student and mentor dashboards, with role-specific agents.
5. Blog automation and publishing support for internal blog section plus external platforms like Medium and Data Science.
6. Course catalog / roadmap browsing, with course details and learning track presentation.
7. Centralized dashboard and AI tools page for productivity features and quick access to services.

## 3. User Flows
Describe the main user journeys.

- Flow 1: New user signs up, verifies identity, logs in, and lands on the dashboard.
- Flow 2: Authenticated user creates or edits an AI-generated resume, chooses a template, and exports it as PDF.
- Flow 3: User browses courses, selects a roadmap, and reviews learning path details.
- Flow 4: User accesses AI tools to generate blogs, enhance content, or get resume suggestions.
- Flow 5: User creates and publishes a blog post, then views and manages their authored blogs.

## 4. Pages / Screens / UI Components
List the main pages or UI sections needed.

- Home / landing page: Overview, value proposition, feature highlights.
- Auth page: Signup/login flow and basic profile entry.
- Dashboard: Personalized summary, quick access to resume builder, blogs, courses, and AI tools.
- Resume builder pages: Resume homepage, resume creation/editing workspace, resume revision workflow, and export screen.
- AI Tools page: Shared student and mentor tool dashboard, role-specific agent views, and AI automation tasks.
- Blog pages: Blog list, blog view, blog create/edit, user blog management, and blog publishing automation.
- Courses pages: Course catalog, roadmap detail, course preview.
- Contact / support page: user inquiries and platform information.

## 5. AI Tools / Agents
Describe shared and role-specific AI tools for the platform.

- Shared tools: resume creation, resume update/rewrite, blog draft generation, blog publishing automation, content enhancement, summary generation.
- Student-specific tools: career path advisor, interview prep coach, skill gap analyzer, personalized study plan.
- Mentor-specific tools: review assistant, feedback generator, mentee progress notes, mentorship guidance.
- Resume update flow: accept an old resume version and target template, then AI-rewrite and refresh content while preserving user data.
- Blog automation flow: generate blog content from prompts, review/edit, then publish to Medium / Data Science / internal ESkillVeda blogs section.

## 6. Data Model / Entities
Describe the main objects and data structures.

- User: id, name, email, password hash, role, profile details, auth token metadata.
- Resume: id, userId, title, summary, skills, experience, education, projects, templateName, createdAt, updatedAt.
- Blog: id, authorId, title, content, summary, tags, status, createdAt, updatedAt, aiGenerated.
- Course / learning path: id, name, category, description, modules, roadmapSteps, prerequisites, duration.
- AI Tool request: requestId, userId, toolType, prompt, response, createdAt.

## 6. API / Backend Requirements
List backend endpoints, services, and integrations.

- Authentication / login: `/signup`, `/login`, `/profile`.
- User profile API: user profile read/update endpoints.
- Resume management API: `/resumes` CRUD endpoints, `/project`, `/experience`, `/summary` AI enhancement, `/generate-resume` PDF generation, `/resumes/{id}/rewrite` for template-based resume refresh.
- Blog management API: `/blogs` CRUD endpoints, `/blogs/{id}` read and edit, `/blogs/generate` AI draft generation, `/blogs/publish` blog publishing automation.
- Course content API: endpoints to list courses, get course/roadmap details, and optionally fetch recommended content.
- AI tools API: shared tool list, role-specific agent definitions, tool usage tracking.
- AI service / recommendation API: integrations with Google Gemini for resume text generation, blog creation, publishing automation, and other AI utilities.

## 7. Authentication & Authorization
Describe who can do what.

- User roles: user, admin.
- Access rules: authenticated users can manage resumes and blogs, view courses, and use AI tools; admins can manage content, view user lists, and configure site-wide settings.
- Signup/login methods: email/password signup and login, JWT issued by Node auth backend, validated by FastAPI services for resume and blog features.

## 8. Integrations / Third-party Services
Note any external systems or APIs.

- AI model service: Google Gemini via LangChain or direct Gemini API.
- Email / notifications: optional email service for account notifications, password reset, and activity alerts.
- Analytics: optional usage tracking for course engagement and tool usage.
- Databases: MongoDB for auth and resume data, PostgreSQL for blog management.
- PDF generation: WeasyPrint + Jinja2 HTML templates for resume export.

## 9. Non-functional Requirements
Include performance, security, scalability, and design expectations.

- Performance: Fast React/Vite frontend, asynchronous backend services, minimal page load times.
- Security: JWT auth, secure secret management, role-based access control, safe API validation, CORS and token protection.
- Mobile / responsive: Fully responsive UI for desktop and mobile devices.
- Localization / accessibility: Use accessible HTML semantics and support future localization.

## 10. Success Criteria
How will you know the implementation is complete and correct?

- Acceptance criteria: Users can sign up/login, create and export resumes, create/manage blogs, browse course roadmaps, and use the AI tools page.
- Minimum viable functionality: Auth, resume builder, blog CRUD, course catalog, AI generation endpoints.
- Nice-to-have features: Admin content management, recommendations, notifications, improved personalization, multi-template resume selection.

## 11. Open Questions
Record anything you are unsure about.

- Question 1: Should the platform support full course lesson playback, or only course/roadmap discovery?
- Question 2: What exact AI capabilities are required in the first release (resume only, blog only, or both)?
- Question 3: Do you want an admin panel for content management, or should content be hard-coded initially?

## 12. Priority & Phasing
If there are phases or MVP items, list them here.

- Phase 1 (must-have): Auth system, AI resume builder, resume export, blog create/view/edit, basic course catalog, and primary UI screens.
- Phase 2 (important): Dashboard personalization, AI recommendations, user blog management, and additional resume templates.
- Phase 3 (optional): Admin dashboard, analytics, notifications, email integration, advanced course content, and multi-language support.

---

This draft is ready for your review. Once you confirm or update the details, I can break it into implementation tasks, map it to the current repo, and start the development plan.
