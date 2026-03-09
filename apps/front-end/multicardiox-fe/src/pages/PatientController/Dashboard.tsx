import { useState, useEffect } from "react";
import PatientSidebar from "../../components/PatientSidebar";
import { Activity, UploadCloud, Clock } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";

type PredictionRecord = {
  id: number;
  riskLevel: string;
  timestamp: string;
  report: string;
};

type ParsedReport = { disease: string; risk_level: string };

const getOverallRisk = (reportJson: string): string => {
  try {
    const items: ParsedReport[] = JSON.parse(reportJson);
    if (items.some((i) => i.risk_level?.toLowerCase().includes("high"))) return "High";
    if (items.some((i) => i.risk_level?.toLowerCase().includes("medium"))) return "Medium";
    return "Low";
  } catch { return "Low"; }
};

const getPrimaryCondition = (reportJson: string): string => {
  try {
    const items: ParsedReport[] = JSON.parse(reportJson);
    const high = items.find((i) => i.risk_level?.toLowerCase().includes("high"));
    const medium = items.find((i) => i.risk_level?.toLowerCase().includes("medium"));
    return high?.disease ?? medium?.disease ?? items[0]?.disease ?? "—";
  } catch { return "—"; }
};

const formatRelativeTime = (ts: string): string => {
  try {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  } catch { return ts; }
};

const riskColor = (risk: string) => {
  switch (risk.toLowerCase()) {
    case "high": return "text-red-500";
    case "medium": return "text-yellow-500";
    default: return "text-green-500";
  }
};

const PatientDashboard = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem("username") ?? "Patient";
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    if (!username) return;
    fetch(`${API_BASE_URL}/api/ai/predictions/my-history/${encodeURIComponent(username)}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: PredictionRecord[]) => setHistory(data))
      .catch(() => setHistory([]))
      .finally(() => setLoadingHistory(false));
  }, [username]);

  // Show the 3 most recent submissions as activity items
  const recentActivity = history.slice(0, 3);

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans text-white">
      <PatientSidebar />

      <main className="flex-1 ml-64 p-8 md:p-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold mb-2">Hello, {username} 👋</h1>
          <p className="text-blue-200">Welcome to your personal health hub.</p>
        </header>

        {/* Action Cards — 2 cards now */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Card 1: Input Data */}
          <Link
            to="/input-data"
            className="bg-[#FFFDD0] text-[#005f87] p-8 rounded-2xl shadow-lg hover:scale-105 transition-transform cursor-pointer block"
          >
            <div className="bg-[#00cba9] w-12 h-12 rounded-full flex items-center justify-center mb-4 text-[#005f87]">
              <UploadCloud size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Input Health Data</h3>
            <p className="opacity-80 text-sm">
              Enter your latest vitals for AI-powered cardiovascular risk analysis.
            </p>
          </Link>

          {/* Card 2: Visualizations */}
          <Link
            to="/patient-visualizations"
            className="bg-white/10 backdrop-blur-md border border-white/10 p-8 rounded-2xl hover:bg-white/20 transition cursor-pointer block"
          >
            <div className="bg-blue-500/20 w-12 h-12 rounded-full flex items-center justify-center mb-4 text-blue-200">
              <Activity size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">My Visualizations</h3>
            <p className="opacity-80 text-sm">
              View AI-generated risk charts, SHAP explanations, and print your health report.
            </p>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/5 rounded-2xl p-8 border border-white/10">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Clock size={20} className="text-[#00cba9]" />
            Recent Activity
          </h3>

          {loadingHistory ? (
            <p className="text-blue-200 text-sm animate-pulse">Loading your activity…</p>
          ) : recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-blue-200 text-sm mb-4">No analysis submitted yet.</p>
              <button
                onClick={() => navigate("/input-data")}
                className="bg-[#00cba9] text-[#005f87] px-6 py-2 rounded-full font-bold hover:bg-white transition text-sm"
              >
                Submit Your First Analysis →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((rec) => {
                const risk = getOverallRisk(rec.report);
                const condition = getPrimaryCondition(rec.report);
                return (
                  <button
                    key={rec.id}
                    onClick={() => navigate("/patient-visualizations")}
                    className="w-full flex items-center justify-between border-b border-white/10 pb-3 hover:opacity-80 transition text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${risk === "High" ? "bg-red-400" : risk === "Medium" ? "bg-yellow-400" : "bg-green-400"
                        }`} />
                      <div>
                        <p className="font-bold text-sm">AI Analysis Completed</p>
                        <p className="text-xs text-blue-200">
                          Primary finding: {condition} —{" "}
                          <span className={`font-bold ${riskColor(risk)}`}>{risk} Risk</span>
                        </p>
                      </div>
                    </div>
                    <span className="text-xs opacity-60 whitespace-nowrap ml-4">
                      {formatRelativeTime(rec.timestamp)}
                    </span>
                  </button>
                );
              })}
              {history.length > 3 && (
                <p className="text-xs text-blue-300 text-center pt-1">
                  +{history.length - 3} more in{" "}
                  <button onClick={() => navigate("/patient-visualizations")} className="underline">
                    My Visualizations
                  </button>
                </p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PatientDashboard;
