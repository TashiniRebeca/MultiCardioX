// import React from 'react';
import {
  LayoutDashboard,
  Users,
  Activity,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation(); // To check which page is active

  const handleLogout = () => {
    // In the future, we will clear user data here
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
    <div className="h-screen w-64 bg-[#FFFDD0] fixed left-0 top-0 flex flex-col shadow-xl z-50">
      {/* --- LOGO AREA --- */}
      <div className="p-10 flex items-center justify-center">
        {/* <h1 className="text-2xl font-bold text-[#005f87] tracking-wider">
          {/* Multi<span className="text-[#00cba9]">-</span>CardioX */}

        {/* </h1> */}
        <img src={logo} alt="MultiCardioX Logo" className="h-30" />
        {/* <span className="text-[#005f87] font-bold content-center text-2xl">
          MultiCardioX
        </span> */}
      </div>

      {/* --- MENU ITEMS --- */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-6 py-3 rounded-xl transition-all duration-200 font-medium cursor-pointer
                ${
                  isActive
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
  );
};

export default Sidebar;
