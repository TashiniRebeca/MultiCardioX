import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../components/SideBar"; // Doctor Sidebar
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
    [key: string]: unknown;
};

type PatientInputs = Record<string, string | number | boolean>;

type ShapItem = {
    feature: string;
    impact: number;
    [key: string]: unknown;
};

const DoctorPatientAnalysis = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // Load Data from LocalStorage (Simulating Database Fetch for latest patient)
    const [report] = useState<ReportItem[]>(() => {
        if (location.state?.report) return location.state.report as ReportItem[];
        const saved = localStorage.getItem("latestPatientReport");
        return saved ? (JSON.parse(saved) as ReportItem[]) : [];
    });

    const [inputs] = useState<PatientInputs | null>(() => {
        if (location.state?.inputs) return location.state.inputs as PatientInputs;
        const saved = localStorage.getItem("latestPatientInputs");
        return saved ? (JSON.parse(saved) as PatientInputs) : null;
    });

    const [shapData] = useState<ShapItem[]>(() => {
        if (location.state?.xaiData) return location.state.xaiData as ShapItem[];
        const saved = localStorage.getItem("latestPatientShap");
        return saved ? (JSON.parse(saved) as ShapItem[]) : [];
    });

    const [advice] = useState<string[]>(() => {
        if (location.state?.advice) return location.state.advice as string[];
        const saved = localStorage.getItem("latestPatientAdvice");
        return saved ? (JSON.parse(saved) as string[]) : [];
    });

    const handlePrint = () => {
        window.print();
    };

    // Empty State
    if (!report || report.length === 0) {
        return (
            <div className="flex min-h-screen bg-[#005f87] text-white font-sans">
                <Sidebar />
                <div className="flex-1 ml-64 flex flex-col items-center justify-center">
                    <h2 className="text-2xl font-bold mb-4">No Recent Analysis Found</h2>
                    <p className="text-blue-200 mb-6">Process a patient record to see details here.</p>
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
            {/* Hide Sidebar when printing */}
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
                            AI-Generated Clinical Insights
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
                                    {typeof item.probability === "number"
                                        ? `${(item.probability * 100).toFixed(1)}%`
                                        : item.probability}
                                </div>
                                <p className="text-sm font-medium uppercase tracking-wider">
                                    {item.risk_level}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* --- SHAP SECTION --- */}
                <div className="bg-[#FFFDD0] text-[#005f87] p-8 rounded-2xl shadow-xl print:bg-white print:border print:border-gray-300 print:shadow-none break-inside-avoid">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <Activity className="text-[#00cba9] print:text-[#005f87]" /> AI Explainer (SHAP)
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
                                            {shapData.map((entry: ShapItem, index: number) => (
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
                                    <span className="text-red-500 font-bold">Red Bars</span>: Factors increasing risk.<br />
                                    <span className="text-green-500 font-bold">Green Bars</span>: Factors decreasing risk.
                                </p>
                            </div>

                            {/* ACTIONABLE ADVICE */}
                            {advice && advice.length > 0 && (
                                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm">
                                    <h4 className="font-bold mb-3 flex items-center gap-2 text-[#005f87]">
                                        <CheckCircle size={18} className="text-[#00cba9]" /> Suggested Interventions
                                    </h4>
                                    <ul className="space-y-2">
                                        {advice.map((tip, idx) => (
                                            <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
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
                        <h4 className="font-bold mb-4 text-[#005f87]">
                            Clinical Inputs:
                        </h4>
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
