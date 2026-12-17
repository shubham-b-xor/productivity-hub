# Project: Productivity Hub – Personal Task, Goal and Work Tracking Application

## 1. Project Overview

Build a complete, production-ready, modern, responsive web application called **Productivity Hub**.

The application will be used primarily for personal productivity and work management. It should help users organize daily tasks, manage projects, track goals, document daily work, monitor productivity and maintain a history of their accomplishments.

The application must support multiple independent user accounts, but registration and user creation must be controlled exclusively by the application owner.

### Primary objectives

1. Manage daily tasks efficiently.
2. Organize work into projects and categories.
3. Set and track short-term and long-term goals.
4. Document daily work and accomplishments.
5. Track time spent on activities.
6. Monitor pending, overdue and completed work.
7. Review historical productivity.
8. Maintain a searchable record of all work.
9. Support multiple users with complete data isolation.
10. Provide an excellent experience on mobile, tablet and desktop.

### Important development instructions

- Build an actual working application, not just a UI prototype.
- Implement all core features with persistent database storage.
- Do not use hardcoded sample data as the final data source.
- Do not use browser localStorage as the primary database.
- Do not leave buttons or navigation elements non-functional.
- Do not implement fake charts or analytics.
- Follow clean architecture and reusable component practices.
- Use simple, maintainable code.
- Prioritize usability over unnecessary complexity.
- Do not introduce paid services or dependencies that require subscriptions.
- Keep all secrets and service-role credentials on the server side.
- Inspect the existing workspace before creating or modifying files.
- If the workspace is empty, initialize the project.
- If an existing project is present, preserve useful existing work.

---

# 2. Technology Stack

## Frontend

- React
- TypeScript
- Vite
- React Router
- Redux Toolkit for shared application state where appropriate
- TanStack Query for server data fetching and caching
- React Hook Form
- Zod
- Tailwind CSS
- shadcn/ui
- Lucide React
- Recharts
- date-fns

## Backend and database

Use Supabase.

Components:
- Supabase Authentication
- PostgreSQL database
- Supabase Row Level Security (RLS)
- Supabase Edge Functions

A separate Express backend is not required initially.

Use Supabase directly from the frontend for operations protected by appropriate RLS policies.

All privileged operations, particularly user creation, must be performed through secure Edge Functions.

## Deployment

- GitHub
- Vercel
- Supabase

Target deployment using free-tier services.

---

# 3. Application Design and User Experience

The application must have a modern, intuitive and premium-looking interface.

Avoid making it look like a generic admin dashboard.

## 3.1 Design direction

Use a modern productivity SaaS design language.

- Clean and minimal interface.
- Good visual hierarchy.
- Comfortable spacing.
- Rounded cards and controls.
- Subtle borders and shadows.
- Consistent typography.
- Meaningful use of colors.
- Smooth but restrained transitions.
- Clear visual feedback.
- Professional appearance.

Suggested styling:
- Font: Inter.
- Background: neutral light gray or off-white.
- Primary color: modern indigo or blue.
- Success: green.
- Warning: amber.
- Danger: red.
- Cards: white with subtle borders.

Avoid excessive gradients, oversized headings and unnecessary animations.

## 3.2 Mobile-first responsive design

The frontend MUST be fully mobile-friendly.

Do not simply shrink the desktop layout to fit a mobile screen.

### Desktop
- Fixed or collapsible left sidebar.
- Main content area.
- Optional right-side detail panel.
- Responsive dashboard grids.
- Tables where appropriate.

### Tablet
- Collapsible sidebar.
- Responsive card layouts.
- Reduced dashboard columns.
- Touch-friendly controls.

### Mobile
- Compact top navigation.
- Bottom navigation for primary sections.
- Slide-out navigation drawer for secondary sections.
- Full-width content cards.
- Single-column dashboard.
- Mobile-friendly forms.
- Bottom sheets or full-screen dialogs.
- Floating action button for creating a task.
- No horizontal scrolling for normal content.
- Touch targets ideally around 44px or larger.
- Proper handling of the mobile keyboard.

Test layouts at approximately 360px, 390px, 768px, 1024px and 1440px widths.

## 3.3 Themes

