import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config/config";
import Sidebar from "../../components/SideBar";
import { TrendingUp, PieChart, Activity, Loader2 } from "lucide-react";

type StatsData = {
  totalPatients: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  topComorbidities: Record<string, number>;
};

const COMORBIDITY_COLORS = [
  "bg-blue-400",
  "bg-purple-400",
  "bg-orange-400",
  "bg-pink-400",
  "bg-teal-400",
  "bg-indigo-400",
];

/**
 * Functional component that displays health analytics data fetched from the server.
 */
const Analytics = () => {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/ai/predictions/stats`);
      if (!res.ok) throw new Error("Failed to load analytics stats");
      const data: StatsData = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
      setError("Could not load analytics data from the server.");
    } finally {
      setLoading(false);
    }
  };

  // Compute percentages for risk distribution bars
  const pct = (count: number) =>
    stats && stats.totalPatients > 0
      ? Math.round((count / stats.totalPatients) * 100)
      : 0;

  // Build AI insight summary text
  const buildInsight = () => {
    if (!stats) return "";
    const { totalPatients, highRisk, topComorbidities } = stats;
    const topDisease =
      Object.keys(topComorbidities)[0] ?? "cardiovascular conditions";
    const topCount = Object.values(topComorbidities)[0] ?? 0;
    return `Out of ${totalPatients} analysed patient${totalPatients !== 1 ? "s" : ""}, ${highRisk} are at High risk. 
The most prevalent flagged condition is "${topDisease}" (${topCount} occurrence${topCount !== 1 ? "s" : ""}). 
Recommended Action: Prioritise follow-up screenings for high-risk patients.`;
  };

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 md:p-12 pt-20 lg:pt-12 text-white">
        <div className="text-center lg:text-left mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Health Analytics
          </h1>
          <p className="text-blue-200">AI-Powered Insights &amp; Predictions</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader2 className="animate-spin h-10 w-10 mx-auto mb-3 text-[#00cba9]" />
              <p className="text-blue-200 text-sm">Loading analytics...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-400/40 p-6 rounded-2xl text-red-200 text-center text-sm">
            {error}
          </div>
        ) : stats ? (
          <>
            {/* Summary Metric Pills */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                {
                  label: "Total Patients",
                  value: stats.totalPatients,
                  color: "bg-blue-500/20 border-blue-400/30",
                },
                {
                  label: "High Risk",
                  value: stats.highRisk,
                  color: "bg-red-500/20 border-red-400/30",
                },
                {
                  label: "Medium Risk",
                  value: stats.mediumRisk,
                  color: "bg-yellow-500/20 border-yellow-400/30",
                },
                {
                  label: "Low Risk",
                  value: stats.lowRisk,
                  color: "bg-green-500/20 border-green-400/30",
                },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className={`${pill.color} border backdrop-blur-md p-4 md:p-5 rounded-2xl text-center`}
                >
                  <p className="text-2xl md:text-4xl font-bold">{pill.value}</p>
                  <p className="text-xs md:text-sm text-blue-200 mt-1">
                    {pill.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Chart 1: Risk Distribution */}
              <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <PieChart className="text-[#00cba9] shrink-0" />
                  <h3 className="text-lg md:text-xl font-bold">
                    Patient Risk Distribution
                  </h3>
                </div>
                <div className="space-y-5">
                  {[
                    {
                      label: "High Risk",
                      count: stats.highRisk,
                      barClass: "bg-red-500",
                      textClass: "text-red-300",
                    },
                    {
                      label: "Medium Risk",
                      count: stats.mediumRisk,
                      barClass: "bg-yellow-500",
                      textClass: "text-yellow-300",
                    },
                    {
                      label: "Low Risk",
                      count: stats.lowRisk,
                      barClass: "bg-green-500",
                      textClass: "text-green-300",
                    },
                  ].map((item) => {
                    const percent = pct(item.count);
                    return (
                      <div key={item.label}>
                        <div
                          className={`flex justify-between text-xs md:text-sm mb-1 ${item.textClass}`}
                        >
                          <span>{item.label}</span>
                          <span className="font-medium">
                            {percent}% ({item.count})
                          </span>
                        </div>
                        <div className="w-full bg-black/20 rounded-full h-2.5 md:h-3">
                          <div
                            className={`${item.barClass} h-full rounded-full transition-all duration-700`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chart 2: Top Comorbidities */}
              <div className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <Activity className="text-[#00cba9] shrink-0" />
                  <h3 className="text-lg md:text-xl font-bold">
                    Top Detected Comorbidities
                  </h3>
                </div>

                {Object.keys(stats.topComorbidities).length === 0 ? (
                  <p className="text-blue-200 italic text-sm">
                    No comorbidity data available yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-5">
                    {Object.entries(stats.topComorbidities).map(
                      ([disease, count], i) => {
                        const maxCount = Math.max(
                          ...Object.values(stats.topComorbidities),
                        );
                        const barWidth =
                          maxCount > 0
                            ? Math.round((count / maxCount) * 100)
                            : 0;
                        return (
                          <div
                            key={disease}
                            className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4"
                          >
                            <span className="w-full sm:w-36 text-xs md:text-sm text-blue-100 truncate font-medium">
                              {disease}
                            </span>
                            <div className="w-full flex-1 flex items-center gap-3">
                              <div className="flex-1 bg-black/20 rounded-full h-3 md:h-4 relative overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${COMORBIDITY_COLORS[i % COMORBIDITY_COLORS.length]} transition-all duration-700`}
                                  style={{ width: `${barWidth}%` }}
                                />
                              </div>
                              <span className="text-xs md:text-sm font-bold w-6 text-right shrink-0">
                                {count}
                              </span>
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* AI Insight Box */}
            <div className="mt-8 bg-[#FFFDD0] text-[#005f87] p-5 md:p-6 rounded-2xl flex flex-col md:flex-row items-start gap-4 shadow-xl">
              <div className="bg-[#00cba9] p-3 rounded-full text-[#005f87] flex-shrink-0 mx-auto md:mx-0">
                <TrendingUp size={24} />
              </div>
              <div className="text-center md:text-left">
                <h3 className="text-lg md:text-xl font-bold mb-1">
                  AI System Insight
                </h3>
                <p className="text-sm md:text-base opacity-90 leading-relaxed whitespace-pre-line">
                  {buildInsight()}
                </p>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
};

export default Analytics;
