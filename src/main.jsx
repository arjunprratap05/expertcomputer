import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import {
  Navigate,
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements
} from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import Layout from './Layout.jsx';
import Home from './components/Home/Home.jsx';
import About from './components/About/About.jsx';
import Contact from './components/Contact/Contact.jsx';
import Founder, { founderInfoLoader } from './components/Founder/Founder.jsx';
import CourseSection from './components/courses/CourseSection.jsx';
import CourseDetail from './components/courses/CourseDetail.jsx';
import UnderDevelopment from './components/UnderDevelopment.jsx';
import RegistrationForm from './components/Registration/RegistrationForm.jsx';
import AdminLogin from './components/Admin/AdminLogin.jsx';
import AdminDashboard from './components/Admin/AdminDashboard.jsx';
import ProtectedRoute from './components/Admin/ProtectedRoute.jsx';
import AlumniSuccessGallery from './components/AlumniSuccessGallery.jsx';
import StudentLogin from './components/StudentPortal/StudentLogin.jsx';
import ForgotPassword from './components/StudentPortal/ForgotPassword.jsx';
import LiveLectures from './components/StudentPortal/LiveLectures.jsx';
import ERPLayout from './components/StudentPortal/ERPLayout.jsx';
import StudentProfile from './components/StudentPortal/StudentProfile.jsx';
import FeeLedger from './components/StudentPortal/FeeLedger.jsx';
import StudyMaterial from './components/StudentPortal/StudyMaterial.jsx';
import AddLecture from './components/Admin/AddLecture.jsx';
import Certificates from './components/StudentPortal/Certificates.jsx';
import BatchScheduler from './components/Admin/BatchScheduler.jsx';
import StudentQuizHub from './components/StudentPortal/StudentQuizHub.jsx';

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      path="/"
      element={<Layout />}
      errorElement={<UnderDevelopment />}
    >
      {/* Public Routes */}
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="founder" element={<Founder />} loader={founderInfoLoader} />
      <Route path="faculty" element={<Navigate to="/founder" replace />} />

      {/* Canonical Hall of Fame + Legacy Redirect */}
      <Route path="hall-of-fame" element={<AlumniSuccessGallery />} />
      <Route path="halloffame" element={<Navigate to="/hall-of-fame" replace />} />

      <Route path="contact" element={<Contact />} />
      <Route path="courses" element={<CourseSection />} />
      <Route path="courses/:courseId" element={<CourseDetail />} />

      {/* Student Auth & ERP Routes */}
      <Route path="student-login" element={<StudentLogin />} />
      <Route path="forgot-password" element={<ForgotPassword />} />

      <Route path="erp" element={<ERPLayout />}>
        <Route path="profile" element={<StudentProfile />} />
        <Route path="study-material" element={<StudyMaterial />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="live-lectures" element={<LiveLectures />} />
        <Route path="fee-ledger" element={<FeeLedger />} />
        <Route path="exams" element={<StudentQuizHub />} />
      </Route>

      {/* Registration & Protected Admin Routes */}
      <Route path="registration" element={<RegistrationForm />} />
      <Route path="admin/login" element={<AdminLogin />} />
      <Route
        path="admin/dashboard"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="batch-scheduler"
        element={
          <ProtectedRoute>
            <BatchScheduler />
          </ProtectedRoute>
        }
      />
      <Route
        path="add-lecture"
        element={
          <ProtectedRoute>
            <AddLecture />
          </ProtectedRoute>
        }
      />
    </Route>
  )
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <RouterProvider router={router} />
    </HelmetProvider>
  </React.StrictMode>
);