import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import ProtectedLayout from "./layouts/TrustDeviceLayout.jsx";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import DoctorSignup from "./pages/auth/DoctorSignup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import OtpVerify from "./pages/auth/OtpVerify";
import VerifyMfa from "./pages/auth/VerifyMfa";
import SetupMfa from "./pages/auth/SetupMfa";
import ResetMfa from "./pages/auth/ResetMfa.jsx";
import LoginVerification from "./pages/auth/LoginVerification.jsx";
import LoginVerificationPending from "./pages/auth/LoginVerificationPending.jsx";

import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import PublicHomeRoute from "./routes/PublicHomeRoute";
import StrictLocationRoute from "./routes/StrictLocationRoute";
import RoleDeviceGuard from "./components/DeviceRestriction/RoleDeviceGuard";

import PatientLayout from "./layouts/PatientNavbarLayout.jsx";
import PatientDashboard from "./pages/patient/Dashboard";
import Token from "./pages/patient/Token.jsx";
import MyVisits from "./pages/patient/MyVisits.jsx";
import SessionSecurity from "./pages/patient/SessionSecurity.jsx";
import PatientProfile from "./pages/patient/PatientProfile.jsx";
import UserInbox from "./pages/patient/UserInbox.jsx";

import Home from "./pages/audio/Home";
import Search from "./pages/audio/Search";
import Playlist from "./pages/audio/Playlist";
import NotFound from "./pages/audio/NotFound";
import Recent from "./pages/audio/Recent";
import ArtistPage from "./pages/audio/ArtistPage";
import SongDetailsPage from "@/components/music/SongCard";

import DoctorLayout from "./layouts/DoctorNavbarLayout.jsx";
import DoctorDashboard from "./pages/doctor/Dashboard";
import DoctorProfile from "./pages/doctor/DoctorProfile.jsx";
import DoctorQueue from "./pages/doctor/Queue.jsx";
import DoctorInbox from "./pages/doctor/DoctorInbox.jsx";
import DoctorTemplates from "./pages/doctor/DoctorTemplatesPage.jsx";
import DoctorSession from "./pages/doctor/SessionSecurity.jsx"

import AdminLayout from "./layouts/AdminNavbarLayout.jsx";
import AdminDashboard from "./pages/admin/Dashboard";
import DoctorManagement from "./pages/admin/Doctors";
import DepartmentManagement from "./pages/admin/Departments";
import QueueMonitor from "./pages/admin/QueueMonitor";
import AdminInbox from "./pages/admin/AdminInbox.jsx";
import AdminResetMfa from "./pages/admin/AdminResetMfa.jsx";
import AnalyticsDashboard from "./pages/admin/AnalyticsDashboard";
import AdminMessagingPanel from "./pages/admin/AdminMessagingPanel.jsx";
import Medicine from "./pages/admin/Medicine.jsx";
import PharmacyDashboard from "./pages/admin/PharmacyDashboard.jsx";
import InventoryManagement from "./pages/admin/InventoryManagement.jsx";

import Loader from "./components/animation/Loader";
import Logout from "./components/button/Logoutbutton.jsx";
import ChangePasswordUI from "./components/changePassword/ChangePasswordForm.jsx";
import AudioEngine from "@/components/music/AudioEngine";

function App() {
  return (
    <>
      <AudioEngine />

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
                    <Route path="inbox" element={<UserInbox />} />
                    <Route path="pharmacy" element={<PharmacyDashboard />} />

                    {/* MUSIC */}
                    <Route path="music/home" element={<Home />} />
                    <Route path="music/search" element={<Search />} />
                    <Route path="music/song/:songId/:premtoken" element={<SongDetailsPage />} />
                    <Route path="music/artist/:token" element={<ArtistPage />} />
                    <Route path="music/playlist" element={<Playlist />} />
                    <Route path="music/recent" element={<Recent />} />
                    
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
                    <Route path="inbox" element={<DoctorInbox />} />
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
                    <Route path="messaging" element={<AdminMessagingPanel />} />
                    <Route path="inbox" element={<AdminInbox />} />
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
    </>
  );
}

export default App;