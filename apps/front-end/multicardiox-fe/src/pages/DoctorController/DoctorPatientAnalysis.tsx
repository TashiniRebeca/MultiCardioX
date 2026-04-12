import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";
import { useToast } from "../../context/ToastContext";
import Sidebar from "../../components/SideBar";
import {
  AlertTriangle,
  CheckCircle,
  Activity,
  Printer,
  Info,
  ArrowLeft,
} from "lucide-react";

type ReportItem = {
  disease: string;
  risk_level: string;
  probability: string | number;
};

type PredictionResult = {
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

type ShapEntry = {
  feature: string;
  impact: number;
};

type ClinicalInputs = Record<string, string | number | boolean>;

const DoctorPatientAnalysis = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const predictionId = searchParams.get("id");

  const [loading, setLoading] = useState(true);

  const [report, setReport] = useState<ReportItem[]>([]);
  const [inputs, setInputs] = useState<ClinicalInputs>({});
  const [shapData, setShapData] = useState<ShapEntry[]>([]);
  const [advice, setAdvice] = useState<string[]>([]);
  const [patientId, setPatientId] = useState<string>("");
  const [patientName, setPatientName] = useState<string>("");

  useEffect(() => {
    fetchAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [predictionId]);

  /**
   * Retrieves the specific clinical analysis record using either the query ID (for doctor review) or the latest cached result.
   */
  const fetchAnalysis = async () => {
    try {
      setLoading(true);

      const url = predictionId
        ? `${API_BASE_URL}/api/ai/predictions/${predictionId}`
        : `${API_BASE_URL}/api/ai/predictions/latest`;

      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 404) {
          showToast(
            "Patient record not found in the repository.",
            "info",
            "Record Missing",
          );
        } else {
          showToast(
            "Cloud service error while fetching diagnostics.",
            "error",
            "Service Error",
          );
        }
        setLoading(false);
        return;
      }

      const data: PredictionResult = await response.json();

      // De-serializing clinical reports stored as JSONB-style strings.
      const parsedInputs = JSON.parse(data.inputData);
      const parsedShap = JSON.parse(data.shapData);
      const parsedReport = data.report ? JSON.parse(data.report) : [];
      const parsedAdvice = JSON.parse(data.advice);

      setPatientId(data.patientId);
      setPatientName(data.patientName ?? "Anonymous Patient");
      setInputs(parsedInputs);
      setShapData(parsedShap);
      setAdvice(parsedAdvice);
      setReport(parsedReport);

      setLoading(false);
    } catch (err) {
      console.error("Diagnostic Data Fetch Failure:", err);
      showToast(
        "Unable to reach the clinical database.",
        "error",
        "Gateway Error",
      );
      setLoading(false);
    }
  };

  const handlePrint = () => {
    showToast("Preparing document for printing...", "info", "Print System");
    window.print();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#005f87] text-white font-sans items-center justify-center">
        <div className="text-center">
          <Activity className="animate-spin h-12 w-12 mx-auto mb-4 text-[#00cba9]" />
          <h2 className="text-xl font-bold">Loading Patient Analysis...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans text-white">
      <div className="print:hidden">
        <Sidebar />
      </div>

      <main className="flex-1 lg:ml-64 p-6 md:p-12 pt-20 lg:pt-12 print:ml-0 print:p-8 print:bg-white print:text-black">
        <header className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-8 text-center lg:text-left">
          <div>
            <button
              onClick={() => navigate("/patients")}
              className="flex items-center justify-center lg:justify-start gap-2 text-blue-200 hover:text-white mb-2 transition print:hidden w-full"
            >
              <ArrowLeft size={16} /> Back to Registry
            </button>
            <h1 className="text-2xl md:text-3xl font-bold mb-2 print:text-[#005f87]">
              Patient Risk Analysis
            </h1>
            <div className="text-blue-200 print:text-gray-500 text-sm md:text-base">
              {patientName && (
                <div className="mb-1">
                  Patient:{" "}
                  <span className="font-bold text-white print:text-black mr-3">
                    {patientName}
                  </span>
                </div>
              )}
              <div>
                ID:{" "}
                <span className="font-mono font-bold text-white print:text-black">
                  {patientId}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="print:hidden flex items-center gap-2 bg-[#FFFDD0] text-[#005f87] px-5 py-3 rounded-xl font-bold hover:bg-white transition shadow-lg cursor-pointer w-full lg:w-auto justify-center"
          >
            <Printer size={20} /> Print Report
          </button>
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
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Activity className="text-[#00cba9] print:text-[#005f87]" /> AI
            Explainer (SHAP)
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-white/60 rounded-2xl p-5 md:p-6 border border-gray-200 overflow-hidden min-h-[350px]">
              <h4 className="font-bold mb-5 text-[10px] md:text-sm uppercase tracking-wide opacity-70 text-[#005f87]">
                Key Risk Predictors (Weighted Impact)
              </h4>
              {shapData && shapData.length > 0 ? (
                (() => {
                  const maxAbs = Math.max(
                    ...shapData.map((d) => Math.abs(d.impact)),
                    0.001,
                  );
                  return (
                    <div className="space-y-4">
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
                            <div key={i} className="flex flex-col gap-1.5">
                              <div className="flex justify-between items-center text-[10px] md:text-xs">
                                <span
                                  className="font-bold text-[#005f87] capitalize truncate max-w-[200px]"
                                  title={label}
                                >
                                  {label}
                                </span>
                                <span
                                  className={`font-mono font-bold ${isPositive ? "text-red-500" : "text-green-600"}`}
                                >
                                  {isPositive ? "↑" : "↓"}{" "}
                                  {entry.impact.toFixed(4)}
                                </span>
                              </div>
                              <div className="relative h-4 bg-gray-100 rounded-lg overflow-hidden flex shadow-inner border border-gray-200/50">
                                <div
                                  className={`h-full transition-all duration-1000 ease-out rounded-r-lg ${isPositive ? "bg-gradient-to-r from-red-400 to-red-500" : "bg-gradient-to-r from-green-400 to-green-500"}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      <div className="flex flex-wrap items-center gap-6 mt-8 pt-5 border-t border-gray-200/50">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-gradient-to-r from-red-400 to-red-500 rounded shadow-sm" />
                          <span className="text-[10px] md:text-xs text-gray-600 font-bold uppercase tracking-tight">
                            Promotes Disease Risk
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-gradient-to-r from-green-400 to-green-500 rounded shadow-sm" />
                          <span className="text-[10px] md:text-xs text-gray-600 font-bold uppercase tracking-tight">
                            Counteracts Disease Risk
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400 italic text-sm gap-2">
                  <Activity className="animate-pulse h-8 w-8 text-[#00cba9]" />
                  <span>Generating impact analysis…</span>
                </div>
              )}
            </div>

            {/* Text Explanation */}
            <div className="flex flex-col gap-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <Info size={18} className="text-blue-500" /> Interpretability
                </h4>
                <div className="text-sm leading-relaxed opacity-80 space-y-3">
                  <p className="text-xs text-gray-500 font-medium mb-2 border-b pb-2">
                    The horizontal length of each bar represents the absolute magnitude of that biomarker's influence on the AI's final decision.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-sm mt-1 shrink-0"></div>
                      <span className="leading-tight">
                        <span className="font-bold text-red-500 block">Red Variables (Elevating Risk)</span>
                        Clinical values pushing the patient's risk profile higher than the population baseline.
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-sm mt-1 shrink-0"></div>
                      <span className="leading-tight">
                        <span className="font-bold text-green-500 block">
                          Green Variables (Protective)
                        </span>
                        Normal or well-managed clinical values acting to keep the patient's overall risk score low.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actionable Advice */}
              {advice && advice.length > 0 && (
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm">
                  <h4 className="font-bold mb-3 flex items-center gap-2 text-[#005f87]">
                    <CheckCircle size={18} className="text-[#00cba9]" />{" "}
                    Suggested Interventions
                  </h4>
                  <ul className="space-y-2">
                    {advice.map((tip, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-gray-700 flex items-start gap-2"
                      >
                        <span className="text-[#00cba9] font-bold">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 bg-white/50 p-5 md:p-6 rounded-xl border border-[#005f87]/10 print:border-gray-300 print:bg-gray-50">
            <h4 className="font-bold mb-4 text-[#005f87]">Clinical Inputs:</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3 text-sm font-medium opacity-90">
              {inputs &&
                Object.entries(inputs)
                  .filter(
                    ([_, val]) =>
                      val !== null && val !== undefined && val !== "",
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
        </div>
      </main>
    </div>
  );
};

export default DoctorPatientAnalysis;
