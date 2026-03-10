import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";
import Sidebar from "../../components/SideBar";
import {
  AlertTriangle,
  CheckCircle,
  Activity,
  Printer,
  Info,
  ArrowLeft,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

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
  inputData: string; // JSON string
  shapData: string; // JSON string
  report: string; // JSON string
  advice: string; // JSON string
};

type ShapEntry = {
  feature: string;
  impact: number;
};

type ClinicalInputs = Record<string, string | number | boolean>;

const DoctorPatientAnalysis = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const predictionId = searchParams.get("id"); // ?id=123 passed from PatientList

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const fetchAnalysis = async () => {
    try {
      setLoading(true);

      // Use specific ID endpoint if available, otherwise fall back to latest
      const url = predictionId
        ? `${API_BASE_URL}/api/ai/predictions/${predictionId}`
        : `${API_BASE_URL}/api/ai/predictions/latest`;

      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 404) {
          setError("No patient record found.");
        } else {
          setError("Failed to fetch analysis data.");
        }
        setLoading(false);
        return;
      }

      const data: PredictionResult = await response.json();

      const parsedInputs = JSON.parse(data.inputData);
      const parsedShap = JSON.parse(data.shapData);
      const parsedReport = data.report ? JSON.parse(data.report) : [];
      const parsedAdvice = JSON.parse(data.advice);

      setPatientId(data.patientId);
      setPatientName(data.patientName ?? "");
      setInputs(parsedInputs);
      setShapData(parsedShap);
      setAdvice(parsedAdvice);
      setReport(parsedReport);

      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Network error connecting to backend.");
      setLoading(false);
    }
  };


  const handlePrint = () => {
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

  if (error) {
    return (
      <div className="flex min-h-screen bg-[#005f87] text-white font-sans">
        <Sidebar />
        <div className="flex-1 ml-64 flex flex-col items-center justify-center p-8 text-center">
          <AlertTriangle className="h-16 w-16 text-yellow-400 mb-4" />
          <h2 className="text-2xl font-bold mb-4">{error}</h2>
          <p className="text-blue-200 mb-6">
            No analysis data could be retrieved from the database.
          </p>
          <button
            onClick={() => navigate("/patients")}
            className="bg-[#00cba9] text-[#005f87] px-6 py-2 rounded-full font-bold shadow-lg hover:bg-white transition"
          >
            Back to Patient Registry
          </button>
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

        {/* --- RISK CARDS --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 print:grid-cols-2">
          {report.map((item: ReportItem, index: number) => {
            const isHigh = item.risk_level.includes("High");
            const isMedium = item.risk_level.includes("Medium");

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
                  {item.risk_level}
                </div>
                <p className="text-xs font-medium uppercase tracking-wider opacity-70">
                  Risk Category
                </p>
              </div>
            );
          })}
        </div>

        {/* --- SHAP SECTION --- */}
        <div className="bg-[#FFFDD0] text-[#005f87] p-6 md:p-8 rounded-2xl shadow-xl print:bg-white print:border print:border-gray-300 print:shadow-none break-inside-avoid">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Activity className="text-[#00cba9] print:text-[#005f87]" /> AI
            Explainer (SHAP)
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* LEFT: THE CHART */}
            <div className="h-72 md:h-80 bg-white/50 rounded-xl p-4 border border-gray-200">
              <h4 className="font-bold mb-4 text-xs opacity-70 uppercase tracking-wide">
                Feature Contributions
              </h4>

              {shapData && shapData.length > 0 ? (
                <ResponsiveContainer width="100%" height="85%">
                  <BarChart
                    layout="vertical"
                    data={shapData}
                    margin={{ left: 10, right: 30 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      dataKey="feature"
                      type="category"
                      width={100}
                      tick={{ fontSize: 10, fill: "#005f87" }}
                    />
                    <Tooltip
                      cursor={{ fill: "transparent" }}
                      contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                    />
                    <Bar dataKey="impact" radius={[0, 4, 4, 0]} barSize={18}>
                      {shapData.map((entry: ShapEntry, index: number) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.impact > 0 ? "#ef4444" : "#22c55e"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 italic text-sm">
                  Processing explanation...
                </div>
              )}
            </div>

            {/* RIGHT: TEXT EXPLANATION */}
            <div className="flex flex-col gap-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h4 className="font-bold mb-3 flex items-center gap-2">
                  <Info size={18} className="text-blue-500" /> Interpretability
                </h4>
                <div className="text-sm leading-relaxed opacity-80">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                    <span><span className="font-bold text-red-500">Red Bars</span>: Factors increasing risk.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                    <span><span className="font-bold text-green-500">Green Bars</span>: Factors decreasing risk.</span>
                  </div>
                </div>
              </div>

              {/* ACTIONABLE ADVICE */}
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
                Object.entries(inputs).map(
                  ([key, val]: [string, string | number | boolean]) => (
                    <li
                      key={key}
                      className="border-b border-gray-200 pb-2 flex justify-between gap-4"
                    >
                      <span className="uppercase text-gray-500 text-xs truncate" title={key}>
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="text-base font-bold shrink-0">{String(val)}</span>
                    </li>
                  ),
                )}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorPatientAnalysis;
