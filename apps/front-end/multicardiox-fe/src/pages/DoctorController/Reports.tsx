import { useState } from "react";
import Sidebar from "../../components/SideBar";
import { API_BASE_URL } from "../../config/config";
import { useToast } from "../../context/ToastContext";
import { Activity, Search, Heart } from "lucide-react";

type PredictionRecord = {
  id: number;
  patientId: string;
  patientName?: string;
  riskLevel: string;
  timestamp: string;
  inputData: string;
  shapData: string;
  report: string;
};

/**
 * Functional component for displaying and searching through doctor reports.
 * Handles search functionality to fetch patient records and corresponding ML SHAP Force Plots.
 */
const DoctorReports = () => {
  const { showToast } = useToast();
  const [searchUsername, setSearchUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const [patientRecord, setPatientRecord] = useState<PredictionRecord | null>(
    null,
  );
  const [shapHtmlDocument, setShapHtmlDocument] = useState<string>("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchUsername.trim()) {
      showToast(
        "Please enter a patient username to search.",
        "warning",
        "Input Required",
      );
      return;
    }

    setLoading(true);
    setPatientRecord(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/ai/predictions/my-history/${encodeURIComponent(searchUsername.trim())}`,
      );

      if (!response.ok) {
        showToast(
          "Patient not found or has no analysis records.",
          "error",
          "Search Failed",
        );
        setLoading(false);
        return;
      }

      const data: PredictionRecord[] = await response.json();

      if (data && data.length > 0) {
        // Take the latest record for the force plot
        const latestRecord = data[0];
        setPatientRecord(latestRecord);

        showToast(
          "Fetching exact ML SHAP Force Plots... this may take a few seconds.",
          "info",
          "Crunching Numbers",
        );

        try {
          const inputJson = JSON.parse(latestRecord.inputData);
          const shapResponse = await fetch(
            `${API_BASE_URL}/api/ai/shap_html_report`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(inputJson),
            },
          );
          const shapDataObj = await shapResponse.json();
          if (shapDataObj.html) {
            setShapHtmlDocument(shapDataObj.html);
            showToast(
              "Patient record and ML plots successfully retrieved.",
              "success",
              "Plots Ready",
            );
          } else {
            throw new Error("No HTML stream returned");
          }
        } catch (htmlErr) {
          console.error("SHAP HTML fetch failed:", htmlErr);
          showToast(
            "Could not generate exact mathematical plots.",
            "error",
            "ML Engine Error",
          );
        }
      } else {
        showToast(
          "This patient has not submitted any health data yet.",
          "info",
          "No Records",
        );
      }
    } catch (err) {
      console.error("Search API Error:", err);
      showToast(
        "Unable to reach the clinical database.",
        "error",
        "Network Error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans text-white">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-6 md:p-12 pt-20 lg:pt-12">
        <header className="mb-10 text-center lg:text-left">
          <h1 className="text-2xl md:text-3xl font-bold mb-2 text-[#FFFDD0]">
            Clinical Reports Search
          </h1>
          <p className="text-blue-200 text-sm md:text-base opacity-90">
            Search for a patient's username to view their specific AI-driven
            SHAP Force Plot.
          </p>
        </header>

        {/* Search Bar */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg max-w-2xl mb-12">
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Enter Patient Username (e.g. JohnDoe123)"
                value={searchUsername}
                onChange={(e) => setSearchUsername(e.target.value)}
                className="w-full bg-white text-[#005f87] border border-transparent rounded-xl py-3 pl-4 pr-10 outline-none focus:ring-2 focus:ring-[#00cba9] transition-all font-semibold"
              />
              <Search
                className="absolute right-3 top-3.5 text-gray-400"
                size={20}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#00cba9] text-[#005f87] px-8 py-3 rounded-xl font-bold hover:bg-white transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <Activity className="animate-spin" size={20} />
              ) : (
                "Search"
              )}
            </button>
          </form>
        </div>

        {/* Force Plot Results Area */}
        {patientRecord &&
          shapHtmlDocument &&
          (() => {
            let overallRisk = "Low Risk";
            try {
              const items: Array<{ risk_level?: string }> = JSON.parse(
                patientRecord.report,
              );
              if (
                items.some((i) => i.risk_level?.toLowerCase().includes("high"))
              )
                overallRisk = "High Risk";
              else if (
                items.some((i) =>
                  i.risk_level?.toLowerCase().includes("medium"),
                )
              )
                overallRisk = "Medium Risk";
            } catch (error) {
              console.error("Failed to parse patient report risk data:", error);
            }

            return (
              <div className="bg-[#FFFDD0] text-[#005f87] p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-6 duration-500">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-[#005f87]/10 pb-6 gap-4">
                  <div>
                    <h2 className="text-2xl font-black mb-1 flex items-center gap-2">
                      <Heart className="text-red-500 fill-current" size={24} />
                      {searchUsername}'s Analysis Profile
                    </h2>
                    <p className="text-sm font-semibold opacity-70">
                      Latest Record:{" "}
                      {new Date(patientRecord.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div
                    className={`px-4 py-2 rounded-xl font-black uppercase tracking-wider text-sm shadow-inner
                     ${
                       overallRisk === "High Risk"
                         ? "bg-red-100 text-red-600 border border-red-200"
                         : overallRisk === "Medium Risk"
                           ? "bg-yellow-100 text-yellow-600 border border-yellow-200"
                           : "bg-green-100 text-green-600 border border-green-200"
                     }`}
                  >
                    Overall Status: {overallRisk}
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Activity className="text-[#00cba9]" /> Authentic SHAP Force
                  Plots
                </h3>
                <div className="bg-white border border-[#005f87]/20 p-5 rounded-2xl mb-6 text-[#005f87] shadow-sm">
                  <h4 className="font-extrabold mb-3 flex items-center gap-2">
                    <Activity size={18} className="text-red-500" /> How to Read
                    Force Plots (Clinical Guide)
                  </h4>
                  <ul className="space-y-2 text-sm opacity-90 pl-2">
                    <li className="flex items-start gap-2">
                      <div className="w-3 h-3 bg-red-500 mt-1 shrink-0"></div>
                      <span>
                        <strong className="text-red-600">
                          Red Arrows (Pushing Right):
                        </strong>{" "}
                        Clinical features elevating the patient's risk above the
                        average baseline.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-3 h-3 bg-blue-500 mt-1 shrink-0"></div>
                      <span>
                        <strong className="text-blue-600">
                          Blue Arrows (Pushing Left):
                        </strong>{" "}
                        Normal or protective features lowering the risk.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-3 h-3 bg-gray-400 rounded-full mt-1 shrink-0"></div>
                      <span>
                        <strong>Arrow Width:</strong> The longer the arrow, the
                        greater the absolute magnitude of its impact on the
                        decision.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-2xl w-full border border-gray-200 shadow-sm overflow-hidden h-[900px]">
                  <iframe
                    srcDoc={shapHtmlDocument}
                    className="w-full h-full border-none"
                    title="SHAP Native HTML Output"
                    sandbox="allow-scripts allow-same-origin"
                  ></iframe>
                </div>
              </div>
            );
          })()}
      </main>
    </div>
  );
};

export default DoctorReports;
