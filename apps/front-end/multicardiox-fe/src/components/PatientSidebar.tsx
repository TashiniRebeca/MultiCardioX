// import React from 'react';
import {
  Home,
  LayoutDashboard,
  FileInput,
  BarChart3,
  LogOut,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const PatientSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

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
    { name: "Input Data", icon: <FileInput size={20} />, path: "/input-data" }, // We'll make this page later
    {
      name: "Visualizations",
      icon: <BarChart3 size={20} />,
      path: "/patient-visualizations",
    },
  ];

  return (
    <div className="h-screen w-64 bg-[#FFFDD0] fixed left-0 top-0 flex flex-col shadow-xl z-50">
      {/* LOGO AREA */}
      <div className="p-8 flex flex-col items-center justify-center border-b border-[#005f87]/10">
        {/* You can add your actual Logo image here later */}
        <div className="w-12 h-12 border-2 border-[#005f87] rounded-full flex items-center justify-center mb-2">
          <LayoutDashboard className="text-[#00cba9]" />
        </div>
        <h1 className="text-xl font-bold text-[#005f87] tracking-wider text-center leading-tight">
          Multi-CardioX
        </h1>
        <p className="text-[10px] text-[#005f87]/60 tracking-widest uppercase mt-1">
          See More. Treat Better.
        </p>
      </div>

      {/* MENU ITEMS */}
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
                    ? "bg-[#00cba9] text-[#005f87] shadow-md"
                    : "text-[#005f87]/70 hover:bg-[#005f87]/5 hover:text-[#005f87]"
                }`}
            >
              {item.icon}
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* LOGOUT */}
      <div className="p-4 border-t border-[#005f87]/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 bg-transparent border border-[#005f87] text-[#005f87] py-2 rounded-xl hover:bg-[#005f87] hover:text-white transition-colors"
        >
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};

export default PatientSidebar;
