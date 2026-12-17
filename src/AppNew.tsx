import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Providers } from './app/providers/Providers'
import { AuthProvider } from './features/auth/AuthProvider'
import { ProtectedRoute } from './app/ProtectedRoute'
import { SignInPage } from './features/auth/SignInPage'
import { AppLayout } from './components/layout/AppLayout'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { TasksPage } from './features/tasks/TasksPage'
import { ProjectsPage } from './features/projects/ProjectsPage'
import { GoalsPage } from './features/goals/GoalsPage'
import { JournalPage } from './features/journal/JournalPage'
import { TimeTrackingPage } from './features/time-tracking/TimeTrackingPage'
import { CalendarPage } from './features/calendar/CalendarPage'
import { AnalyticsPage } from './features/analytics/AnalyticsPage'
import { SearchPage } from './features/search/SearchPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { UsersPage } from './features/users/UsersPage'
import { ArchivePage } from './features/archive/ArchivePage'
import { NotificationsPage } from './features/notifications/NotificationsPage'

function NotFound() { return <div className="app-loading"><h1>Page not found</h1><a href="/">Return home</a></div> }

export default function App() {
  return <Providers><AuthProvider><BrowserRouter><Routes>
    <Route path="/signin" element={<SignInPage />} />
    <Route element={<ProtectedRoute />}><Route element={<AppLayout />}>
      <Route index element={<DashboardPage />} />
      <Route path="my-day" element={<TasksPage myDay />} />
      <Route path="tasks" element={<TasksPage />} />
      <Route path="projects" element={<ProjectsPage />} />
      <Route path="goals" element={<GoalsPage />} />
      <Route path="calendar" element={<CalendarPage />} />
      <Route path="journal" element={<JournalPage />} />
      <Route path="time" element={<TimeTrackingPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="search" element={<SearchPage />} />
      <Route path="archive" element={<ArchivePage />} />
      <Route path="notifications" element={<NotificationsPage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="users" element={<UsersPage />} />
      <Route path="*" element={<NotFound />} />
    </Route></Route>
    <Route path="*" element={<Navigate to="/signin" replace />} />
  </Routes></BrowserRouter></AuthProvider></Providers>
}
