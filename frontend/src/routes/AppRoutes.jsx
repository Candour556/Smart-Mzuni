import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Login } from "../pages/auth/Login";
import { Register } from "../pages/auth/Register";
import { VerifyEmail } from "../pages/auth/VerifyEmail";
import { StudentDashboard } from "../pages/student/StudentDashboard";
import { AdminDashboard } from "../pages/admin/AdminDashboard";
import { ManageUsers } from "../pages/admin/ManageUsers";
import { ManageFaculties } from "../pages/admin/ManageFaculties";
import { ManageProgrammes } from "../pages/admin/ManageProgrammes";
import { ManageClasses } from "../pages/admin/ManageClasses";
import { ManageStudents } from "../pages/admin/ManageStudents";
import { SRCDashboard } from "../pages/src/SrcDashboard";
import { SRCRequests } from "../pages/src/SRCRequests";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleProtectedRoute } from "./RoleProtectedRoute";
import { NoticeList } from "../pages/notices/NoticeList";
import { NoticeDetail } from "../pages/notices/NoticeDetail";
import { Profile } from "../pages/student/Profile";
import { MyClass } from "../pages/student/MyClass";
import { MyProgramme } from "../pages/student/MyProgramme";
import { Leadership } from "../pages/student/Leadership";
import { Announcements } from "../pages/student/Announcements";
import { Settings } from "../pages/student/Settings";
import { ChangePassword } from "../pages/auth/ChangePassword";
import { ForgotPassword } from "../pages/auth/ForgotPassword";
import { ResetPassword } from "../pages/auth/ResetPassword";

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center">
      <h1 className="text-2xl font-bold">404 - Page Not Found</h1>
    </div>
  );
};

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* ---------- PUBLIC ---------- */}

        <Route path="/login" element={<Login />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/register" element={<Register />} />

        <Route path="/verify-email" element={<VerifyEmail />} />

        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ---------- SIGNED-IN USERS ---------- */}

        <Route element={<ProtectedRoute />}>
          {/* Administrator only */}
          <Route
            element={<RoleProtectedRoute allowedRoles={["Administrator"]} />}
          >
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/manage-users" element={<ManageUsers />} />
            <Route path="/manage-faculties" element={<ManageFaculties />} />
            <Route path="/manage-programmes" element={<ManageProgrammes />} />
            <Route path="/manage-classes" element={<ManageClasses />} />
            <Route path="/manage-students" element={<ManageStudents />} />
            <Route path="/manage-students" element={<ManageStudents />} />
          </Route>

          {/* SRC Member only */}
          <Route element={<RoleProtectedRoute allowedRoles={["SRC Member"]} />}>
            <Route path="/src" element={<SRCDashboard />} />
            <Route path="/src/requests" element={<SRCRequests />} />
          </Route>

          {/*
                        Shared by every signed-in account, regardless of role.
                        Every Administrator and SRC Member is still a real
                        student underneath — they keep their own profile,
                        class, programme and notices.
                    */}
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-class" element={<MyClass />} />
          <Route path="/my-programme" element={<MyProgramme />} />
          <Route path="/notices" element={<NoticeList />} />
          <Route path="/notices/:id" element={<NoticeDetail />} />
          <Route path="/leadership" element={<Leadership />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/change-password" element={<ChangePassword />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};
