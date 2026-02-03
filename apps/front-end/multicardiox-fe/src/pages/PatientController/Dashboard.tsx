// import React from 'react';
import PatientSidebar from "../../components/PatientSidebar";
import { Activity, UploadCloud, FileText } from "lucide-react";
import { Link } from "react-router-dom";

const PatientDashboard = () => {
  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans text-white">
      {/* 1. Patient Sidebar */}
      <PatientSidebar />

      {/* 2. Main Content */}
      <main className="flex-1 ml-64 p-8 md:p-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold mb-2">Hello, Alex</h1>
          <p className="text-blue-200">Welcome to your personal health hub.</p>
        </header>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Card 1: Upload Data */}
          <div className="bg-[#FFFDD0] text-[#005f87] p-8 rounded-2xl shadow-lg hover:scale-105 transition-transform cursor-pointer">
            <div className="bg-[#00cba9] w-12 h-12 rounded-full flex items-center justify-center mb-4 text-[#005f87]">
              <UploadCloud size={24} />
            </div>
            <Link to="/input-data">
              <h3 className="text-xl font-bold mb-2">Input Health Data</h3>
              <p className="opacity-80 text-sm">
                Upload your latest ECG readings or enter vitals manually.
              </p>
            </Link>
          </div>

          {/* Card 2: View Results */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-8 rounded-2xl hover:bg-white/20 transition cursor-pointer">
            <div className="bg-blue-500/20 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-blue-200">
              <Activity size={24} />
            </div>
            <Link to="/patient-visualizations">
              <h3 className="text-xl font-bold mb-2">My Visualizations</h3>
              <p className="opacity-80 text-sm">
                View AI-generated charts of your heart health trends.
              </p>
            </Link>
          </div>

          {/* Card 3: Reports */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-8 rounded-2xl hover:bg-white/20 transition cursor-pointer">
            <div className="bg-purple-500/20 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-purple-200">
              <FileText size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Medical Reports</h3>
            <p className="opacity-80 text-sm">
              Download your diagnosis history for your doctor.
            </p>
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="bg-white/5 rounded-2xl p-8 border border-white/10">
          <h3 className="text-xl font-bold mb-6">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 rounded-full bg-green-400"></div>
                <div>
                  <p className="font-bold">ECG Analysis Completed</p>
                  <p className="text-sm text-blue-200">Result: Low Risk</p>
                </div>
              </div>
              <span className="text-sm opacity-60">Today, 10:00 AM</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 rounded-full bg-[#00cba9]"></div>
                <div>
                  <p className="font-bold">New Vitals Uploaded</p>
                  <p className="text-sm text-blue-200">
                    Blood Pressure: 120/80
                  </p>
                </div>
              </div>
              <span className="text-sm opacity-60">Yesterday</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PatientDashboard;
