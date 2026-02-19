// import React from 'react';
import Sidebar from "../../components/SideBar";
import { Search, Filter, Eye } from "lucide-react";
// import DoctorPatientAnalysis from "./DoctorPatientAnalysis";
import { useNavigate } from "react-router-dom";

const PatientList = () => {
  // Dummy data for prototype
  const patients = [
    {
      id: "P-1024",
      name: "Sarah Jenkins",
      age: 45,
      gender: "Female",
      risk: "High",
      condition: "Hypertension",
      date: "2024-01-20",
    },
    {
      id: "P-1025",
      name: "Michael Ross",
      age: 52,
      gender: "Male",
      risk: "Medium",
      condition: "Arrhythmia",
      date: "2024-01-19",
    },
    {
      id: "P-1026",
      name: "Emily Blunt",
      age: 38,
      gender: "Female",
      risk: "Low",
      condition: "Healthy",
      date: "2024-01-18",
    },
    {
      id: "P-1027",
      name: "David Goggins",
      age: 41,
      gender: "Male",
      risk: "High",
      condition: "CAD",
      date: "2024-01-15",
    },
    {
      id: "P-1028",
      name: "Jessica Pearson",
      age: 50,
      gender: "Female",
      risk: "Medium",
      condition: "Elevated BP",
      date: "2024-01-12",
    },
  ];

  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 md:p-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Patient Registry</h1>
          <button className="bg-[#00cba9] text-[#005f87] px-6 py-2 rounded-full font-bold shadow-lg hover:bg-white transition">
            + Add New Patient
          </button>
        </div>

        {/* --- NEW: QUICK ACCESS TO LATEST ANALYSIS --- */}
        <div className="bg-[#00cba9]/20 border border-[#00cba9] p-4 rounded-xl mb-8 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-white text-lg">
              Detailed Analysis Available
            </h3>
            <p className="text-blue-100 text-sm">
              View SHAP explanations and risk assessment for the most recently
              processed patient.
            </p>
          </div>
          <button
            onClick={() => navigate("/doctor/patient-analysis")}
            className="bg-[#00cba9] text-[#005f87] px-6 py-2 rounded-lg font-bold hover:bg-white transition cursor-pointer"
          >
            View Latest Analysis →
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-[#FFFDD0] p-4 rounded-xl shadow-md mb-6 flex gap-4">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by name or ID..."
              className="pl-10 w-full py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-[#005f87]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-[#005f87] font-medium hover:bg-gray-50">
            <Filter size={18} /> Filter
          </button>
        </div>

        {/* Patients Table */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-[#005f87]">
              <tr>
                <th className="p-4 font-bold border-b">Patient ID</th>
                <th className="p-4 font-bold border-b">Name</th>
                <th className="p-4 font-bold border-b">Age/Gender</th>
                <th className="p-4 font-bold border-b">Diagnosis</th>
                <th className="p-4 font-bold border-b">Risk Level</th>
                <th className="p-4 font-bold border-b">Last Visit</th>
                <th className="p-4 font-bold border-b text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p, index) => (
                <tr
                  key={index}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="p-4 font-mono text-gray-600">{p.id}</td>
                  <td className="p-4 font-bold text-gray-800">{p.name}</td>
                  <td className="p-4 text-gray-600">
                    {p.age} / {p.gender}
                  </td>
                  <td className="p-4 text-gray-700">{p.condition}</td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold 
                      ${
                        p.risk === "High"
                          ? "bg-red-100 text-red-600"
                          : p.risk === "Medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                      }`}
                    >
                      {p.risk.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-gray-500 text-sm">{p.date}</td>
                  <td className="p-4 text-center">
                    <button className="p-2 text-[#005f87] hover:bg-blue-50 rounded-full transition">
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default PatientList;
