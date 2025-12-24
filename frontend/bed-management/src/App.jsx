import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { Layout } from "antd";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BedManagement from "./pages/BedManagement";
import Profile from "./pages/Profile";
import About from "./pages/About";
import StaffManagement from "./pages/StaffManagement";
import AppointmentPage from "./pages/AppointmentPage"; // ✅ 新增导入
import PaymentPage from "./pages/PaymentPage";
import SchedulePage from "./pages/SchedulePage";
import PatientManagementPage from "./pages/PatientManagementPage";
import Patient from "./pages/Patient";
import PayRecord from "./pages/PayRecord";

const { Content } = Layout;

const AppLayout = () => {
  const location = useLocation();
  const hideSidebar = ["/login", "/register"].includes(location.pathname);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {!hideSidebar && <Sidebar />}
      <Layout style={{ marginLeft: hideSidebar ? 0 : 220, transition: "0.3s" }}>
        <Content>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/bed" element={<BedManagement />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/about" element={<About />} />
            <Route
              path="/patientmanagementpage"
              element={<PatientManagementPage />}
            />
            <Route path="/payrecord" element={<PayRecord />} />
            <Route path="/patient" element={<Patient />} />
            <Route path="/staff" element={<StaffManagement />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/appointment" element={<AppointmentPage />} />{" "}
            {/* ✅ 新增 */}
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
};

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
