# Moji Casovi - Architecture & Implementation Plan

## 1. Data Model

### Database Schema (PostgreSQL via Supabase)

#### Core Tables

**users (Supabase Auth)**
- `id` (uuid, primary key) - from Supabase Auth
- `email` (text, unique)
- `full_name` (text, nullable)
- `avatar_url` (text, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**teachers** (extends users)
- `id` (uuid, primary key, references auth.users)
- `default_currency` (text, default: 'RSD')
- `timezone` (text, default: 'Europe/Belgrade')
- `google_calendar_id` (text, nullable) - selected calendar ID
- `google_refresh_token` (text, encrypted) - stored securely
- `google_access_token` (text, encrypted, nullable) - short-lived
- `google_token_expires_at` (timestamp, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**students**
- `id` (uuid, primary key)
- `teacher_id` (uuid, foreign key → teachers.id)
- `name` (text, required)
- `email` (text, nullable)
- `phone` (text, nullable)
- `default_lesson_price` (decimal(10,2), required) - price per lesson for this student
- `status` (enum: 'active', 'inactive', 'archived')
- `notes` (text, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)
- `deleted_at` (timestamp, nullable) - soft delete

**lessons**
- `id` (uuid, primary key)
- `teacher_id` (uuid, foreign key → teachers.id)
- `student_id` (uuid, nullable, foreign key → students.id) - null = "Nevezano"
- `google_event_id` (text, unique, nullable) - from Google Calendar
- `title` (text, nullable) - from Google event
- `start_time` (timestamp, required)
- `end_time` (timestamp, required)
- `duration_minutes` (integer, computed: end_time - start_time)
- `price` (decimal(10,2), required) - price at time of lesson (snapshot)
- `status` (enum: 'scheduled', 'completed', 'canceled', 'no_show')
- `notes` (text, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)
- `synced_at` (timestamp, nullable) - when synced from Google

**payments**
- `id` (uuid, primary key)
- `teacher_id` (uuid, foreign key → teachers.id)
- `student_id` (uuid, foreign key → students.id)
- `amount` (decimal(10,2), required, > 0)
- `currency` (text, default: 'RSD')
- `payment_date` (timestamp, required) - when payment was received
- `payment_method` (enum: 'cash', 'bank_transfer', 'card', 'other')
- `notes` (text, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

**lesson_payment_allocations** (optional, for v2 explicit tracking)
- `id` (uuid, primary key)
- `lesson_id` (uuid, foreign key → lessons.id)
- `payment_id` (uuid, foreign key → payments.id)
- `allocated_amount` (decimal(10,2), required)
- `created_at` (timestamp)

**Indexes:**
- `lessons.teacher_id`, `lessons.student_id`, `lessons.start_time`, `lessons.google_event_id`
- `payments.teacher_id`, `payments.student_id`, `payments.payment_date`
- `students.teacher_id`, `students.status`

**Row Level Security (RLS) Policies:**
- All tables: users can only access rows where `teacher_id = auth.uid()`
- Enforce at database level via Supabase RLS

---

## 2. Auth Strategy

### Approach: Supabase Auth + Google OAuth

**Why this approach:**
1. **Supabase Auth** provides built-in session management, JWT tokens, and secure cookie handling
2. **Google OAuth** integration for Calendar API access
3. **Server-side session validation** via Supabase client on each request
4. **No raw tokens in client** - refresh tokens stored server-side, encrypted

### Implementation Details:

**Authentication Flow:**
1. User clicks "Prijavi se sa Google" → redirects to Supabase Auth Google provider
2. Supabase handles OAuth flow and returns session
3. On first login, create `teachers` record if doesn't exist
4. Session stored in httpOnly cookies (Supabase handles this)

**Google Calendar OAuth (Additional Scope):**
1. In Settings, user clicks "Poveži Google Kalendar"
2. Initiate OAuth flow with additional scopes:
   - `https://www.googleapis.com/auth/calendar.readonly`
   - `https://www.googleapis.com/auth/calendar.events.readonly`
3. Store refresh token securely in `teachers.google_refresh_token` (encrypted)
4. Use refresh token to get access tokens server-side when syncing

**Token Management:**
- Access tokens: short-lived, fetched server-side when needed, not stored long-term
- Refresh tokens: stored encrypted in database, used to refresh access tokens
- Never expose tokens to client-side code

**Session Handling:**
- Use Supabase server client in Server Components and Server Actions
- Validate session on every protected route
- Redirect to `/login` if session invalid

---

## 3. API Endpoints / Server Actions

### Server Actions (Next.js App Router)

**Auth:**
- `signInWithGoogle()` - initiate Google OAuth
- `signOut()` - sign out user
- `getCurrentUser()` - get current teacher profile

**Students:**
- `createStudent(data: CreateStudentInput)` - create new student
- `updateStudent(id: string, data: UpdateStudentInput)` - update student
- `deleteStudent(id: string)` - soft delete student
- `getStudents(filters?: StudentFilters)` - list students with filters
- `getStudentById(id: string)` - get student with balance

**Lessons:**
- `getLessons(filters?: LessonFilters)` - list lessons (last 3 months default)
- `getLessonById(id: string)` - get lesson details
- `assignStudentToLesson(lessonId: string, studentId: string | null)` - assign/unassign student
- `updateLessonStatus(id: string, status: LessonStatus)` - update lesson status
- `syncGoogleCalendar()` - trigger calendar sync
- `getUnassignedLessons()` - get lessons without student

**Payments:**
- `createPayment(data: CreatePaymentInput)` - create payment
- `updatePayment(id: string, data: UpdatePaymentInput)` - update payment
- `deletePayment(id: string)` - delete payment
- `getPaymentsByStudent(studentId: string)` - get student's payments
- `getPayments(filters?: PaymentFilters)` - list all payments

**Dashboard:**
- `getDashboardMetrics()` - returns:
  - `weeklyEarnings` (decimal)
  - `monthlyEarnings` (decimal)
  - `studentsInDebt` (count)
  - `unpaidLessonsLast7Days` (count)
  - `incomeChartData` (array of { date, amount })

**Settings:**
- `connectGoogleCalendar()` - initiate Google Calendar OAuth
- `updateTeacherSettings(data: TeacherSettingsInput)` - update teacher settings
- `getTeacherSettings()` - get current settings

### Route Handlers (for external callbacks):

**`/api/auth/callback`** - Supabase auth callback
**`/api/google/callback`** - Google Calendar OAuth callback

---

## 4. Sync Strategy

### Google Calendar Sync Flow

**Initial Setup:**
1. Teacher connects Google Calendar in Settings
2. OAuth flow requests scopes: `calendar.readonly`, `calendar.events.readonly`
3. Store refresh token in `teachers.google_refresh_token`
4. Teacher selects which calendar to sync (store in `teachers.google_calendar_id`)

**Manual Sync Trigger:**
1. Teacher clicks "Sinhronizuj kalendar" button
2. Server action `syncGoogleCalendar()`:
   - Fetch access token using refresh token
   - Query Google Calendar API for events in range: [3 months ago, 2 weeks from now]
   - For each event:
     - Check if `lessons.google_event_id` exists
     - If exists: update lesson (status, times, title)
     - If not: create new lesson with `student_id = null` (unassigned)
   - Update `synced_at` timestamp

**Event → Lesson Mapping:**
- **v1 Approach:** Manual assignment
  - New events appear as lessons with `student_id = null`
  - Status: "Nevezano" (Unassigned)
  - Teacher assigns student via dropdown in Lessons page
  - When assigning, set `student_id` and compute `price` from `student.default_lesson_price`

**Status Determination:**
- `scheduled`: `start_time > NOW()`
- `completed`: `start_time < NOW()` and event not canceled
- `canceled`: Google event status = canceled OR manually marked
- `no_show`: manually set by teacher

**Sync Frequency:**
- Manual only in v1 (button click)
- Future: optional automatic daily sync (v2)

**Conflict Resolution:**
- If Google event is deleted → mark lesson as `canceled`
- If Google event time changes → update lesson times
- If lesson was manually edited, prefer manual data over Google (flag: `manually_edited`)

---

## 5. Balance Computation Strategy

### Balance Calculation Logic

**For each student, compute two balances:**

1. **Balance (Money):**
   ```
   balanceMoney = SUM(payments.amount WHERE payment_date <= NOW())
                - SUM(lessons.price WHERE status = 'completed' AND start_time <= NOW())
   ```

2. **Balance (Lessons):**
   ```
   balanceLessons = balanceMoney / student.default_lesson_price
   ```
   - Round to 2 decimal places for display
   - Positive = prepaid lessons
   - Negative = owed lessons

### Lesson Payment Coverage (v1)

**Chronological Coverage Algorithm:**
1. Order all payments and completed lessons by date (ascending)
2. Maintain running balance
3. For each completed lesson:
   - Check if running balance at lesson time >= lesson.price
   - If yes: mark as "Paid/Covered"
   - If no: mark as "Unpaid"
   - Subtract lesson.price from running balance

**Implementation:**
- Compute on-the-fly when displaying lessons
- Cache in a computed field `lesson.is_paid` (boolean) that updates when:
  - New payment added
  - Payment deleted
  - Lesson status changes to/from completed
  - Lesson price changes

**Edge Cases:**
- **Prepaid lessons:** Student pays 6000 RSD, default price 1000 RSD → +6 lessons
- **Late payments:** Student completes 2 lessons unpaid, then pays 2000 RSD → balance goes from -2 to 0
- **Price changes:** If student's default price changes, historical lessons keep their `price` snapshot
- **Partial payments:** v1 doesn't support partial lesson payments (v2 feature)

**Performance:**
- For dashboard: compute balances in SQL query (aggregate functions)
- For student detail: compute once per page load
- Consider materialized view or trigger-based `balance` column if performance issues

---

## 6. UI Routes/Pages Structure

### File Structure (Next.js App Router)

```
app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx          # Login page (Google OAuth)
│   └── layout.tsx            # Auth layout (no sidebar)
│
├── (dashboard)/
│   ├── layout.tsx            # Dashboard layout (sidebar + topbar)
│   ├── dashboard/
│   │   └── page.tsx          # Dashboard home (metrics + chart)
│   ├── students/
│   │   ├── page.tsx          # Students list
│   │   └── [id]/
│   │       └── page.tsx      # Student details (tabs: Časovi, Uplate)
│   ├── lessons/
│   │   └── page.tsx          # Lessons list (last 3 months)
│   └── settings/
│       └── page.tsx          # Settings (Google Calendar, preferences)
│
├── api/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts      # Supabase auth callback
│   └── google/
│       └── callback/
│           └── route.ts      # Google Calendar OAuth callback
│
├── layout.tsx                # Root layout (providers)
├── page.tsx                  # Redirect to /dashboard or /login
└── globals.css               # Global styles

components/
├── layout/
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── Topbar.tsx            # Top navigation bar
│   └── DashboardLayout.tsx   # Wrapper for dashboard pages
│
├── dashboard/
│   ├── MetricCard.tsx        # Reusable metric card
│   ├── IncomeChart.tsx       # Chart component
│   └── RecentLessons.tsx     # Recent lessons list
│
├── students/
│   ├── StudentsTable.tsx     # Students list table
│   ├── StudentForm.tsx       # Create/Edit student form
│   ├── StudentDetailsTabs.tsx # Tabs component
│   ├── LessonsTab.tsx        # Lessons list for student
│   ├── PaymentsTab.tsx       # Payments list + add payment
│   └── PaymentDialog.tsx     # Add/Edit payment dialog
│
├── lessons/
│   ├── LessonsTable.tsx      # Lessons list table
│   └── AssignStudentDialog.tsx # Assign student to lesson
│
├── settings/
│   ├── GoogleCalendarSection.tsx # Google Calendar connection
│   └── PreferencesSection.tsx    # Default settings
│
└── ui/                       # Reusable MUI components
    ├── Button.tsx
    ├── TextField.tsx
    └── ...

lib/
├── supabase/
│   ├── client.ts             # Supabase client (browser)
│   ├── server.ts             # Supabase server client
│   └── middleware.ts         # Auth middleware
│
├── prisma/
│   └── client.ts             # Prisma client singleton
│
├── google/
│   ├── auth.ts               # Google OAuth helpers
│   └── calendar.ts           # Google Calendar API client
│
├── actions/                  # Server actions
│   ├── auth.ts
│   ├── students.ts
│   ├── lessons.ts
│   ├── payments.ts
│   ├── dashboard.ts
│   └── settings.ts
│
├── utils/
│   ├── balance.ts            # Balance calculation utilities
│   ├── validation.ts         # Zod schemas
│   └── formatters.ts         # Date, currency formatters
│
└── types/
    └── index.ts              # TypeScript types

prisma/
├── schema.prisma             # Prisma schema
└── migrations/               # Migration files
```

### Page Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Redirect | Redirects to `/dashboard` if authenticated, else `/login` |
| `/login` | LoginPage | Google OAuth login |
| `/dashboard` | DashboardPage | Metrics cards, chart, recent lessons |
| `/dashboard/students` | StudentsPage | Students list with filters |
| `/dashboard/students/[id]` | StudentDetailsPage | Student details with tabs |
| `/dashboard/lessons` | LessonsPage | Lessons list (last 3 months) |
| `/dashboard/settings` | SettingsPage | Google Calendar, preferences |

---

## 7. Development Phases

### Phase 1: Project Setup & Foundation
**Goal:** Working Next.js app with Supabase, Prisma, MUI, and auth

**Tasks:**
1. Initialize Next.js project with TypeScript
2. Install dependencies: MUI, Prisma, Supabase client, Zod
3. Setup Supabase project and get credentials
4. Configure Prisma with Supabase connection
5. Create Prisma schema (all tables)
6. Run initial migration
7. Setup MUI theme with Serbian locale
8. Create root layout with MUI theme provider
9. Setup Supabase client (server + browser)
10. Implement basic auth flow (Supabase Auth)
11. Create login page with Google OAuth
12. Create protected route middleware
13. Test: login → redirect to dashboard

**Deliverable:** User can log in with Google and see empty dashboard

---

### Phase 2: Database & Auth Completion
**Goal:** Complete auth setup and teacher profile management

**Tasks:**
1. Create `teachers` table migration
2. Auto-create teacher profile on first login
3. Implement `getCurrentUser()` server action
4. Create dashboard layout (sidebar + topbar)
5. Add navigation menu (Serbian labels)
6. Create placeholder dashboard page
7. Implement sign out functionality
8. Test: full auth flow, session persistence

**Deliverable:** Authenticated users see dashboard layout with navigation

---

### Phase 3: Students CRUD
**Goal:** Full students management

**Tasks:**
1. Create Zod schemas for student validation
2. Implement `createStudent()` server action
3. Implement `getStudents()` server action
4. Implement `updateStudent()` server action
5. Implement `deleteStudent()` server action (soft delete)
6. Create StudentsTable component
7. Create StudentForm component (dialog)
8. Create StudentsPage with filters (status, search)
9. Add "Dodaj učenika" button
10. Test: CRUD operations, validation, error handling

**Deliverable:** Teacher can create, view, edit, and deactivate students

---

### Phase 4: Payments & Balance Logic
**Goal:** Payment tracking and balance calculation

**Tasks:**
1. Create Zod schemas for payment validation
2. Implement `createPayment()` server action
3. Implement `updatePayment()` server action
4. Implement `deletePayment()` server action
5. Implement `getPaymentsByStudent()` server action
6. Create balance calculation utility functions
7. Create PaymentDialog component
8. Create PaymentsTab component (for student details)
9. Implement balance display (money + lessons)
10. Test: add payment, verify balance updates correctly

**Deliverable:** Teacher can add payments and see student balances

---

### Phase 5: Lessons Management
**Goal:** Lessons CRUD and student assignment

**Tasks:**
1. Create Zod schemas for lesson validation
2. Implement `createLesson()` server action (manual)
3. Implement `getLessons()` server action with filters
4. Implement `assignStudentToLesson()` server action
5. Implement `updateLessonStatus()` server action
6. Create LessonsTable component
7. Create AssignStudentDialog component
8. Create LessonsPage with filters
9. Implement lesson payment coverage calculation
10. Display "Plaćeno" / "Neplaćeno" status
11. Test: create lessons, assign students, update status

**Deliverable:** Teacher can manage lessons and assign students

---

### Phase 6: Student Details Page
**Goal:** Complete student detail view with tabs

**Tasks:**
1. Create StudentDetailsPage layout
2. Implement `getStudentById()` with balance
3. Create StudentDetailsTabs component
4. Create LessonsTab component (student's lessons)
5. Integrate PaymentsTab (from Phase 4)
6. Display current balance prominently
7. Show next scheduled lessons
8. Test: navigation, tabs, data display

**Deliverable:** Teacher can view complete student profile with lessons and payments

---

### Phase 7: Google Calendar Integration
**Goal:** Sync lessons from Google Calendar

**Tasks:**
1. Setup Google OAuth credentials
2. Create Google Calendar OAuth flow
3. Implement `connectGoogleCalendar()` server action
4. Store refresh token securely (encrypted)
5. Create Google Calendar API client utility
6. Implement `syncGoogleCalendar()` server action
7. Create sync button in Settings page
8. Handle event → lesson mapping (unassigned initially)
9. Update existing lessons on re-sync
10. Handle canceled events
11. Test: connect calendar, sync, assign students

**Deliverable:** Teacher can sync calendar and lessons appear as unassigned

---

### Phase 8: Dashboard Metrics
**Goal:** Dashboard with real metrics and chart

**Tasks:**
1. Implement `getDashboardMetrics()` server action
2. Calculate weekly earnings (last 7 days)
3. Calculate monthly earnings (current month)
4. Count students in debt (balance < 0)
5. Count unpaid lessons (last 7 days)
6. Generate income chart data (last 30 days, daily)
7. Create MetricCard component
8. Create IncomeChart component (MUI Charts or Recharts)
9. Create RecentLessons component
10. Update DashboardPage with all metrics
11. Test: verify calculations, chart rendering

**Deliverable:** Dashboard shows accurate metrics and income chart

---

### Phase 9: Settings Page
**Goal:** Complete settings management

**Tasks:**
1. Create SettingsPage layout
2. Implement Google Calendar connection UI
3. Implement calendar selection dropdown
4. Implement `updateTeacherSettings()` server action
5. Add default currency selector
6. Add timezone selector
7. Display current sync status
8. Test: connect calendar, update settings

**Deliverable:** Teacher can manage all settings

---

### Phase 10: Polish & Edge Cases
**Goal:** Error handling, validation, UI polish

**Tasks:**
1. Add loading states to all async operations
2. Add error boundaries
3. Add toast notifications (MUI Snackbar)
4. Validate all forms with Zod
5. Add Serbian error messages
6. Handle edge cases:
   - No students
   - No lessons
   - No payments
   - Calendar sync fails
   - OAuth errors
7. Add empty states to all pages
8. Improve responsive design
9. Add loading skeletons
10. Final testing: all flows, edge cases

**Deliverable:** Production-ready app with proper error handling

---

## 8. Security Considerations

### Row-Level Security (RLS)
- Enable RLS on all tables in Supabase
- Create policies: `teacher_id = auth.uid()`
- Test: users cannot access other teachers' data

### Input Validation
- Use Zod schemas for all server actions
- Validate on both client and server
- Sanitize user inputs

### Token Security
- Never store Google tokens in localStorage
- Encrypt refresh tokens in database
- Use server-side only for token operations
- Rotate tokens if compromised

### API Security
- All server actions validate session
- Check `teacher_id` ownership on every operation
- Rate limiting (Supabase handles this)

---

## 9. Technology Choices Justification

### Prisma vs Supabase Client
**Choice: Prisma**
**Reasoning:**
- Type-safe queries and migrations
- Better developer experience
- Easier to maintain schema
- Can still use Supabase features (RLS, Auth)
- Migration history in code

### MUI (Material UI)
**Reasoning:**
- Comprehensive component library
- Good admin dashboard components
- Theming support
- Accessibility built-in
- Active community

### Server Actions vs API Routes
**Choice: Server Actions (primary), API Routes (for callbacks)**
**Reasoning:**
- Server Actions: simpler, type-safe, no route files needed
- API Routes: needed for OAuth callbacks (external redirects)

---

## 10. Edge Cases & Business Logic

### Edge Cases to Handle:

1. **Student deleted but has lessons/payments:**
   - Soft delete only
   - Show "Arhivirano" status
   - Keep historical data

2. **Lesson price changes:**
   - Store `price` snapshot in lessons table
   - Balance uses historical prices

3. **Multiple payments before lessons:**
   - Running balance accumulates
   - Lessons consume from balance chronologically

4. **Payment after lesson completed:**
   - Balance goes negative, then positive
   - Lesson marked as unpaid initially, then paid when balance covers it

5. **Google Calendar event deleted:**
   - Mark lesson as `canceled`
   - Don't delete lesson (keep history)

6. **Sync conflicts:**
   - If lesson manually edited, prefer manual data
   - Flag `manually_edited` to prevent overwrite

7. **Timezone handling:**
   - Store all timestamps in UTC
   - Display in teacher's timezone
   - Google Calendar events in event timezone

---

## 11. Future Enhancements (v2+)

- Automatic daily calendar sync
- Email notifications for unpaid lessons
- Student portal (separate app)
- Recurring payment plans
- Partial lesson payments
- Export to PDF/Excel
- Multi-currency support
- Lesson notes and materials
- Attendance tracking
- Analytics and reports

---

## Next Steps

After reviewing this plan, we'll proceed with Phase 1 implementation.

