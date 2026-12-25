import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./routes/ProtectedRoute";

// Public pages
import HomePage from "./pages/public/HomePage";
import ExploreJobsPage from "./pages/public/ExploreJobsPage";
import JobDetailPage from "./pages/public/JobDetailPage";
import ExploreSkillsPage from "./pages/public/ExploreSkillsPage";
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterBusinessPage,
  RegisterStudentPage,
  ResetPasswordPage,
} from "./pages/public/AuthPages";
import {
  AboutPage,
  ContactPage,
  HowItWorksPage,
  PrivacyPage,
  TermsPage,
} from "./pages/public/InfoPages";
import PublicPortfolioPage from "./pages/public/PublicPortfolioPage";

// Shared dashboard pages
import NotificationsPage from "./pages/shared/NotificationsPage";
import SettingsPage from "./pages/shared/SettingsPage";

// Student pages
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfilePage from "./pages/student/StudentProfilePage";
import StudentSkillsPage from "./pages/student/StudentSkillsPage";
import StudentPortfolioPage from "./pages/student/StudentPortfolioPage";
import RecommendedJobsPage from "./pages/student/RecommendedJobsPage";
import StudentApplicationsPage from "./pages/student/StudentApplicationsPage";
import SkillAssessmentsPage from "./pages/student/SkillAssessmentsPage";
import CertificatesPage from "./pages/student/CertificatesPage";

// Business pages
import BusinessDashboard from "./pages/business/BusinessDashboard";
import BusinessProfilePage from "./pages/business/BusinessProfilePage";
import PostJobPage from "./pages/business/PostJobPage";
import ManageJobsPage from "./pages/business/ManageJobsPage";
import ApplicantsPage from "./pages/business/ApplicantsPage";
import RecommendedStudentsPage from "./pages/business/RecommendedStudentsPage";
import BusinessReviewsPage from "./pages/business/BusinessReviewsPage";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminJobsPage from "./pages/admin/AdminJobsPage";
import AdminSkillsPage from "./pages/admin/AdminSkillsPage";
import AdminCertificatesPage from "./pages/admin/AdminCertificatesPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";
import AdminReviewsPage from "./pages/admin/AdminReviewsPage";

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/jobs" element={<ExploreJobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailPage />} />
                <Route path="/skills" element={<ExploreSkillsPage />} />
                <Route path="/portfolio/:studentId" element={<PublicPortfolioPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register/student" element={<RegisterStudentPage />} />
                <Route path="/register/business" element={<RegisterBusinessPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>

              {/* Student Dashboard Routes */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/student/dashboard" replace />} />
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="profile" element={<StudentProfilePage />} />
                <Route path="skills" element={<StudentSkillsPage />} />
                <Route path="portfolio" element={<StudentPortfolioPage />} />
                <Route path="jobs" element={<ExploreJobsPage detailBasePath="/student/jobs" />} />
                <Route path="jobs/:id" element={<JobDetailPage backPath="/student/jobs" />} />
                <Route path="recommended" element={<RecommendedJobsPage />} />
                <Route path="applications" element={<StudentApplicationsPage />} />
                <Route path="assessments" element={<SkillAssessmentsPage />} />
                <Route path="certificates" element={<CertificatesPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Business Dashboard Routes */}
              <Route
                path="/business"
                element={
                  <ProtectedRoute allowedRoles={["business"]}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/business/dashboard" replace />} />
                <Route path="dashboard" element={<BusinessDashboard />} />
                <Route path="profile" element={<BusinessProfilePage />} />
                <Route path="post-job" element={<PostJobPage />} />
                <Route path="edit-job/:id" element={<PostJobPage />} />
                <Route path="jobs" element={<ManageJobsPage />} />
                <Route path="applicants" element={<ApplicantsPage />} />
                <Route path="recommended" element={<RecommendedStudentsPage />} />
                <Route path="candidate/:studentId" element={<PublicPortfolioPage />} />
                <Route path="reviews" element={<BusinessReviewsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Admin Dashboard Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="students" element={<AdminUsersPage role="student" />} />
                <Route path="businesses" element={<AdminUsersPage role="business" />} />
                <Route path="jobs" element={<AdminJobsPage />} />
                <Route path="skills" element={<AdminSkillsPage />} />
                <Route path="certificates" element={<AdminCertificatesPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="reviews" element={<AdminReviewsPage />} />
                <Route path="analytics" element={<AdminDashboard analyticsOnly />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