Support:
- Light theme.
- Dark theme.
- System theme.

Persist the selected theme in user preferences.

## 3.4 Accessibility

Implement:
- Semantic HTML.
- Accessible form labels.
- Keyboard navigation.
- Visible focus states.
- Sufficient color contrast.
- Screen-reader-friendly controls.
- Accessible modal dialogs.

---

# 4. Application Navigation

Main navigation:

1. Dashboard
2. My Day
3. Tasks
4. Projects
5. Goals
6. Calendar
7. Work Journal
8. Time Tracking
9. Analytics
10. Search

Secondary navigation:

1. Archive
2. Settings
3. User Management (Owner only)

Desktop should use a sidebar.

Mobile should use bottom navigation:

- Home
- My Day
- Tasks
- Projects
- More

The More section should contain remaining navigation options.

---

# 5. Authentication and User Management

Support multiple users with owner-controlled registration.

Public registration must be disabled.

## Roles

- OWNER
- USER

Owner can:
- Invite or create users.
- View user management.
- Activate or deactivate users.
- Manage account information.

Regular users can manage their own productivity data.

## Initial owner setup

- Create the first owner account securely.
- Do not hardcode credentials.
- Do not expose service-role keys in frontend environment variables.
- Implement one-time owner initialization.
- Prevent users from promoting themselves to OWNER.

The initial owner can be created through the Supabase dashboard, followed by secure role assignment.

## User invitations

Create an Owner-only User Management screen.

Features:
- Add user.
- Enter name and email.
- Send invitation.
- User accepts invitation and sets password.
- Activate/deactivate user.
- View account status.
- View creation date.

Use Supabase Edge Functions.

The invitation function must:
1. Verify caller authentication.
2. Verify OWNER role.
3. Validate invitation details.
4. Use Supabase Admin API securely.
5. Return a safe response.
6. Never expose the service-role key.

Deactivated users must not be able to access the application.

---

# 6. Dashboard

Create a comprehensive productivity dashboard.

Include:

### Welcome section
- Greeting based on local time.
- User name.
- Current date.

### Summary cards
- Total tasks.
- Completed today.
- Pending tasks.
- Overdue tasks.
- Active projects.
- Active goals.

### Today's Tasks
- Title.
- Priority.
- Status.
- Due time.
- Project.
- Quick completion action.

### Task Completion Chart
Daily task completion trend for the last seven days.

### Weekly Productivity
- Tasks created.
- Tasks completed.
- Completion percentage.
- Time tracked.

### Active Projects
Project name, status and progress.

### Goals Progress
Active goals and progress indicators.

### Recent Activity
- Task created.
- Task completed.
- Project updated.
- Goal achieved.
- Journal entry added.

### Quick Actions
- Add Task.
- Add Project.
- Add Goal.
- Write Journal Entry.
- Start Timer.

All figures must be calculated from actual database records.

---

# 7. Task Management

Implement complete CRUD functionality.

## Task fields

- id
- user_id
- title
- description
- status
- priority
- start_date
- due_date
- due_time
- project_id
- category_id
- estimated_minutes
- actual_minutes
- is_recurring
- recurrence_rule
- parent_task_id
- completed_at
- archived_at
- created_at
- updated_at

## Status

- TODO
- IN_PROGRESS
- BLOCKED
- COMPLETED
- CANCELLED

## Priority

- LOW
- MEDIUM
- HIGH
- CRITICAL

## Task views

### List View

Support sorting, filtering, searching, inline status updates, editing, deletion and bulk actions.

### Kanban View

Columns:
- To Do
- In Progress
- Blocked
- Completed

Support drag-and-drop and persist changes.

### Calendar View

Show tasks by due date.

### My Day

Show:
- Today's scheduled tasks.
- Overdue tasks.
- Tasks marked for today.
- Tasks completed today.

Allow users to add tasks to My Day independently of their due dates.

## Task creation

Fields:
- Title (required).
- Description.
- Priority.
- Status.
- Start date.
- Due date.
- Due time.
- Project.
- Category.
- Estimated time.
- Recurrence.
- Subtasks.

Validate required fields, dates, time and ownership of associated records.

