import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";
import { useToast } from "../../context/ToastContext";
import PatientSidebar from "../../components/PatientSidebar";
import {
  AlertTriangle,
  CheckCircle,
  Activity,
  Printer,
  Info,
  Loader2,
  ChevronDown,
  Clock,
} from "lucide-react";

type ReportItem = {
  disease: string;
  risk_level: string;
  probability: string | number;
  [key: string]: unknown;
};

type PatientInputs = Record<string, string | number | boolean>;

type ShapItem = {
  feature: string;
  impact: number;
  [key: string]: unknown;
};

type PredictionRecord = {
  id: number;
  patientId: string;
  patientName: string;
  riskLevel: string;
  timestamp: string;
  inputData: string;
  shapData: string;
  report: string;
  advice: string;
};

const formatDate = (ts: string) => {
  try {
    return new Date(ts).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return ts;
  }
};

/**
 * Component for displaying patient visualizations and health analysis results.
 */
const PatientVisualizations = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const username = localStorage.getItem("username") ?? "";

  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [report, setReport] = useState<ReportItem[]>([]);
  const [inputs, setInputs] = useState<PatientInputs | null>(null);
  const [shapData, setShapData] = useState<ShapItem[]>([]);
  const [advice, setAdvice] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  // Multi-Path Data Loading Strategy
  useEffect(() => {
    if (location.state?.report) {
      loadFromState(location.state);
      showToast(
        "Detection complete. Loading your clinical profile...",
        "success",
        "Analysis Ready",
      );
    }
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadFromState = (state: {
    report: ReportItem[];
    xaiData: ShapItem[];
    advice: string[];
    inputs: PatientInputs;
  }) => {
    setReport(state.report ?? []);
    setShapData(state.xaiData ?? []);
    setAdvice(state.advice ?? []);
    setInputs(state.inputs ?? null);
    setLoading(false);
  };

  /**
   * Fetches the full longitudinal history for the logged-in user. This allows the patient to compare current risks with past assessments.
   */
  const fetchHistory = async () => {
    if (!username) {
      if (!location.state?.report) {
        showToast(
          "Session expired or invalid. Please re-authenticate.",
          "warning",
          "Login Required",
        );
        setLoading(false);
      }
      return;
    }
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/ai/predictions/my-history/${encodeURIComponent(username)}`,
      );
      if (!res.ok) throw new Error("Backend history service unreachable");
      const data: PredictionRecord[] = await res.json();
      setHistory(data);

      if (!location.state?.report) {
        if (data.length === 0) {
          setLoading(false);
          return;
        }
        loadRecord(data[0]);
        setSelectedId(data[0].id);
      }
    } catch (err) {
      console.error("Clinical History Error:", err);
      if (!location.state?.report) {
        showToast(
          "Unable to synchronize your medical history.",
          "error",
          "Cloud Sync Failure",
        );
        setLoading(false);
      }
    }
  };

  /**
   * Parses serialized JSON strings from the database into structured visualization objects.
   */
  const loadRecord = (record: PredictionRecord) => {
    try {
      setReport(record.report ? JSON.parse(record.report) : []);
      setShapData(record.shapData ? JSON.parse(record.shapData) : []);
      setAdvice(record.advice ? JSON.parse(record.advice) : []);
      setInputs(record.inputData ? JSON.parse(record.inputData) : null);
      setSelectedId(record.id);
      setShowHistory(false);
      setLoading(false);
    } catch {
      showToast(
        "Critical error parsing historical clinical data.",
        "error",
        "Data Corruption",
      );
      setLoading(false);
    }
  };

  const handlePrint = () => {
    showToast("Preparing document for printing...", "info", "Print System");
    window.print();
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#005f87] text-white font-sans">
        <PatientSidebar />
        <div className="flex-1 lg:ml-64 flex items-center justify-center p-8 pt-24">
          <div className="text-center">
            <Loader2 className="animate-spin h-12 w-12 mx-auto mb-4 text-[#00cba9]" />
            <h2 className="text-xl font-bold">
              Loading your health records...
            </h2>
          </div>
        </div>
      </div>
    );
  }

  // Error / Empty
  if (!report || report.length === 0) {
    return (
      <div className="flex min-h-screen bg-[#005f87] text-white font-sans">
        <PatientSidebar />
        <div className="flex-1 lg:ml-64 flex flex-col items-center justify-center gap-4 text-center p-8 pt-24">
          <Activity className="h-16 w-16 text-[#00cba9] opacity-60" />
          <h2 className="text-2xl font-bold">No Health Records Found</h2>
          <p className="text-blue-200 max-w-md">
            You haven't submitted any health data yet or there was a problem
            retrieving your records. Submit your first analysis to see your
            personalised results here.
          </p>
          <button
            onClick={() => navigate("/input-data")}
            className="mt-2 bg-[#00cba9] text-[#005f87] px-6 py-2 rounded-full font-bold shadow-lg hover:bg-white transition"
          >
            Submit Health Data
          </button>
        </div>
      </div>
    );
  }

  // Main View
  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans text-white">
      <div className="print:hidden">
        <PatientSidebar />
      </div>

      <main className="flex-1 lg:ml-64 p-8 md:p-12 pt-20 lg:pt-12 print:ml-0 print:p-8 print:bg-white print:text-black">
        <header className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-8 text-center lg:text-left">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1 print:text-[#005f87]">
              Health Analysis Results
            </h1>
            <p className="text-blue-200 print:text-gray-500 text-sm">
              AI-Powered Risk Assessment &amp; Explanations
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 print:hidden w-full lg:w-auto">
            {/* History picker */}
            {history.length > 1 && (
              <div className="relative w-full sm:w-auto">
                <button
                  onClick={() => setShowHistory((v) => !v)}
                  className="w-full flex items-center justify-center gap-2 bg-white/10 border border-white/20 px-4 py-3 sm:py-2 rounded-xl text-sm font-semibold hover:bg-white/20 transition"
                >
                  <Clock size={16} />
                  Past Results ({history.length})
                  <ChevronDown size={14} />
                </button>

                {showHistory && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 bg-white text-[#005f87] rounded-2xl shadow-2xl z-50 w-full sm:w-72 overflow-hidden border border-gray-100">
                    <p className="px-4 py-3 text-xs font-bold uppercase text-gray-400 border-b">
                      Your Submission History
                    </p>
                    <ul className="max-h-72 overflow-y-auto">
                      {history.map((rec) => (
                        <li key={rec.id}>
                          <button
                            onClick={() => loadRecord(rec)}
                            className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition flex justify-between items-center ${selectedId === rec.id ? "bg-blue-50 font-bold" : ""}`}
                          >
                            <span className="text-sm">
                              {formatDate(rec.timestamp)}
                            </span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                rec.riskLevel?.toLowerCase() === "high"
                                  ? "bg-red-100 text-red-600"
                                  : rec.riskLevel?.toLowerCase() === "medium"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-green-100 text-green-700"
                              }`}
                            >
                              {rec.riskLevel?.toUpperCase() ?? "—"}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handlePrint}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#FFFDD0] text-[#005f87] px-5 py-3 rounded-xl font-bold hover:bg-white transition shadow-lg cursor-pointer"
            >
              <Printer size={20} />{" "}
              <span className="whitespace-nowrap">Print / Save as PDF</span>
            </button>
          </div>
        </header>

        {/* Risk Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 print:grid-cols-2">
          {report.map((item: ReportItem, index: number) => {
            const isHigh = item.risk_level?.includes("High");
            const isMedium = item.risk_level?.includes("Medium");

            const screenClasses = isHigh
              ? "bg-red-500/20 border-red-500/50 text-red-100"
              : isMedium
                ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-100"
                : "bg-green-500/20 border-green-500/50 text-green-100";

            const printClasses = isHigh
              ? "print:bg-red-50 print:border-red-600 print:text-red-900"
              : isMedium
                ? "print:bg-yellow-50 print:border-yellow-600 print:text-yellow-900"
                : "print:bg-green-50 print:border-green-600 print:text-green-900";

            const Icon = isHigh ? AlertTriangle : CheckCircle;

            return (
              <div
                key={index}
                className={`p-6 rounded-2xl border ${screenClasses} ${printClasses} backdrop-blur-md print:backdrop-blur-none print:shadow-none break-inside-avoid shadow-lg`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg">{item.disease}</h3>
                  <Icon className="shrink-0" />
                </div>
                <div className="text-2xl md:text-3xl font-bold mb-1">
                  {typeof item.probability === "number"
                    ? `${(item.probability * 100).toFixed(1)}%`
                    : item.probability}
                </div>
                <p className="text-xs font-medium uppercase tracking-wider opacity-70">
                  {item.risk_level}
                </p>
              </div>
            );
          })}
        </div>

        {/* SHAP Section */}
        <div className="bg-[#FFFDD0] text-[#005f87] p-6 md:p-8 rounded-2xl shadow-xl print:bg-white print:border print:border-gray-300 print:shadow-none break-inside-avoid">
          <h3 className="text-xl md:text-2xl font-bold mb-6 flex flex-col sm:flex-row sm:items-center gap-2">
            <Activity className="text-[#00cba9] print:text-[#005f87] shrink-0" />
            <span>Risk Factor Analysis</span>
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white/60 rounded-2xl p-4 md:p-5 border border-gray-200 overflow-hidden">
              <h4 className="font-bold mb-4 text-[10px] md:text-sm uppercase tracking-wide opacity-70">
                Key Predictors Performance
              </h4>
              {shapData && shapData.length > 0 ? (
                (() => {
                  const maxAbs = Math.max(
                    ...shapData.map((d) => Math.abs(d.impact)),
                    0.001,
                  );
                  return (
                    <div className="space-y-3">
                      {[...shapData]
                        .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
                        .map((entry, i) => {
                          const pct = Math.min(
                            (Math.abs(entry.impact) / maxAbs) * 100,
                            100,
                          );
                          const isPositive = entry.impact > 0;
                          const label = entry.feature.replace(/_/g, " ");
                          return (
                            <div key={i} className="flex flex-col gap-1">
                              <div className="flex justify-between items-center text-[10px] md:text-xs">
                                <span
                                  className="font-bold text-[#005f87] truncate max-w-[180px]"
                                  title={label}
                                >
                                  {label}
                                </span>
                                <span
                                  className={`font-bold ${isPositive ? "text-red-500" : "text-green-600"}`}
                                >
                                  {isPositive ? "+" : ""}
                                  {entry.impact.toFixed(4)}
                                </span>
                              </div>
                              <div className="relative h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                {isPositive ? (
                                  <div
                                    className="absolute left-0 top-0 h-full bg-red-400 rounded-full transition-all duration-500"
                                    style={{ width: `${pct}%` }}
                                  />
                                ) : (
                                  <div
                                    className="absolute right-0 top-0 h-full bg-green-500 rounded-full transition-all duration-500"
                                    style={{ width: `${pct}%` }}
                                  />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 bg-red-400 rounded-sm" />
                          <span className="text-[10px] md:text-xs text-gray-500">
                            Increases Risk
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 bg-green-500 rounded-sm" />
                          <span className="text-[10px] md:text-xs text-gray-500">
                            Reduces Risk
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="flex items-center justify-center h-40 text-gray-400 italic text-sm">
                  Processing explanation…
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center gap-6">
              <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <Info size={18} className="text-blue-500 shrink-0" />
                  <span className="text-sm md:text-base">
                    Clinical Interpretation
                  </span>
                </h4>
                <div className="text-xs md:text-sm leading-relaxed opacity-80">
                  <p className="mb-3">
                    The analysis identifies factors that influenced your risk
                    prediction.
                  </p>
                  <div className="space-y-2">
                    <p className="flex items-start gap-2">
                      <span className="text-red-500 font-black shrink-0">
                        •
                      </span>
                      <span>
                        <span className="font-bold text-red-500">Red Bars</span>
                        : Factors that increase your risk probability.
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="text-green-500 font-black shrink-0">
                        •
                      </span>
                      <span>
                        <span className="font-bold text-green-500">
                          Green Bars
                        </span>
                        : Factors that lower your risk probability.
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {advice && advice.length > 0 && (
                <div className="bg-blue-50 p-5 md:p-6 rounded-xl border border-blue-100 shadow-sm">
                  <h4 className="font-bold mb-3 flex items-center gap-2 text-[#005f87]">
                    <CheckCircle
                      size={18}
                      className="text-[#00cba9] shrink-0"
                    />{" "}
                    <span className="text-sm md:text-base">
                      Recommended Actions
                    </span>
                  </h4>
                  <ul className="space-y-2">
                    {advice.map((tip, idx) => (
                      <li
                        key={idx}
                        className="text-[10px] md:text-sm text-gray-700 flex items-start gap-2"
                      >
                        <span className="text-[#00cba9] font-bold shrink-0 mt-0.5">
                          •
                        </span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Vitals Summary */}
          <div className="mt-8 bg-white/50 p-5 md:p-6 rounded-xl border border-[#005f87]/10 print:border-gray-300 print:bg-gray-50">
            <h4 className="font-bold mb-4 text-[#005f87]">
              Patient Vitals Summary:
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3 text-sm font-medium opacity-90">
              {inputs &&
                Object.entries(inputs)
                  .filter(
                    ([key]) =>
                      !["patientUsername", "calcium", "magnesium"].includes(
                        key,
                      ),
                  )
                  .map(([key, val]: [string, string | number | boolean]) => (
                    <li
                      key={key}
                      className="border-b border-gray-200 pb-2 flex justify-between gap-4"
                    >
                      <span
                        className="uppercase text-gray-500 text-xs truncate"
                        title={key}
                      >
                        {key.replace(/_/g, " ")}
                      </span>
                      <span className="text-base font-bold shrink-0">
                        {String(val)}
                      </span>
                    </li>
                  ))}
            </ul>
          </div>

          <div className="mt-8 text-xs text-center text-gray-400 print:block hidden">
            Report Generated by Multi-CardioX AI •{" "}
            {new Date().toLocaleDateString()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PatientVisualizations;
