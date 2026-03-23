import React, { useState } from "react";
import PatientSidebar from "../../components/PatientSidebar";
import {
  Heart, Droplets, Activity, Thermometer,
  ClipboardList, CheckCircle2, Info
} from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";
import { useToast } from "../../context/ToastContext";

interface VitalField {
  key: string;
  label: string;
  unit: string;
  placeholder: string;
  normalRange: string;
  icon: React.ReactNode;
  iconBg: string;
  type?: "number" | "select";
  options?: string[];
  required?: boolean;
}

const VITAL_FIELDS: VitalField[] = [
  {
    key: "age",
    label: "Age",
    unit: "years",
    placeholder: "e.g. 45",
    normalRange: "Typical range: 18 – 100",
    icon: <ClipboardList size={18} />,
    iconBg: "bg-purple-500",
    required: true,
  },
  {
    key: "gender",
    label: "Biological Gender",
    unit: "",
    placeholder: "",
    normalRange: "As assigned at birth",
    icon: <Info size={18} />,
    iconBg: "bg-indigo-500",
    type: "select",
    options: ["Male", "Female"],
    required: true,
  },
  {
    key: "systolicBp",
    label: "Systolic Blood Pressure",
    unit: "mmHg",
    placeholder: "e.g. 120",
    normalRange: "Normal: < 120 mmHg",
    icon: <Heart size={18} />,
    iconBg: "bg-red-500",
    required: true,
  },
  {
    key: "diastolicBp",
    label: "Diastolic Blood Pressure",
    unit: "mmHg",
    placeholder: "e.g. 80",
    normalRange: "Normal: < 80 mmHg",
    icon: <Heart size={18} />,
    iconBg: "bg-rose-400",
    required: true,
  },
  {
    key: "chol",
    label: "Total Cholesterol",
    unit: "mg/dL",
    placeholder: "e.g. 190",
    normalRange: "Normal: < 200 mg/dL",
    icon: <Droplets size={18} />,
    iconBg: "bg-yellow-500",
    required: true,
  },
  {
    key: "glucose",
    label: "Fasting Blood Glucose",
    unit: "mg/dL",
    placeholder: "e.g. 95",
    normalRange: "Normal: 70 – 100 mg/dL",
    icon: <Thermometer size={18} />,
    iconBg: "bg-orange-500",
    required: true,
  },
  {
    key: "thalach",
    label: "Heart Rate (Resting)",
    unit: "bpm",
    placeholder: "e.g. 72",
    normalRange: "Normal: 60 – 100 bpm at rest",
    icon: <Activity size={18} />,
    iconBg: "bg-teal-500",
    required: true,
  },
  {
    key: "hba1c",
    label: "HbA1c",
    unit: "%",
    placeholder: "e.g. 5.7",
    normalRange: "Normal: < 5.7%",
    icon: <Droplets size={18} />,
    iconBg: "bg-red-400",
  },
  {
    key: "creatinine",
    label: "Creatinine",
    unit: "mg/dL",
    placeholder: "e.g. 1.0",
    normalRange: "Normal: 0.7 – 1.3 mg/dL",
    icon: <Activity size={18} />,
    iconBg: "bg-blue-400",
  },
  {
    key: "calcium",
    label: "Calcium",
    unit: "mg/dL",
    placeholder: "e.g. 9.5",
    normalRange: "Normal: 8.5 – 10.5 mg/dL",
    icon: <Thermometer size={18} />,
    iconBg: "bg-amber-500",
  },
  {
    key: "magnesium",
    label: "Magnesium",
    unit: "mg/dL",
    placeholder: "e.g. 2.0",
    normalRange: "Normal: 1.7 – 2.2 mg/dL",
    icon: <Activity size={18} />,
    iconBg: "bg-emerald-500",
  },
  {
    key: "potassium",
    label: "Potassium",
    unit: "mEq/L",
    placeholder: "e.g. 4.0",
    normalRange: "Normal: 3.5 – 5.1 mEq/L",
    icon: <Droplets size={18} />,
    iconBg: "bg-cyan-500",
  },
  {
    key: "sodium",
    label: "Sodium",
    unit: "mEq/L",
    placeholder: "e.g. 140",
    normalRange: "Normal: 135 – 145 mEq/L",
    icon: <Droplets size={18} />,
    iconBg: "bg-sky-500",
  },
  {
    key: "bun",
    label: "BUN",
    unit: "mg/dL",
    placeholder: "e.g. 15",
    normalRange: "Normal: 7 – 20 mg/dL",
    icon: <ClipboardList size={18} />,
    iconBg: "bg-slate-500",
  },
];

/**
 * Form for collecting patient clinical data.
 * Validates inputs before sending to the Spring Boot backend for ML processing.
 */