Support quick task creation.

## Subtasks

Support one nesting level.

Display parent task, subtasks and completion progress.

## Recurring tasks

Support daily, weekly, monthly and custom intervals.

Completing a recurring task must create its next occurrence without destroying historical completion data.

---

# 8. Project Management

## Project fields

- id
- user_id
- name
- description
- status
- priority
- start_date
- target_date
- color
- created_at
- updated_at
- archived_at

Statuses:
- PLANNING
- ACTIVE
- ON_HOLD
- COMPLETED
- CANCELLED

Features:
- Create project.
- Edit project.
- Archive project.
- Delete project with confirmation.
- Associate tasks.
- Track milestones.
- View project progress.
- View project notes.

Project details should display:
- Overview.
- Status.
- Dates.
- Overall progress.
- Total tasks.
- Completed tasks.
- Pending tasks.
- Overdue tasks.
- Milestones.
- Recent activity.

Calculate progress using completed and total non-cancelled tasks.

---

# 9. Goals and Milestones

Support personal and professional goals.

Goal types:
- PERSONAL
- PROFESSIONAL
- LEARNING
- PROJECT
- HABIT
- OTHER

Goal statuses:
- NOT_STARTED
- IN_PROGRESS
- COMPLETED
- ON_HOLD
- CANCELLED

Fields:
- id
- user_id
- title
- description
- goal_type
- status
- start_date
- target_date
- target_value
- current_value
- unit
- created_at
- updated_at

Features:
- Create and edit goals.
- Track progress.
- Add milestones.
- Link projects and tasks.
- Set target dates.
- View progress history.
- Complete and archive goals.

Support manually updated and automatically calculated progress.

---

# 10. Daily Work Journal

Create a daily journal for documenting actual work.

Fields:
- id
- user_id
- entry_date
- title
- work_summary
- accomplishments
- challenges
- blockers
- learnings
- tomorrow_plan
- mood
- created_at
- updated_at

Features:
- Create and edit daily journal.
- View historical entries.
- Search entries.
- Filter by date.
- Associate projects.
- Associate completed tasks.
- Display daily work summary.

Use a distraction-free editor.

Sections:
1. What did I work on today?
2. What did I accomplish?
3. What challenges did I face?
4. What is still pending?
5. What did I learn?
6. What should I focus on tomorrow?

Implement autosave with visible saving, saved and error states.

Prevent loss of unsaved content.

---

# 11. Time Tracking

Implement:

- Start timer.
- Pause timer.
- Resume timer.
- Stop timer.
- Associate timer with task.
- Add manual entries.
- View time history.
- View project-wise time.
- Compare estimated and actual time.

Time entry fields:
- id
- user_id
- task_id
- project_id
- description
- start_time
- end_time
- duration_seconds
- entry_type
- created_at

Prevent multiple active timers for one user.

Persist timer state and calculate elapsed time from timestamps, not JavaScript intervals.

---

# 12. Calendar

Create a unified calendar displaying:

- Task due dates.
- Task start dates.
- Project deadlines.
- Goal deadlines.
- Milestones.

Support month, week and day views.

Clicking an item should open its details.

Provide filters for different item types.

Use a compact agenda view on mobile.

---

# 13. Analytics and Reports

Implement real-data analytics.

Daily:
- Tasks created.
- Tasks completed.
- Pending tasks.
- Overdue tasks.

Weekly:
- Completion trend.
- Work hours.
- Project distribution.
- Average daily completion.

Monthly:
- Tasks completed.
- Completion rate.
- Time spent.
- Most productive days.
- Project progress.
- Goal completion.

Use Recharts.

Charts:
- Line chart for completion trends.
- Bar chart for daily tasks.
- Donut chart for status distribution.
- Bar chart for project time.
- Progress bars for goals.

Date filters:
- Last 7 days.
- Last 30 days.
- Last 90 days.
- Custom range.

Respect user-level data isolation.

---

# 14. Global Search

Search across:
- Tasks.
- Projects.
- Goals.
- Journal entries.

Requirements:
- Debounced search.
- Categorized results.
- Highlight matches.
- Navigate to selected result.
- Search only current user's data.

---

