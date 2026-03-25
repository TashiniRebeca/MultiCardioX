import { useState, useEffect } from "react";
import Sidebar from "../../components/SideBar";
import { Search, Filter, Eye, Loader2, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";

type PatientRecord = {
  id: number;
  patientId: string;
  patientName: string;
  riskLevel: string;
  timestamp: string;
  report: string; // JSON string – we parse for condition name
};

type ParsedReport = {
  disease: string;
  risk_level: string;
};

const riskBadge = (risk: string) => {
  switch (risk?.toLowerCase()) {
    case "high":
      return "bg-red-100 text-red-600";
    case "medium":
      return "bg-yellow-100 text-yellow-700";
    default:
      return "bg-green-100 text-green-700";
  }
};

const formatDate = (ts: string) => {
  try {
    return new Date(ts).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return ts;
  }
};

/** Parse the report JSON string to get the primary (highest risk) condition name */
const getPrimaryCondition = (reportJson: string): string => {
  try {
    const items: ParsedReport[] = JSON.parse(reportJson);
    // ML service returns "High Risk", "Medium Risk", etc. — use includes()
    const high = items.find((i) =>
      i.risk_level?.toLowerCase().includes("high"),
    );
    const medium = items.find((i) =>
      i.risk_level?.toLowerCase().includes("medium"),
    );
    return high?.disease ?? medium?.disease ?? items[0]?.disease ?? "—";
  } catch {
    return "—";
  }
};

/**
 * Derive the ACTUAL overall risk from the report JSON items.
 */
const getOverallRiskFromReport = (reportJson: string): string => {
  try {
    const items: ParsedReport[] = JSON.parse(reportJson);
    const hasHigh = items.some((i) =>
      i.risk_level?.toLowerCase().includes("high"),
    );
    const hasMedium = items.some((i) =>
      i.risk_level?.toLowerCase().includes("medium"),
    );
    if (hasHigh) return "High";
    if (hasMedium) return "Medium";
    return "Low";
  } catch {
    return "Low";
  }
};

/**
 * Functional component that displays a list of patients with search and filter functionality.
 */
const PatientList = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/ai/predictions/all`);
      if (!res.ok) throw new Error("Failed to fetch patient list");
      const data: PatientRecord[] = await res.json();

      // Records come sorted newest-first (highest id first) from the backend.
      const seen = new Map<string, PatientRecord>();
      data.forEach((record) => {
        const key = record.patientName ?? record.patientId;
        if (!seen.has(key)) {
          seen.set(key, record);
        }
      });
      setPatients(Array.from(seen.values()));
    } catch (err) {
      console.error(err);
      setError("Could not load patient records from the server.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = patients.filter((p) => {
    const term = search.toLowerCase();
    return (
      p.patientName?.toLowerCase().includes(term) ||
      p.patientId?.toLowerCase().includes(term) ||
      p.riskLevel?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 md:p-12 pt-20 lg:pt-12">
        <div className="flex justify-between items-center mb-8 text-center lg:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-white w-full">
            Patient Registry
          </h1>
        </div>

        {/* Quick Access */}
        <div className="bg-[#00cba9]/20 border border-[#00cba9] p-4 rounded-xl mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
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
            className="w-full md:w-auto bg-[#00cba9] text-[#005f87] px-6 py-2 rounded-lg font-bold hover:bg-white transition cursor-pointer whitespace-nowrap"
          >
            View Latest Analysis →
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-[#FFFDD0] p-4 rounded-xl shadow-md mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by username, ID, or risk level..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 w-full py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-[#005f87]"
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-[#005f87] font-medium hover:bg-gray-50 transition">
            <Filter size={18} /> Filter
          </button>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-20 gap-3 text-[#005f87]">
                <Loader2 className="animate-spin h-8 w-8 text-[#00cba9]" />
                <span className="font-semibold text-lg">
                  Loading patients...
                </span>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-3">
                <AlertTriangle className="h-10 w-10 text-yellow-500" />
                <p>{error}</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-2 px-6 text-center">
                <p className="text-lg font-semibold">No patients found.</p>
                <p className="text-sm">
                  {search
                    ? "Try a different search term."
                    : "No patient data has been submitted yet."}
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className="bg-gray-100 text-[#005f87]">
                  <tr>
                    <th className="p-4 font-bold border-b">#</th>
                    <th className="p-4 font-bold border-b">Username</th>
                    <th className="p-4 font-bold border-b">Patient ID</th>
                    <th className="p-4 font-bold border-b">
                      Primary Condition
                    </th>
                    <th className="p-4 font-bold border-b">Risk Level</th>
                    <th className="p-4 font-bold border-b">Date</th>
                    <th className="p-4 font-bold border-b text-center">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, idx) => (
                    <tr
                      key={p.id}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="p-4 text-gray-400 text-sm">{idx + 1}</td>
                      <td className="p-4 font-bold text-gray-800 whitespace-nowrap">
                        {p.patientName || "Unknown"}
                      </td>
                      <td className="p-4 font-mono text-gray-500 text-sm whitespace-nowrap">
                        {p.patientId}
                      </td>
                      <td className="p-4 text-gray-700 whitespace-nowrap">
                        {getPrimaryCondition(p.report)}
                      </td>
                      <td className="p-4">
                        {(() => {
                          const risk = getOverallRiskFromReport(p.report);
                          return (
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${riskBadge(risk)}`}
                            >
                              {risk.toUpperCase()}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="p-4 text-gray-500 text-sm whitespace-nowrap">
                        {formatDate(p.timestamp)}
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() =>
                            navigate(`/doctor/patient-analysis?id=${p.id}`)
                          }
                          className="p-2 text-[#005f87] hover:bg-blue-50 rounded-full transition"
                          title="View Analysis"
                        >
                          <Eye size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PatientList;
