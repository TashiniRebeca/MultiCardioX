import { useState } from "react";
import {
  Home,
  LayoutDashboard,
  FileInput,
  BarChart3,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * Functional component for the patient sidebar menu.
 */
const PatientSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    navigate("/login");
  };

  const menuItems = [
    { name: "Home", icon: <Home size={20} />, path: "/" },
    {
      name: "Dashboard",
      icon: <LayoutDashboard size={20} />,
      path: "/patient-dashboard",
    },
    { name: "Input Data", icon: <FileInput size={20} />, path: "/input-data" },
    {
      name: "Visualizations",
      icon: <BarChart3 size={20} />,
      path: "/patient-visualizations",
    },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-[60] bg-[#00cba9] text-[#005f87] p-2 rounded-lg shadow-lg"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        title={isOpen ? "Close menu" : "Open menu"}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[55] lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div
        className={`h-[calc(100vh-2rem)] w-[240px] bg-white/40 backdrop-blur-2xl border border-white/60 fixed left-4 top-4 rounded-[40px] flex flex-col shadow-[0_8px_32px_0_rgba(0,95,135,0.15)] z-[55] transition-transform duration-500 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-[120%]"}`}
      >
        {/* LOGO AREA */}
        <div className="p-8 flex flex-col items-center justify-center border-b border-white/30 mt-2">
          <div className="w-12 h-12 bg-white/60 backdrop-blur-md rounded-2xl shadow-sm flex items-center justify-center mb-3 transition-transform hover:scale-110">
            <LayoutDashboard className="text-[#00cba9]" size={24} />
          </div>
          <h1 className="text-lg font-black text-[#005f87] tracking-wider text-center leading-tight drop-shadow-sm">
            Multi-CardioX
          </h1>
          <p className="text-[10px] text-[#005f87]/80 font-bold tracking-widest uppercase mt-1">
            See More. Treat Better.
          </p>
        </div>

        {/* MENU ITEMS */}
        <nav className="flex-1 px-4 py-8 space-y-3">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.name}
                onClick={() => {
                  navigate(item.path);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center space-x-4 px-5 py-3.5 rounded-2xl transition-all duration-300 font-bold cursor-pointer
                  ${
                    isActive
                      ? "bg-white text-[#005f87] shadow-[0_8px_16px_rgba(0,0,0,0.06)] transform scale-105 ring-1 ring-white/50"
                      : "text-[#005f87]/80 hover:bg-white/60 hover:text-[#005f87] hover:shadow-sm"
                  }`}
              >
                <div
                  className={`${isActive ? "text-[#00cba9]" : "text-inherit"} transition-colors duration-300`}
                >
                  {item.icon}
                </div>
                <span className="tracking-wide text-[15px]">{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* LOGOUT */}
        <div className="p-5 border-t border-white/30 mb-2">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 bg-[#005f87]/90 text-white py-3.5 rounded-2xl hover:bg-[#00cba9] hover:text-[#005f87] transition-all duration-300 font-bold shadow-xl transform hover:scale-105 ring-2 ring-[#005f87]/20"
          >
            <LogOut size={20} />
            <span className="tracking-wider">Log Out</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default PatientSidebar;
