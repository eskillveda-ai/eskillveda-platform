import React, { lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom'; 
import AppShell from './components/layout/AppShell';
import RequireAuth from './components/auth/RequireAuth';
import ErrorBoundary from './components/feedback/ErrorBoundary';
import './styles/index.css';

// Eager load critical landing and auth pages for instant First Contentful Paint
import Home from './pages/HomePage/HomePage';
import AuthPage from './pages/AuthPage/AuthPage';
import CombinedSections from './pages/HomePage/components/CombinedSections';

// Lazy load feature-rich application modules to achieve sub-second chunking
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Courses = lazy(() => import('./pages/Courses/Courses'));
const Roadmap = lazy(() => import('./pages/Courses/Roadmap/roadmap'));
const ResumeHomePage = lazy(() => import('./pages/AI-Tool/AI-Resume-Builder/ResumeHomePage/ResumeHomePage'));
const ProtectedResumeBuilder = lazy(() => import('./pages/AI-Tool/AI-Resume-Builder/components/ProtectedResumeBuilder'));
const AI_ToolsPage = lazy(() => import('./pages/AI-Tool/AI_ToolsPage/AI_ToolsPage'));
const ReelGenerator = lazy(() => import('./pages/AI-Tool/AI-Reel-Generator/ReelGenerator'));
const MockInterview = lazy(() => import('./pages/AI-Tool/Mock-Interview/MockInterview'));
const AllBlogsPage = lazy(() => import('./pages/BlogPage/AllBlogsPage/AllBlogsPage'));
const BlogViewPage = lazy(() => import('./pages/BlogPage/BlogViewPage/BlogViewPage'));
const CreateBlogPage = lazy(() => import('./pages/BlogPage/CreateBlogPage/CreateBlogPage'));
const ContactPage = lazy(() => import('./pages/ContactPage/ContactPage'));
const HiringPlatform = lazy(() => import('./pages/HiringPlatform/HiringPlatform'));
const AISchoolPage = lazy(() => import('./pages/AISchool/AISchoolPage'));
const StyleGuide = lazy(() => import('./pages/StyleGuide/StyleGuide'));
const CheckoutPage = lazy(() => import('./pages/Checkout/CheckoutPage'));
const MentorBookingPage = lazy(() => import('./pages/MentorBooking/MentorBookingPage'));
const MentorOnboardingPage = lazy(() => import('./pages/MentorOnboarding/MentorOnboardingPage'));
const SocialAgentPage = lazy(() => import('./pages/AI-Tool/SocialAgent/SocialAgentPage'));

// Context Providers
import { ResumeProvider } from './pages/AI-Tool/AI-Resume-Builder/context/ResumeContext';

// Subtle, accessible loading spinner for route transitions
const RouteFallback = () => (
  <div 
    role="status" 
    aria-label="Loading page content"
    className="min-h-[60vh] w-full flex flex-col items-center justify-center p-8 space-y-4 animate-in fade-in duration-150"
  >
    <div className="w-9 h-9 border-3 border-brand-blue-500/20 border-t-brand-blue-500 rounded-full animate-spin" />
    <span className="text-xs font-semibold text-text-muted uppercase tracking-widest">
      Loading Workspace
    </span>
  </div>
);

function App() {
  return (
    <AppShell>
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Core Pages */}
            <Route path="/" element={<Home />} />
            <Route path="/book-mentor" element={<MentorBookingPage />} />
            <Route path="/book-mentor/:mentorId" element={<MentorBookingPage />} />
            <Route path="/mentor-onboarding" element={<MentorOnboardingPage />} />
            <Route 
              path="/mentor-studio" 
              element={
                <RequireAuth allowedRoles={['mentor']}>
                  <Dashboard />
                </RequireAuth>
              } 
            />
            <Route path="/ai-school" element={<AISchoolPage />} />
            <Route path="/ai-school/:mode" element={<AISchoolPage />} />
            <Route path="/vidyai" element={<Navigate to="/ai-school" replace />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/checkout/:courseId" element={<CheckoutPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/hiring-platform" element={<HiringPlatform />} />
            <Route path="/roadmap/:courseId" element={<Roadmap />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/dashboard"
              element={
                <RequireAuth>
                  <Dashboard />
                </RequireAuth>
              }
            />

            {/* Resume Builder Routes */}
            <Route
              path="/resume-homepage"
              element={
                <RequireAuth>
                  <ResumeProvider>
                    <ResumeHomePage />
                  </ResumeProvider>
                </RequireAuth>
              }
            />
            <Route
              path="/resume-builder"
              element={
                <RequireAuth>
                  <ResumeProvider>
                    <ProtectedResumeBuilder />
                  </ResumeProvider>
                </RequireAuth>
              }
            />

            {/* AI Tools */}
            <Route path="/ai-tools" element={<AI_ToolsPage />} />
            <Route
              path="/reel-generator"
              element={
                <RequireAuth>
                  <ReelGenerator />
                </RequireAuth>
              }
            />
            <Route
              path="/mock-interview"
              element={
                <RequireAuth>
                  <MockInterview />
                </RequireAuth>
              }
            />
            <Route path="/ai-tools/social-agent" element={<SocialAgentPage />} />
            <Route path="/social-agent" element={<SocialAgentPage />} />

            {/* Blog Pages */}
            <Route path="/blogs" element={<AllBlogsPage isUserPage={false} />} />
            <Route
              path="/user/blogs"
              element={<AllBlogsPage isUserPage={true} />}
            />
            <Route
              path="/blogs/create"
              element={
                <RequireAuth>
                  <CreateBlogPage />
                </RequireAuth>
              }
            />
            <Route
              path="/blogs/edit/:id"
              element={
                <RequireAuth>
                  <CreateBlogPage />
                </RequireAuth>
              }
            />
            <Route path="/blogs/:id" element={<BlogViewPage />} />

            {/* Additional Routes */}
            <Route path="/features" element={<CombinedSections />} />
            <Route path="/community" element={<CombinedSections />} />
            <Route path="/tools" element={<AI_ToolsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/styleguide" element={<StyleGuide />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </AppShell>
  );
}

export default App;
