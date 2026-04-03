# Smart Campus Operations Hub — Frontend

React + Vite client for IT3030 PAF Assignment 2026.

## Prerequisites
- Node.js 20+
- Backend API running on `http://localhost:8080`

## Setup

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`. API calls are proxied to `http://localhost:8080` via Vite.

## Project structure

```
src/
├── App.jsx                    # Router + providers
├── main.jsx                   # Entry point
├── index.css                  # Global tokens & utilities
├── context/
│   ├── AuthContext.jsx         # JWT auth state (Member 4)
│   └── NotificationContext.jsx # Unread count + polling (Member 4)
├── services/
│   ├── api.js                  # Axios instance + interceptors
│   ├── index.js                # All service modules (A–E)
│   └── notificationService.js
├── utils/
│   └── helpers.js              # Date formatting, badge classes
├── components/
│   └── layout/
│       ├── AppLayout.jsx       # Sidebar + <Outlet>
│       ├── Sidebar.jsx         # Navigation (Member 4)
│       └── RouteGuards.jsx     # PrivateRoute / AdminRoute
└── pages/
    ├── auth/
    │   ├── LoginPage.jsx        # Google OAuth button
    │   └── OAuthCallbackPage.jsx# Token ingestion
    ├── DashboardPage.jsx        # Summary + quick actions
    ├── ResourcesPage.jsx        # Module A (Member 1)
    ├── ResourceDetailPage.jsx   # Module A (Member 1)
    ├── BookingsPage.jsx         # Module B (Member 2)
    ├── NewBookingPage.jsx       # Module B (Member 2)
    ├── TicketsPage.jsx          # Module C (Member 3)
    ├── NewTicketPage.jsx        # Module C (Member 3)
    ├── TicketDetailPage.jsx     # Module C (Member 3)
    ├── NotificationsPage.jsx    # Module D (Member 4)
    └── admin/
        ├── AdminResourcesPage.jsx  # Member 1
        ├── AdminBookingsPage.jsx   # Member 2
        ├── AdminTicketsPage.jsx    # Member 3
        └── AdminUsersPage.jsx      # Member 4
```

## Module ownership

| Module | Member | Pages |
|--------|--------|-------|
| A – Resources | Member 1 | `ResourcesPage`, `ResourceDetailPage`, `admin/AdminResourcesPage` |
| B – Bookings  | Member 2 | `BookingsPage`, `NewBookingPage`, `admin/AdminBookingsPage` |
| C – Tickets   | Member 3 | `TicketsPage`, `NewTicketPage`, `TicketDetailPage`, `admin/AdminTicketsPage` |
| D+E – Notif + Auth | Member 4 | `NotificationsPage`, `LoginPage`, `AuthContext`, `Sidebar`, `admin/AdminUsersPage` |

## Branching strategy

Each member works on `feature/frontend-module-X` → merges into `develop`.

## Environment

No `.env` file needed for local dev — Vite proxy handles `/api` → backend.
For production, set `VITE_API_BASE_URL` and update `vite.config.js`.
