# Dinesh Kumar M B — Developer Portfolio

A modern, high-performance, and SEO-optimized developer portfolio built with **React 19**, **Vite 6**, **Tailwind CSS**, **Framer Motion**, and real-time **Portfolio Visits & Screen Engagement Analytics**.

This portfolio showcases my expertise as a Full-Stack MERN & AI Engineer, featuring interactive system architecture case studies, a technical engineering journal (blog + RSS), live GitHub activity syncing, public live visit metrics, and a private admin engagement dashboard.

## 🚀 Live Preview
**[View Portfolio Here](https://dineshkumar-mb-devportfolio.vercel.app/)**

## ✨ Features

- **Modern Tech Stack:** Built with React 19, Vite 6, React Router v7, and Tailwind CSS with dark/light theme persistence.
- **Interactive Architecture & Case Studies:** Deep-dive project case studies (`/projects/:id`) featuring interactive node graphs powered by `@xyflow/react`.
- **Developer Engineering Journal:** Filterable and searchable technical blog (`/blog`, `/blog/:slug`) with reading progress, table of contents, code blocks, and `/rss.xml`.
- **Live GitHub Sync:** Real-time repository activity, commit status, and contribution snake calendar.
- **Public Live Visit Counter:** Displays live portfolio visits, unique visitors, today's visits, and active visitors via `LiveVisitsBadge` without exposing private visitor logs.
- **Screen Engagement & User Telemetry:** Tracks SPA route views, scroll depth milestones (`25%`–`100%`), section visibility and active dwell time (`IntersectionObserver`), visitor metadata (device, browser, OS, referrer, UTM tags), and high-intent actions (resume downloads, project demos, blog reads, and contact funnel).
- **Private Admin Engagement Dashboard:** Hidden `/admin/analytics` route (`noindex, nofollow`) protected by backend `ANALYTICS_ADMIN_KEY` to inspect section attention, dwell times, traffic sources, and live activity logs.
- **Dual Analytics Support:** Syncs to the Express backend (`portfolio-Backend`) and optionally to PostHog (`posthog-js`).
- **SEO & Accessibility:** Configured with `react-helmet-async`, Open Graph tags, Twitter cards, JSON-LD Schema, `sitemap.xml`, and `robots.txt`.

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 6, React Router DOM v7, Tailwind CSS, Framer Motion, Lucide React, React Icons, `@xyflow/react`
- **Analytics & Telemetry:** Custom Analytics Service (`src/services/analytics.js`), `IntersectionObserver` Engagement Hooks, `posthog-js` (optional)
- **Backend Integration:** Express API (`portfolio-Backend`) for contact emails (`Resend`) and `/api/analytics/*` visit & engagement persistence
- **SEO & Deployment:** `react-helmet-async`, Vercel (`vercel.json` SPA rewrites)

## ⚙️ Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dineshkumar-mb/portfolio.git
   cd portfolio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` (or `.env.development` for local backend) in the project root:
   ```env
   VITE_BACKEND_URL=http://localhost:5000
   # Optional PostHog analytics
   VITE_POSTHOG_KEY=
   VITE_POSTHOG_HOST=https://us.i.posthog.com
   ```
   > For production on Vercel, set `VITE_BACKEND_URL` to your deployed backend URL (e.g., `https://portfolio-backend-n0zk.onrender.com`).

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

5. **Build & lint for production:**
   ```bash
   npm run lint
   npm run build
   ```

## 📊 Analytics & Private Admin Dashboard

- **Public Live Visits:** Shown in `Home` and `Footer` via `GET /api/analytics/visits`.
- **Admin Dashboard (`/admin/analytics`):**
  1. Set `ANALYTICS_ADMIN_KEY` in your backend environment (`portfolio-Backend/.env` locally or Render Dashboard → Environment in production).
  2. Visit `/admin/analytics` directly in the browser and enter your `ANALYTICS_ADMIN_KEY`.
  3. Visits under `/admin/*` are automatically excluded from analytics tracking so your own checks do not skew metrics.

## 📂 Key Architecture

- `src/Components/` — Core portfolio sections (`Home.jsx`, `WhyHireMe.jsx`, `About.jsx`, `Experience.jsx`, `EngineeringJournal.jsx`, `Skills.jsx`, `Project.jsx`, `Certifications.jsx`, `GithubSection.jsx`, `LighthouseMetrics.jsx`, `Contact.jsx`, `LiveVisitsBadge.jsx`, `Footer.jsx`, `SEO.jsx`) and `blog/` components.
- `src/Pages/` — Route-level views (`ProjectCaseStudy.jsx`, `Blog.jsx`, `BlogPost.jsx`, `AdminAnalytics.jsx`).
- `src/services/analytics.js` — Visitor identity, metadata capture, backend `/api/analytics/*` sync, and PostHog integration.
- `src/hooks/usePortfolioAnalytics.js` — `useRouteAnalytics` (SPA pageviews & scroll depth) and `useSectionEngagement` (section views & active dwell time).
- `src/data/` — Blog articles (`blogPosts.js`) and GitHub fallback data.
- `public/` — Static assets, resume PDF, `favicon.svg`, `sitemap.xml`, `robots.txt`, `rss.xml`, and `_redirects`.
- `vercel.json` — SPA fallback routing rules for client-side routes.

## 📫 Contact Me

- **GitHub:** [@dineshkumar-mb](https://github.com/dineshkumar-mb)
- **LinkedIn:** [Dinesh Kumar M B](https://www.linkedin.com/in/dinesh-kumar-mannibrundha13393/)
- **Email:** dineshkumarmannibrundha@gmail.com
