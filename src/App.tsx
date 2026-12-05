import { Navigate, Route, Routes } from "react-router-dom";
import DemoNav from "./components/DemoNav";
import PortalLayout from "./components/PortalLayout";
import Home from "./pages/Home";
import RequestHelp from "./pages/RequestHelp";
import Status from "./pages/Status";
import Emergency from "./pages/Emergency";
import Learn from "./pages/Learn";
import Privacy from "./pages/Privacy";
import Assistant from "./pages/Assistant";
import VoiceSetup from "./pages/VoiceSetup";
import Ussd from "./pages/Ussd";
import Connect from "./pages/connect/Connect";
import Organizations from "./pages/Organizations";
import Account from "./pages/Account";
import Report from "./pages/Report";

export default function App() {
  return (
    <div className="min-h-screen">
      <DemoNav />
      <Routes>
        <Route element={<PortalLayout />}>
          <Route index element={<Home />} />
          <Route path="help" element={<RequestHelp />} />
          <Route path="status" element={<Status />} />
          <Route path="emergency" element={<Emergency />} />
          <Route path="learn" element={<Learn />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="voice-setup" element={<VoiceSetup />} />
          <Route path="account" element={<Account />} />
          <Route path="report" element={<Report />} />
        </Route>
        <Route path="ussd" element={<Ussd />} />
        <Route path="connect" element={<Navigate to="/connect/web" replace />} />
        <Route path="connect/web" element={<Connect key="web" channel="web" />} />
        <Route path="connect/ussd" element={<Connect key="ussd" channel="ussd" />} />
        <Route path="organizations" element={<Organizations />} />
        <Route path="*" element={<PortalLayout />}>
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </div>
  );
}
