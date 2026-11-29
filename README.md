# MERN Blog Application

A full-stack blog platform built with React, Vite, Express, MongoDB and Cloudinary. The backend supports persistent bookmarks and reading lists, post analytics, draft/scheduled publishing, and  Redis caching.

## Features

- Cookie-based JWT authentication, Google sign-in through Firebase ID-token verification, and admin authorization.
- Blog CRUD with Cloudinary image uploads, consistent create/edit forms, categories and publication states.
- Drafts, scheduled publishing and a MongoDB-backed publishing worker.
- Persistent bookmarks and user-owned reading lists.
- Post view tracking and admin analytics.
- Redis cache for public post queries and admin analytics; MongoDB remains the source of truth and the API falls back when Redis is unavailable.
- Comment CRUD and comment likes.

## Screenshots
Screenshots of the Project

<table>
  <tr>
    <td align="center"><img src="/docs/screenshots/home.png" width="400" alt="Screenshot" /><br><sub>Home</sub></td>
    <td align="center"><img src="/docs/screenshots/blogview.png" width="400" alt="Screenshot" /><br><sub>Blog</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="/docs/screenshots/analytics.png" width="400" alt="Screenshot" /><br><sub>Analytics</sub></td>
    <td align="center"><img src="/docs/screenshots/analyticsMain.png" width="400" alt="Screenshot" /><br><sub>Analytics2</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="/docs/screenshots/editor.png" width="400" alt="Screenshot" /><br><sub>Editor</sub></td>
    <td align="center"><img src="/docs/screenshots/saved.png" width="400" alt="Screenshot" /><br><sub>Saved</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="/docs/screenshots/mobile.png" width="400" alt="Screenshot" /><br><sub>Mobile</sub></td>
    <td align="center"><img src="/docs/screenshots/reaction.png" width="400" alt="Screenshot" /><br><sub>Reaction</sub></td>
  </tr>
</table>

## Local setup

Requirements: Node.js 20+, MongoDB, and optionally Redis.

1. Copy `.env.example` to `.env` and set the values described below.
2. Install server dependencies from the project root and frontend dependencies separately:

   ```bash
   npm install
   npm install --prefix client
   ```

   The Redis dependency was added in this update. Run `npm install` (rather than `npm ci`) once so npm can resolve it and synchronize `package-lock.json`.

3. Copy `client/.env.example` to `client/.env` and set the browser-safe Firebase API key and TinyMCE key.
4. (Optional) Start the local Redis cache:

   ```bash
   docker compose up -d redis
   ```

   With `REDIS_URL=redis://127.0.0.1:6379` in `.env`, the API connects automatically. If you skip this step, the application continues to work without caching.

5. Start the API and Vite development server:

   ```bash
   npm run dev
   ```

6. Build the frontend for production with `npm run build`; run the API with `npm start`.


## Notes

- Analytics count one view per browser session, per post, per day. Visitor IDs are random browser-session IDs; the server stores only a SHA-256 hash. Raw IP addresses are not stored in the view collection.
- Post view events expire after 90 days. The post's aggregate `viewCount` is retained.
- Newsletter delivery, email notifications and a job queue are not included. Redis is used for caching only.