# 15. Notifications and Reminders

Implement in-app notifications.

Support:
- Upcoming task reminders.
- Overdue task indicators.
- Project deadlines.
- Goal deadlines.

Do not introduce paid email, SMS or push services.

Do not claim background scheduled reminders work unless a real backend scheduler is implemented.

---

# 16. Settings

## Profile
- Name.
- Email.
- Profile image (optional).

## Preferences
- Theme.
- Date format.
- Time format.
- Time zone.
- First day of week.
- Default priority.

## Account
- Change password.
- Sign out.
- Account information.

## Data Management

Export:
- Tasks.
- Projects.
- Goals.
- Journal entries.
- Time entries.

Support JSON and CSV.

Export only the current user's data.

---

# 17. Database Design

Create PostgreSQL migrations for all tables.

Use UUID primary keys.

Suggested tables:

1. profiles
2. categories
3. projects
4. goals
5. tasks
6. milestones
7. goal_tasks
8. daily_journal
9. time_entries
10. task_day_assignments
11. activity_logs
12. notifications

Every user-owned record must contain user_id referencing profiles.

Use appropriate:
- Foreign keys.
- Indexes.
- Unique constraints.
- Check constraints.
- Deletion behavior.

Use TIMESTAMPTZ for timestamps and DATE for date-only fields.

Implement the complete schema for the fields and relationships described in the relevant feature sections.

---

# 18. Database Security – Mandatory

Enable RLS on every user-owned table.

Policies must enforce:

- Users can only read their own records.
- Users can only insert their own records.
- Users can only update their own records.
- Users can only delete their own records.
- Referenced projects must belong to the same user.
- Referenced tasks must belong to the same user.
- Users cannot change their own role.
- Users cannot change their own account activation status.

Use auth.uid() to validate ownership.

Do not trust frontend-supplied user_id.

Owner operations must use server-side role verification.

Use protected role storage and prevent modification through ordinary profile updates.

Test authorization boundaries manually and through automated security checks.

---

# 19. Frontend Project Structure

Use feature-based architecture.

src/
  app/
    App.tsx
    router.tsx
    providers/
    store/
    hooks/

  components/
    ui/
    layout/
    common/
    charts/
    forms/

  features/
    auth/
    dashboard/
    tasks/
    projects/
    goals/
    journal/
    time-tracking/
    calendar/
    analytics/
    notifications/
    settings/
    users/

  lib/
    supabase/
    validations/
    date/
    utils/

  styles/
  types/

supabase/
  migrations/
  functions/
    invite-user/

Use reusable components.

Keep API and database operations outside presentation components.

Use TypeScript strict mode.

Avoid any unless necessary.

---

# 20. State Management and Data Fetching

Use TanStack Query for server state.

Use Redux Toolkit for genuinely shared client-side state:

- Sidebar state.
- Global UI preferences.
- Shared filters.
- Application UI state.

Do not unnecessarily copy Supabase data into Redux.

Implement:
- Proper query keys.
- Query invalidation.
- Loading indicators.
- Error handling.
- Empty states.
- Safe optimistic updates.
- Pagination.
- Debounced search.

---

# 21. Forms and Validation

Use React Hook Form and Zod.

Every form must have:
- Labels.
- Validation.
- Required-field indicators.
- Loading states.
- Success feedback.
- Error feedback.
- Cancel actions.

Avoid browser alert() and prompt().

Use consistent confirmation dialogs for destructive operations.

---

# 22. Performance and Code Quality

Implement:

- Route-based code splitting.
- Lazy loading.
- Optimized React rendering.
- Pagination.
- Database indexes.
- Query caching.
- Debounced search.
- Avoid unnecessary re-renders.
- Avoid unnecessary API requests.
- Optimized charts.
- Responsive image handling.

Configure:
- ESLint.
- Prettier.
- TypeScript strict checks.
- Git ignore.
- Environment variable validation.

Keep components modular and maintainable.

---

# 23. Error Handling

All major screens must handle:

- Loading.
- Empty data.
- Errors.
- Success.
- Unauthorized access.
- Network failures.

Implement:
- Global error boundary.
- Toast notifications.
- Loading skeletons.
- Not-found page.
- Unauthorized page.
- Session expiration handling.

