// import React from "react";
import Sidebar from "../../components/SideBar";
import { TrendingUp, PieChart, Activity } from "lucide-react";

const Analytics = () => {
  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 md:p-12 text-white">
        <h1 className="text-3xl font-bold mb-2">Health Analytics</h1>
        <p className="text-blue-200 mb-8">AI-Powered Insights & Predictions</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chart 1: Risk Distribution (Simulated Bar Chart) */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-6">
              <PieChart className="text-[#00cba9]" />
              <h3 className="text-xl font-bold">Patient Risk Distribution</h3>
            </div>

            <div className="space-y-4">
              {/* High Risk Bar */}
              <div>
                <div className="flex justify-between text-sm mb-1 text-red-300">
                  <span>High Risk</span>
                  <span>15%</span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-3">
                  <div
                    className="bg-red-500 h-3 rounded-full"
                    style={{ width: "15%" }}
                  ></div>
                </div>
              </div>

              {/* Medium Risk Bar */}
              <div>
                <div className="flex justify-between text-sm mb-1 text-yellow-300">
                  <span>Medium Risk</span>
                  <span>35%</span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-3">
                  <div
                    className="bg-yellow-500 h-3 rounded-full"
                    style={{ width: "35%" }}
                  ></div>
                </div>
              </div>

              {/* Low Risk Bar */}
              <div>
                <div className="flex justify-between text-sm mb-1 text-green-300">
                  <span>Low Risk</span>
                  <span>50%</span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full"
                    style={{ width: "50%" }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Chart 2: Common Comorbidities */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-6">
              <Activity className="text-[#00cba9]" />
              <h3 className="text-xl font-bold">Top Detected Comorbidities</h3>
            </div>

            <div className="flex flex-col gap-4">
              {[
                { label: "Hypertension", val: "78%", col: "bg-blue-400" },
                { label: "Diabetes Type 2", val: "62%", col: "bg-purple-400" },
                { label: "High Cholesterol", val: "45%", col: "bg-orange-400" },
                { label: "Obesity", val: "30%", col: "bg-pink-400" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="w-32 text-sm text-blue-100">
                    {item.label}
                  </span>
                  <div className="flex-1 bg-black/20 rounded-full h-4 relative">
                    <div
                      className={`h-4 rounded-full ${item.col} absolute top-0 left-0`}
                      style={{ width: item.val }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold w-10">{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Insight Box */}
        <div className="mt-8 bg-[#FFFDD0] text-[#005f87] p-6 rounded-2xl flex items-start gap-4 shadow-xl">
          <div className="bg-[#00cba9] p-3 rounded-full text-[#005f87]">
            <TrendingUp size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-1">AI System Insight</h3>
            <p className="opacity-90">
              Analysis of recent data suggests a 12% increase in hypertension
              markers among patients aged 40-50. Recommended Action: Schedule
              preventive screenings for this demographic.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