const InputData = () => {
  // State management for clinical vitals. Defaults are handled on the server.
  const [formData, setFormData] = useState<Record<string, string>>({
    age: "",
    gender: "Male",
    systolicBp: "",
    diastolicBp: "",
    chol: "",
    glucose: "",
    thalach: "",
    hba1c: "",
    creatinine: "",
    calcium: "",
    magnesium: "",
    potassium: "",
    sodium: "",
    bun: "",
  });
  
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * Encodes clinical inputs and triggers the multi-label risk pipeline.
   * On success, routes user to the results visualization dashboard.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Standard clinical validation: ensure all base metrics are present.
    const missing = VITAL_FIELDS.filter(
      (f) => f.required && !formData[f.key]?.trim()
    ).map((f) => f.label);

    if (missing.length > 0) {
      showToast(`Missing required metrics: ${missing.join(", ")}`, "warning", "Clinical Data Required");
      return;
    }

    // Prepare JSON payload for the Java Controller.
    const payload = {
      age: parseInt(formData.age),
      gender: formData.gender,
      systolicBp: parseInt(formData.systolicBp),
      diastolicBp: parseInt(formData.diastolicBp),
      chol: parseInt(formData.chol),
      glucose: parseFloat(formData.glucose),
      thalach: parseInt(formData.thalach),
      hba1c: formData.hba1c ? parseFloat(formData.hba1c) : null,
      creatinine: formData.creatinine ? parseFloat(formData.creatinine) : null,
      calcium: formData.calcium ? parseFloat(formData.calcium) : null,
      magnesium: formData.magnesium ? parseFloat(formData.magnesium) : null,
      potassium: formData.potassium ? parseFloat(formData.potassium) : null,
      sodium: formData.sodium ? parseFloat(formData.sodium) : null,
      bun: formData.bun ? parseFloat(formData.bun) : null,
      patientUsername: localStorage.getItem("username") ?? "Generic_Patient_User",
    };

    setLoading(true);
    try {
      // POSTing to the Java proxy which then calls the Python inference service.
      const response = await axios.post(`${API_BASE_URL}/api/ai/predict`, payload);

      if (response.data.report) {
        // Passing result state directly to the visualizations route to avoid redundant API calls.
        navigate("/patient-visualizations", {
          state: {
            report: response.data.report,
            xaiData: response.data.xaiData,
            advice: response.data.advice,
            inputs: payload,
          },
        });
      } else {
        showToast("AI engine returned success but no report was found.", "error", "Inference Failure");
      }
    } catch (err) {
      console.error("Critical connection failure to AI Gateway:", err);
      showToast("Unable to reach the analysis server. Please check your network.", "error", "Gateway Busy");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans text-white">
      <PatientSidebar />

      <main className="flex-1 lg:ml-64 p-8 md:p-12 pt-20 lg:pt-12">
        {/* Registration Header */}
        <div className="mb-10 text-center lg:text-left">
          <div className="flex flex-col lg:flex-row items-center gap-3 mb-2">
            <div className="bg-[#00cba9] p-3 rounded-xl shadow-lg">
              <Heart size={24} className="text-[#005f87]" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-[#FFFDD0]">Input Health Vitals</h1>
              <p className="text-blue-100 opacity-90 text-sm mt-0.5">
                Enter your clinical data below. Fields marked with <span className="text-white font-bold">*</span> are required.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Dynamic grid mapping of vitals for responsive lab entry */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {VITAL_FIELDS.map((field) => (
              <div
                key={field.key}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-[#00cba9]/50 hover:bg-white/15 transition-all group shadow-sm"
              >
                {/* Meta-information layout */}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`${field.iconBg} p-2.5 rounded-xl text-white group-hover:scale-110 transition-transform shrink-0`}>
                    {field.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm leading-tight truncate">
                      {field.label}
                      {field.required && (
                        <span className="text-red-400 ml-1">*</span>
                      )}
                    </p>
                    {field.unit && (
                      <p className="text-[#00cba9] text-xs font-medium">{field.unit}</p>
                    )}
                  </div>
                </div>

                {/* Patient Entry Widgets */}
                {field.type === "select" ? (
                  <select
                    name={field.key}
                    value={formData[field.key]}
                    onChange={handleChange}
                    className="w-full bg-white/20 text-white border border-white/30 rounded-xl p-3 text-sm focus:outline-none focus:border-[#00cba9] focus:bg-white/25 transition appearance-none cursor-pointer"
                  >
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt} className="text-[#005f87]">
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    name={field.key}
                    value={formData[field.key]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    min={0}
                    step="any"
                    className="w-full bg-white/20 text-white placeholder-white/40 border border-white/30 rounded-xl p-3 text-sm focus:outline-none focus:border-[#00cba9] focus:bg-white/25 transition"
                  />
                )}

                {/* Sub-label showing recommended clinical ranges for context */}
                <p className="text-blue-200/60 text-[10px] md:text-sm mt-2 italic">{field.normalRange}</p>
              </div>
            ))}
          </div>


          {/* Submission and Security Disclaimer */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 flex flex-col xl:flex-row items-center gap-6 shadow-lg">
            <div className="flex items-start gap-3 flex-1">
              <CheckCircle2 size={20} className="text-[#00cba9] flex-shrink-0 mt-0.5" />
              <p className="text-blue-100 text-xs md:text-sm leading-relaxed text-center lg:text-left">
                Your data is processed securely by our AI model. Results are saved
                privately to your account and never shared without your consent.
                Normal ranges are shown as a guide only — consult your doctor for
                clinical interpretation.
              </p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full xl:w-auto bg-[#00cba9] text-[#005f87] font-bold px-10 py-4 rounded-2xl hover:bg-white hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap text-lg"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Analysing…
                </>
              ) : (
                <>
                  <Heart size={20} />
                  Run AI Analysis
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default InputData;
