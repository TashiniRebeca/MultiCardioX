import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";
import Sidebar from "../../components/SideBar";
import {
  Users,
  AlertCircle,
  CheckCircle2,
  Search,
  Loader2,
} from "lucide-react";

type StatsData = {
  totalPatients: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  topComorbidities: Record<string, number>;
};

/**
 * Functional component for the Doctor Dashboard page with patient statistics, search input, and quick action buttons.
 */
const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/ai/predictions/stats`);
      if (res.ok) {
        const data: StatsData = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to load stats", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 md:p-12 pt-20 lg:pt-12">
        <header className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-10 text-center lg:text-left">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">
              Welcome back, Doctor
            </h1>
            <p className="text-blue-100/80 text-sm">
              Here is your daily activity overview.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full max-w-md lg:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search patients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#004a6b] text-white placeholder-blue-200/50 focus:outline-none focus:ring-2 focus:ring-[#00cba9] border border-white/10"
            />
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {/* Card 1: Total Patients */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl text-white hover:bg-white/15 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-500/20 rounded-lg text-blue-200">
                <Users size={24} />
              </div>
              <span className="text-xs font-medium bg-green-500/20 text-green-300 px-2 py-1 rounded-full">
                Live
              </span>
            </div>
            {loading ? (
              <Loader2 className="animate-spin h-8 w-8 text-[#00cba9]" />
            ) : (
              <h3 className="text-3xl md:text-4xl font-bold mb-1">
                {stats?.totalPatients ?? 0}
              </h3>
            )}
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
            {loading ? (
              <Loader2 className="animate-spin h-8 w-8 text-[#00cba9]" />
            ) : (
              <h3 className="text-3xl md:text-4xl font-bold mb-1">
                {String(stats?.highRisk ?? 0).padStart(2, "0")}
              </h3>
            )}
            <p className="text-sm text-blue-200 opacity-80">
              Critical CVD Risks
            </p>
          </div>

          {/* Card 3: Reviews Completed */}
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl text-white hover:bg-white/15 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#00cba9]/20 rounded-lg text-[#00cba9]">
                <CheckCircle2 size={24} />
              </div>
            </div>
            {loading ? (
              <Loader2 className="animate-spin h-8 w-8 text-[#00cba9]" />
            ) : (
              <h3 className="text-3xl md:text-4xl font-bold mb-1">
                {stats?.totalPatients ?? 0}
              </h3>
            )}
            <p className="text-sm text-blue-200 opacity-80">
              Reviews Completed
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#FFFDD0] rounded-2xl p-6 shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-[#005f87]">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => navigate("/patients")}
              className="bg-[#005f87] text-white p-4 rounded-xl font-semibold hover:bg-[#004a6b] transition text-left flex items-center gap-3"
            >
              <Users size={20} className="text-[#00cba9]" />
              <span className="truncate">View Patient Registry</span>
            </button>
            <button
              onClick={() => navigate("/doctor/patient-analysis")}
              className="bg-[#005f87] text-white p-4 rounded-xl font-semibold hover:bg-[#004a6b] transition text-left flex items-center gap-3"
            >
              <AlertCircle size={20} className="text-yellow-400" />
              <span className="truncate">View Latest Analysis</span>
            </button>
            <button
              onClick={() => navigate("/analytics")}
              className="bg-[#005f87] text-white p-4 rounded-xl font-semibold hover:bg-[#004a6b] transition text-left flex items-center gap-3 md:col-span-2 lg:col-span-1"
            >
              <CheckCircle2 size={20} className="text-[#00cba9]" />
              <span className="truncate">Open Health Analytics</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;
