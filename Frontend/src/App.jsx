import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import ProtectedLayout from "./layouts/TrustDeviceLayout.jsx";

import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import PublicHomeRoute from "./routes/PublicHomeRoute";
import StrictLocationRoute from "./routes/StrictLocationRoute";
import RoleDeviceGuard from "./components/DeviceRestriction/RoleDeviceGuard";

import PatientLayout from "./layouts/PatientNavbarLayout.jsx";
import DoctorLayout from "./layouts/DoctorNavbarLayout.jsx";
import AdminLayout from "./layouts/AdminNavbarLayout.jsx";
import Loader from "./components/animation/Loader";

const Login = lazy(() => import("./pages/auth/Login"));
const Signup = lazy(() => import("./pages/auth/Signup"));
const DoctorSignup = lazy(() => import("./pages/auth/DoctorSignup"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const OtpVerify = lazy(() => import("./pages/auth/OtpVerify"));
const VerifyMfa = lazy(() => import("./pages/auth/VerifyMfa"));
const SetupMfa = lazy(() => import("./pages/auth/SetupMfa"));
const ResetMfa = lazy(() => import("./pages/auth/ResetMfa.jsx"));
const LoginVerification = lazy(() => import("./pages/auth/LoginVerification.jsx"));
const LoginVerificationPending = lazy(() => import("./pages/auth/LoginVerificationPending.jsx"));

const PatientDashboard = lazy(() => import("./pages/patient/Dashboard"));
const Token = lazy(() => import("./pages/patient/Token.jsx"));
const MyVisits = lazy(() => import("./pages/patient/MyVisits.jsx"));
const SessionSecurity = lazy(() => import("./pages/patient/SessionSecurity.jsx"));
const PatientProfile = lazy(() => import("./pages/patient/PatientProfile.jsx"));

const DoctorDashboard = lazy(() => import("./pages/doctor/Dashboard"));
const DoctorProfile = lazy(() => import("./pages/doctor/DoctorProfile.jsx"));
const DoctorQueue = lazy(() => import("./pages/doctor/Queue.jsx"));
const DoctorTemplates = lazy(() => import("./pages/doctor/DoctorTemplatesPage.jsx"));
const DoctorSession = lazy(() => import("./pages/doctor/SessionSecurity.jsx"));

const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const DoctorManagement = lazy(() => import("./pages/admin/Doctors"));
const DepartmentManagement = lazy(() => import("./pages/admin/Departments"));
const QueueMonitor = lazy(() => import("./pages/admin/QueueMonitor"));
const AdminResetMfa = lazy(() => import("./pages/admin/AdminResetMfa.jsx"));
const AnalyticsDashboard = lazy(() => import("./pages/admin/AnalyticsDashboard"));
const Medicine = lazy(() => import("./pages/admin/Medicine.jsx"));
const PharmacyDashboard = lazy(() => import("./pages/admin/PharmacyDashboard.jsx"));
const InventoryManagement = lazy(() => import("./pages/admin/InventoryManagement.jsx"));

const Logout = lazy(() => import("./components/button/Logoutbutton.jsx"));
const ChangePasswordUI = lazy(() => import("./components/changePassword/ChangePasswordForm.jsx"));

const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
    <Loader />
  </div>
);

function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}
        <Route element={<PublicLayout />}> {/* =========  PUBLIC NAVBAR + GEOFENCING(NON BLOCKING) ========= */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-otp" element={<OtpVerify />} />
          <Route path="/doctor-signup" element={<DoctorSignup />} />
          <Route path="/setup-mfa" element={<SetupMfa />} />
          <Route path="/verify-mfa" element={<VerifyMfa />} />
          <Route path="/reset-mfa" element={<ResetMfa />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-login" element={<LoginVerification />} />
          <Route path="/verify-login-pending" element={<LoginVerificationPending />} />
        </Route>

        <Route path="/" element={<PublicHomeRoute />} />
        
        <Route path="/loader" element={<Loader />} />
        <Route path="/logout" element={<Logout />} />

        {/* ================= PROTECTED + DEVICE RESTRICTED ================= */}
        <Route element={<ProtectedRoute />}>
          <Route element={<StrictLocationRoute />}> {/* =========  GEOFENCING(BLOCKING) ========= */}
            <Route element={<ProtectedLayout />}>   {/* =========  TRUSTED DEVICE ========= */}
              <Route element={<RoleDeviceGuard />}> {/* =========  BLOCK DASHBOARD FOR SMALL SCREEN (D OR A) ========= */}

                {/* PATIENT */}
                <Route element={<RoleRoute allowedRoles={["PATIENT"]} />}>
                  <Route path="/patient" element={<PatientLayout />}>
                    <Route path="dashboard" element={<PatientDashboard />} />
                    <Route path="tokens" element={<Token />} />
                    <Route path="history" element={<MyVisits />} />
                    <Route path="session" element={<SessionSecurity />} />
                    <Route path="profile" element={<PatientProfile />} />
                    <Route path="change-password" element={<ChangePasswordUI />} />
                    <Route path="pharmacy" element={<PharmacyDashboard />} />
                  </Route> 
                </Route>

                {/* DOCTOR */}
                <Route element={<RoleRoute allowedRoles={["DOCTOR"]} />}>
                  <Route path="/doctor" element={<DoctorLayout />}>
                    <Route path="dashboard" element={<DoctorDashboard />} />
                    <Route path="profile" element={<DoctorProfile />} />
                    <Route path="queue" element={<DoctorQueue />} />
                    <Route path="templates" element={<DoctorTemplates />} />
                    <Route path="session" element={<DoctorSession />} />
                    <Route path="change-password" element={<ChangePasswordUI />} />
                  </Route>
                </Route>

                {/* ADMIN */}
                <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="doctors" element={<DoctorManagement />} />
                    <Route path="departments" element={<DepartmentManagement />} />
                    <Route path="queue-monitor" element={<QueueMonitor />} />
                    <Route path="medicine" element={<Medicine/>}/>
                    <Route path="analytics" element={<AnalyticsDashboard />} />
                    <Route path="settings" element={<ChangePasswordUI />} />
                    <Route path="reset-mfa" element={<AdminResetMfa />} />
                    <Route path="pharmacy" element={<PharmacyDashboard />} />
                    <Route path="inventory" element={<InventoryManagement />} />
                  </Route>
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>

      </Routes>
    </Suspense>
  );
}

export default App;