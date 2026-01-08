// import React from 'react';
import Sidebar from "../../components/SideBar";
import { Users, AlertCircle, CheckCircle2, Search } from "lucide-react";

const DoctorDashboard = () => {
  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans">
      {/* 1. Sidebar Component */}
      <Sidebar />

      {/* 2. Main Content Area */}
      {/* 'ml-64' pushes content to the right so Sidebar doesn't cover it */}
      <main className="flex-1 ml-64 p-8 md:p-12">
        {/* Header Section */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">
              Welcome back, Dr. Tashini
            </h1>
            <p className="text-blue-100/80">
              Here is your daily activity overview.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search patients..."
              className="pl-10 pr-4 py-2 rounded-full bg-[#004a6b] text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-[#00cba9] w-64 border border-white/10"
            />
          </div>
        </header>

        {/* --- STATS CARDS ROW --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Card 1: Total Patients */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl text-white hover:bg-white/15 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-500/20 rounded-lg text-blue-200">
                <Users size={24} />
              </div>
              <span className="text-xs font-medium bg-green-500/20 text-green-300 px-2 py-1 rounded-full">
                +12%
              </span>
            </div>
            <h3 className="text-4xl font-bold mb-1">24</h3>
            <p className="text-sm text-blue-200 opacity-80">Total Patients</p>
          </div>

          {/* Card 2: Critical Cases */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl text-white hover:bg-white/15 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-red-500/20 rounded-lg text-red-200">
                <AlertCircle size={24} />
              </div>
              <span className="text-xs font-medium bg-red-500/20 text-red-300 px-2 py-1 rounded-full">
                High Priority
              </span>
            </div>
            <h3 className="text-4xl font-bold mb-1">03</h3>
            <p className="text-sm text-blue-200 opacity-80">
              Critical CVD Risks
            </p>
          </div>

          {/* Card 3: Completed Reviews */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl text-white hover:bg-white/15 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#00cba9]/20 rounded-lg text-[#00cba9]">
                <CheckCircle2 size={24} />
              </div>
            </div>
            <h3 className="text-4xl font-bold mb-1">18</h3>
            <p className="text-sm text-blue-200 opacity-80">
              Reviews Completed
            </p>
          </div>
        </div>

        {/* --- RECENT PATIENTS SECTION (Placeholder) --- */}
        <div className="bg-[#FFFDD0] rounded-2xl p-6 shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-[#005f87]">
              Recent Patient Requests
            </h3>
            <button className="text-sm font-semibold text-[#00cba9] hover:text-black cursor-pointer">
              View All
            </button>
          </div>

          <div className="text-center py-10 text-gray-400">
            <p>Patient list data will load here...</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;