Do not silently swallow errors.

---

# 24. Development Seed Data

Create optional development seed data.

It must:
- Be marked as development data.
- Never be inserted automatically in production.
- Be scoped to a development user.
- Cover all major modules.

Provide clean empty states for new accounts.

---

# 25. Implementation Phases

Implement in the following order.

## Phase 1 – Foundation

- Initialize React + TypeScript + Vite.
- Configure Tailwind CSS and shadcn/ui.
- Configure routing.
- Build responsive layout.
- Build design system.
- Configure Supabase.
- Create database migrations.
- Implement authentication.
- Implement owner setup.
- Implement RLS policies.
- Implement user invitations.

## Phase 2 – Core Productivity

- Dashboard.
- Task CRUD.
- Task list.
- Kanban.
- My Day.
- Categories.
- Search and filters.
- Subtasks.

## Phase 3 – Projects and Goals

- Project management.
- Project details.
- Milestones.
- Goal management.
- Goal progress.
- Task-goal relationships.

## Phase 4 – Work Documentation

- Daily journal.
- Journal history.
- Time tracking.
- Timer persistence.
- Calendar.

## Phase 5 – Analytics

- Dashboard metrics.
- Weekly reports.
- Monthly reports.
- Project analytics.
- Goal analytics.
- Charts.

## Phase 6 – Finalization

- Settings.
- Theme preferences.
- Export functionality.
- Notifications.
- Responsive refinements.
- Performance optimization.
- Accessibility.
- Final security verification.

---

# 26. Deployment Requirements

Use Vercel for frontend hosting and Supabase for backend services.

## Frontend

- Connect GitHub repository.
- Configure Vite build.
- Configure production environment variables.
- Enable automatic deployments.
- Configure SPA route fallback if needed.

## Supabase

- Create production project.
- Apply migrations.
- Enable RLS.
- Disable public sign-ups.
- Configure authentication.
- Create initial owner.
- Deploy Edge Functions.
- Configure secrets.
- Configure redirect URLs.

## Environment variables

Frontend .env.local:

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

Never expose:
- Supabase service-role key.
- Database password.
- Administrative secrets.

Keep privileged secrets exclusively in Edge Function secrets.

---

# 27. Required Development Commands

Provide these package.json scripts:

- npm run dev
- npm run build
- npm run preview
- npm run lint
- npm run typecheck

The application must run locally using:

npm install
npm run dev

Production build:

npm run build

---

# 28. Acceptance Criteria

The application is complete only when:

1. Modern and polished UI.
2. Fully responsive mobile, tablet and desktop layouts.
3. Owner authentication works.
4. Owner can invite users.
5. Public registration is disabled.
6. Users can only access their own records.
7. Tasks support CRUD.
8. Projects and goals work.
9. Journal persists data.
10. Time tracking works across refreshes.
11. Calendar displays actual data.
12. Analytics use actual records.
13. Search works.
14. Export works.
15. Theme switching works.
16. Navigation works.
17. No non-functional buttons.
18. No exposed secrets.
19. RLS is implemented and verified.
20. Production build succeeds.
21. Free-tier deployment works.

---

# 29. Final Instructions to the Coding Agent

Work autonomously through the implementation phases.

For each phase:

1. Inspect existing implementation.
2. Implement required functionality.
3. Run TypeScript checks.
4. Run linting.
5. Fix errors before moving forward.
6. Verify the functionality in the running application.
7. Maintain a simple implementation checklist for your own progress.

Do not stop after creating a project skeleton or static UI.

If external service credentials or manual configuration are required, implement the integration and clearly identify the required configuration.

Do not fabricate credentials or claim an integration works without verifying it.

Do not skip security implementation.

Prioritize a fully working core application over partially implemented advanced features.

At completion, provide:
- Final project structure.
- Implemented feature list.
- Database migration summary.
- Security implementation summary.
- Commands to run locally.
- Build and deployment steps.
- Any remaining manual configuration.

The final result must be a polished, genuinely usable, mobile-friendly personal productivity application with secure owner-controlled multi-user support and free-tier deployment capability.