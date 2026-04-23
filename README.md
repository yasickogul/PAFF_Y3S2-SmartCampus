# Smart Campus Operations Hub – IT3030 PAF 2026

Full-stack web application: Spring Boot + MongoDB REST API + React frontend.

---

## Quick start

### Prerequisites
- Java 21+, Maven 3.9+
- Node.js 20+, npm 10+
- MongoDB 6+ running locally **or** a free MongoDB Atlas cluster

### 1 – Start MongoDB locally
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu
sudo systemctl start mongod

# Windows
net start MongoDB

# Or use Docker
docker run -d -p 27017:27017 --name mongo mongo:6
```

### 2 – Backend setup
```bash
cd backend

# Set environment variables
export MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.oyvvd.mongodb.net/smartcampus?retryWrites=true&w=majority"

export JWT_SECRET=replace-with-a-long-random-256-bit-secret-string-here
export GOOGLE_CLIENT_ID=your_google_client_id
export GOOGLE_CLIENT_SECRET=your_google_client_secret
export FRONTEND_URL=http://localhost:5173

# Run
mvn spring-boot:run
```
API available at **http://localhost:8080**

If your password has special characters (`@`, `:`, `/`, `#`, `%`), URL-encode it before placing it in `MONGODB_URI`.

### 3 – Frontend setup
```bash
cd frontend
npm install
npm run dev
```
App available at **http://localhost:5173**

---

## Google OAuth setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → APIs & Services → Credentials → Create OAuth 2.0 Client ID
3. Application type: Web
4. Authorised redirect URI: `http://localhost:8080/login/oauth2/code/google`
5. Copy Client ID and Secret into the env vars above

---

## MongoDB Atlas (cloud alternative)
1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a database user and whitelist your IP
3. Copy the connection string and set:
```bash
export MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/smartcampus?retryWrites=true&w=majority"
```

---

## Project structure

```
smart-campus/
├── backend/                          ← Spring Boot REST API
│   ├── src/main/java/com/smartcampus/
│   │   ├── config/                   ← SecurityConfig, CorsConfig, MongoConfig
│   │   ├── controller/               ← 7 REST controllers
│   │   ├── exception/                ← GlobalExceptionHandler, custom exceptions
│   │   ├── model/                    ← 7 MongoDB @Document classes
│   │   ├── repository/               ← 6 MongoRepository interfaces
│   │   ├── security/                 ← JWT + OAuth2 handlers
│   │   └── service/                  ← 6 service classes
│   ├── src/main/resources/
│   │   └── application.yml
│   ├── src/test/                     ← 3 unit test classes
│   ├── .github/workflows/ci.yml      ← GitHub Actions (embedded MongoDB)
│   └── pom.xml
│
└── frontend/                         ← React + Vite client
    ├── src/
    │   ├── App.jsx                   ← Router + providers
    │   ├── context/                  ← AuthContext, NotificationContext
    │   ├── services/                 ← Axios service modules
    │   ├── utils/helpers.js          ← Formatters, badge helpers
    │   ├── components/
    │   │   ├── layout/               ← AppLayout, Sidebar, RouteGuards
    │   │   └── ui/                   ← Modal, DataTable, StatCard, etc.
    │   └── pages/
    │       ├── auth/                 ← LoginPage, OAuthCallbackPage
    │       ├── admin/                ← 4 admin panels
    │       └── *.jsx                 ← 8 user-facing pages
    ├── .github/workflows/ci.yml
    └── package.json
```

---

## Module ownership

| Member | Module | Backend | Frontend |
|--------|--------|---------|----------|
| Member 1 | A – Resources | `ResourceController`, `ResourceService`, `ResourceRepository`, `Resource`, `AvailabilityWindow` | `ResourcesPage`, `ResourceDetailPage`, `AdminResourcesPage` |
| Member 2 | B – Bookings | `BookingController`, `BookingService`, `BookingRepository`, `Booking` | `BookingsPage`, `NewBookingPage`, `AdminBookingsPage` |
| Member 3 | C – Tickets | `TicketController`, `CommentController`, `TicketService`, `FileStorageService`, `Ticket`, `Comment`, `TicketAttachment` | `TicketsPage`, `NewTicketPage`, `TicketDetailPage`, `AdminTicketsPage` |
| Member 4 | D+E – Notifications + Auth | `NotificationController`, `AdminUserController`, `NotificationService`, `UserService`, `security/`, `User`, `Notification` | `NotificationsPage`, `LoginPage`, `OAuthCallbackPage`, `AuthContext`, `Sidebar`, `AdminUsersPage` |

---

## API endpoints summary

| Method | Path | Auth | Module |
|--------|------|------|--------|
| GET | `/api/auth/me` | USER+ | E |
| GET | `/api/resources` | Public | A |
| GET/POST/PUT/DELETE | `/api/resources/{id}` | Public/ADMIN | A |
| GET | `/api/bookings/me` | USER+ | B |
| GET | `/api/bookings` | ADMIN | B |
| POST | `/api/bookings` | USER+ | B |
| PATCH | `/api/bookings/{id}/review` | ADMIN | B |
| DELETE | `/api/bookings/{id}` | USER+ | B |
| GET | `/api/tickets/me` | USER+ | C |
| GET | `/api/tickets` | ADMIN/TECH | C |
| POST | `/api/tickets` | USER+ | C |
| PATCH | `/api/tickets/{id}/status` | ADMIN/TECH | C |
| PATCH | `/api/tickets/{id}/assign` | ADMIN/TECH | C |
| POST | `/api/tickets/{id}/comments` | USER+ | C |
| PATCH/DELETE | `/api/comments/{id}` | Owner/ADMIN | C |
| GET | `/api/notifications` | USER+ | D |
| PATCH | `/api/notifications/{id}/read` | USER+ | D |
| PATCH | `/api/notifications/read-all` | USER+ | D |
| GET | `/api/admin/users` | ADMIN | E |
| PATCH | `/api/admin/users/{id}/role` | ADMIN | E |

---

## Running tests

```bash
cd backend
mvn test
# Uses flapdoodle embedded MongoDB — no external MongoDB needed for tests
```
