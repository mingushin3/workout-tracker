import { NavLink } from "react-router-dom";

const tabs = [
  { to: "/", label: "대시보드", icon: "📊" },
  { to: "/log", label: "기록", icon: "✏️" },
  { to: "/history", label: "열람", icon: "📋" },
  { to: "/settings", label: "설정", icon: "⚙️" },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-[#2a2a2a] z-50">
      <div className="max-w-md mx-auto flex">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === "/"}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center py-3 text-xs gap-1 transition-colors ${
                isActive ? "text-[#22c55e]" : "text-gray-500"
              }`
            }
          >
            <span className="text-xl leading-none">{tab.icon}</span>
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
