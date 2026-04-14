import { useEffect } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import Dashboard from "./pages/Dashboard";
import LogWorkout from "./pages/LogWorkout";
import History from "./pages/History";
import Settings from "./pages/Settings";
import {
  getNotifTime,
  scheduleNotification,
  checkMissedNotification,
} from "./notifications";

export default function App() {
  useEffect(() => {
    const time = getNotifTime();
    scheduleNotification(time);
    // Check if we missed today's notification (app was closed at scheduled time)
    checkMissedNotification();
  }, []);

  return (
    <HashRouter>
      <div
        className="min-h-screen bg-[#0f0f0f] text-white"
        style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}
      >
        <div className="max-w-md mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/log" element={<LogWorkout />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
        <BottomNav />
      </div>
    </HashRouter>
  );
}
