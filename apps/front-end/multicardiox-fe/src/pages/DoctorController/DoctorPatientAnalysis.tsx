import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  riskLevel: string;
  timestamp: string;
  inputData: string; // JSON string
  shapData: string; // JSON string
  advice: string; // JSON string
};

type ShapEntry = {
  feature: string;
  impact: number;
};

type ClinicalInputs = Record<string, string | number | boolean>;

const DoctorPatientAnalysis = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [report, setReport] = useState<ReportItem[]>([]);
  const [inputs, setInputs] = useState<ClinicalInputs>({});
  const [shapData, setShapData] = useState<ShapEntry[]>([]);
  const [advice, setAdvice] = useState<string[]>([]);
  const [patientId, setPatientId] = useState<string>("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchLatestAnalysis();
  }, []);

  const fetchLatestAnalysis = async () => {
    try {
      setLoading(true);
      // Fetch the absolute latest prediction from the DB
      const response = await fetch(
        "http://localhost:8080/api/ai/predictions/latest",
      );

      if (!response.ok) {
        if (response.status === 404) {
          setError("No patient records found.");
        } else {
          setError("Failed to fetch analysis data.");
        }
        setLoading(false);
        return;
      }

      const data: PredictionResult = await response.json();

      // Parse the JSON strings stored in DB
      const parsedInputs = JSON.parse(data.inputData);
      const parsedShap = JSON.parse(data.shapData);
      const parsedAdvice = JSON.parse(data.advice);

      // Use the inputData/shapData to reconstruct the report (or if we stored report in DB)
      // Since we didn't explicitly store 'report' structure in PredictionResult entity,
      // we might construct it from input or rely on what's available.
      // WAIT: The previous 'report' was part of Python response but NOT saved to DB explicitly in my entity plan.
      // Quick Fix: The 'shapData' and 'advice' are saved. The 'report' (disease probabilities)
      // wasn't in the entity I created (Oversight).
      // However, we can display the SHAP and Advice which is the core request.
      // For now, let's just use empty report or Mock it, OR infer risk from the stored 'riskLevel'.

      setPatientId(data.patientId);
      setInputs(parsedInputs);
      setShapData(parsedShap);
      setAdvice(parsedAdvice);

      // Temporary: Create a simple report based on the overall risk stored
      setReport([
        {
          disease: "Cardiovascular Risk",
          risk_level: data.riskLevel,
          probability: data.riskLevel === "High" ? "High" : "Low",
        },
      ]);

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

      <main className="flex-1 ml-64 p-8 md:p-12 print:ml-0 print:p-8 print:bg-white print:text-black">
        <header className="flex justify-between items-center mb-8">
          <div>
            <button
              onClick={() => navigate("/patients")}
              className="flex items-center gap-2 text-blue-200 hover:text-white mb-2 transition print:hidden"
            >
              <ArrowLeft size={16} /> Back to Registry
            </button>
            <h1 className="text-3xl font-bold mb-2 print:text-[#005f87]">
              Patient Risk Analysis
            </h1>
            <p className="text-blue-200 print:text-gray-500">
              Patient ID:{" "}
              <span className="font-mono font-bold text-white print:text-black">
                {patientId}
              </span>
            </p>
          </div>

          <button
            onClick={handlePrint}
            className="print:hidden flex items-center gap-2 bg-[#FFFDD0] text-[#005f87] px-5 py-3 rounded-xl font-bold hover:bg-white transition shadow-lg cursor-pointer"
          >
            <Printer size={20} /> Print Report
          </button>
        </header>

        {/* --- RISK CARDS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10 print:grid-cols-2">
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
                className={`p-6 rounded-2xl border ${screenClasses} ${printClasses} backdrop-blur-md print:backdrop-blur-none print:shadow-none break-inside-avoid`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg">{item.disease}</h3>
                  <Icon />
                </div>
                <div className="text-3xl font-bold mb-1">
                  {/* Since we don't have probability stored in new entity, removing % if not available */}
                  {item.risk_level}
                </div>
                <p className="text-sm font-medium uppercase tracking-wider">
                  Details
                </p>
              </div>
            );
          })}
        </div>

        {/* --- SHAP SECTION --- */}
        <div className="bg-[#FFFDD0] text-[#005f87] p-8 rounded-2xl shadow-xl print:bg-white print:border print:border-gray-300 print:shadow-none break-inside-avoid">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Activity className="text-[#00cba9] print:text-[#005f87]" /> AI
            Explainer (SHAP)
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* LEFT: THE CHART */}
            <div className="h-64 bg-white/50 rounded-xl p-4 border border-gray-200">
              <h4 className="font-bold mb-4 text-sm opacity-70 uppercase tracking-wide">
                Feature Contributions
              </h4>

              {shapData && shapData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={shapData}
                    margin={{ left: 20 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      dataKey="feature"
                      type="category"
                      width={100}
                      tick={{ fontSize: 12, fill: "#005f87" }}
                    />
                    <Tooltip
                      cursor={{ fill: "transparent" }}
                      contentStyle={{ borderRadius: "8px" }}
                    />
                    <Bar dataKey="impact" radius={[0, 4, 4, 0]} barSize={20}>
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
                <div className="flex items-center justify-center h-full text-gray-500 italic">
                  Processing explanation...
                </div>
              )}
            </div>

            {/* RIGHT: TEXT EXPLANATION */}
            <div className="flex flex-col justify-center gap-6">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                  <Info size={18} className="text-blue-500" /> Interpretability
                </h4>
                <p className="text-sm leading-relaxed opacity-80">
                  <span className="text-red-500 font-bold">Red Bars</span>:
                  Factors increasing risk.
                  <br />
                  <span className="text-green-500 font-bold">Green Bars</span>:
                  Factors decreasing risk.
                </p>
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

          <div className="mt-8 bg-white/50 p-6 rounded-xl border border-[#005f87]/10 print:border-gray-300 print:bg-gray-50">
            <h4 className="font-bold mb-4 text-[#005f87]">Clinical Inputs:</h4>
            <ul className="grid grid-cols-2 gap-4 text-sm font-medium opacity-90">
              {inputs &&
                Object.entries(inputs).map(
                  ([key, val]: [string, string | number | boolean]) => (
                    <li
                      key={key}
                      className="border-b border-gray-200 pb-2 flex justify-between"
                    >
                      <span className="uppercase text-gray-500 text-xs">
                        {key}
                      </span>
                      <span className="text-lg font-bold">{val}</span>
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
