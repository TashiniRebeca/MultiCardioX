import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Activity,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    navigate("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      icon: <LayoutDashboard size={20} />,
      path: "/doctor-dashboard",
    },
    { name: "Patient List", icon: <Users size={20} />, path: "/patients" },
    { name: "Analytics", icon: <Activity size={20} />, path: "/analytics" },
    { name: "Reports", icon: <FileText size={20} />, path: "/reports" },
    { name: "Settings", icon: <Settings size={20} />, path: "/settings" },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-[60] bg-[#00cba9] text-[#005f87] p-2 rounded-lg shadow-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[55] lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div className={`h-screen w-64 bg-[#FFFDD0] fixed left-0 top-0 flex flex-col shadow-xl z-[55] transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* --- LOGO AREA --- */}
        <div className="p-10 flex items-center justify-center border-b border-[#005f87]/10">
          <img src={logo} alt="MultiCardioX Logo" className="h-16 lg:h-20" />
        </div>

        {/* --- MENU ITEMS --- */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.name}
                onClick={() => {
                  navigate(item.path);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-6 py-3 rounded-xl transition-all duration-200 font-medium cursor-pointer
                  ${isActive
                    ? "bg-[#00cba9] text-[#005f87] shadow-md transform scale-105"
                    : "text-[#005f87]/70 hover:bg-[#005f87]/5 hover:text-[#005f87]"
                  }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* --- LOGOUT BUTTON --- */}
        <div className="p-4 border-t border-[#005f87]/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 bg-[#005f87] text-white py-3 rounded-xl hover:bg-[#004a6b] transition-colors shadow-lg cursor-pointer"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
