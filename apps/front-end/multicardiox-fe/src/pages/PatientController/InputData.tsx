import React, { useState } from "react";
import PatientSidebar from "../../components/PatientSidebar";
import { UploadCloud, Activity, Save, CheckCircle2 } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/config";

const InputData = () => {
  const [formData, setFormData] = useState({
    age: "",
    gender: "Male",
    cp: "Typical Angina", // Chest Pain Type
    trestbps: "", // Resting Blood Pressure
    chol: "", // Cholesterol
    fbs: "False", // Fasting Blood Sugar > 120
    thalach: "", // Max Heart Rate
    exang: "No", // Exercise Induced Angina
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const navigate = useNavigate();

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   console.log("Sending Data to AI:", formData);

  //   const payload = {
  //     age: parseInt(formData.age),
  //     gender: formData.gender,
  //     cp_value: formData.cp === "Typical Angina" ? 0 : 1,
  //   };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Sending Data to AI:", formData);
    alert("Data submitted for AI Analysis! (We will connect this next)");

    const payload = {
      age: parseInt(formData.age),
      gender: formData.gender, // Python handles the text conversion
      cp_value: formData.cp === "Typical Angina" ? 0 : 1, // Example mapping
      trestbps: parseInt(formData.trestbps),
      chol: parseInt(formData.chol),
      fbs: formData.fbs,
      thalach: parseInt(formData.thalach),
      exang: formData.exang,
    };

    // try {
    //   // 1. Send to Java Backend
    //   exang: formData.exang === "Yes" ? 1 : 0,
    // };

    try {
      // 2. Send to Java Backend
      const response = await axios.post(
        `${API_BASE_URL}/api/ai/predict`,
        payload,
      );

      console.log("✅ Full AI Response:", response.data);

      // 2. Handle the New Multi-Disease Report
      if (response.data.detailed_report) {
        console.log("Saving to storage...");
        localStorage.setItem(
          "latestPatientReport",
          JSON.stringify(response.data.detailed_report),
        );
        localStorage.setItem("latestPatientInputs", JSON.stringify(payload));
        if (response.data.shap_data) {
          localStorage.setItem(
            "latestPatientShap",
            JSON.stringify(response.data.shap_data),
          );
        }
        navigate("/patient-visualizations", {
          state: {
            report: response.data.detailed_report,
            xaiData: response.data.xaiData,
            inputs: formData, // Pass inputs too (for showing "Your Data")
          },
        });
      } else if (response.data.prediction) {
        // Fallback for the old format (just in case)
        alert(
          `Prediction: ${response.data.prediction}\nConfidence: ${response.data.confidence}`,
        );
      } else {
        alert(
          "⚠️ Received response, but format was unexpected. Check console.",
        );
      }
      alert(
        `✅ Analysis Complete!\n\nPrediction: ${response.data.prediction}\nConfidence: ${response.data.confidence}`,
      );
    } catch (error) {
      console.error("Error connecting to AI:", error);
      alert("❌ Connection Failed. Check console for details.");
      console.log("AI Result:", error);
    }
    // 3. Show the Real Prediction from Python!
    // } catch (error) {
    //   console.error("Error connecting to AI:", error);
    //   alert("❌ Connection Failed. Is the Backend running?");
  };
  // };

  return (
    <div className="flex min-h-screen bg-[#005f87] font-sans text-white">
      <PatientSidebar />

      <main className="flex-1 ml-64 p-8 md:p-12">
        <h1 className="text-3xl font-bold mb-2">Input Health Data</h1>
        <p className="text-blue-200 mb-8">
          Enter your latest vitals for AI analysis.
        </p>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* --- LEFT COLUMN: Manual Entry Form --- */}
          <div className="bg-[#FFFDD0] text-[#005f87] p-8 rounded-2xl shadow-lg">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Activity className="text-[#00cba9]" /> Manual Vitals Entry
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Age */}
              <div>
                <label className="block text-sm font-bold mb-1">Age</label>
                <input
                  type="number"
                  name="age"
                  onChange={handleChange}
                  className="w-full p-2 rounded bg-white border border-gray-300 focus:outline-none focus:border-[#005f87]"
                  placeholder="e.g. 45"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-bold mb-1">Gender</label>
                <select
                  name="gender"
                  onChange={handleChange}
                  className="w-full p-2 rounded bg-white border border-gray-300 focus:outline-none focus:border-[#005f87]"
                >
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>

              {/* Blood Pressure */}
              <div>
                <label className="block text-sm font-bold mb-1">
                  Resting BP (mm Hg)
                </label>
                <input
                  type="number"
                  name="trestbps"
                  onChange={handleChange}
                  className="w-full p-2 rounded bg-white border border-gray-300 focus:outline-none focus:border-[#005f87]"
                  placeholder="e.g. 120"
                />
              </div>

              {/* Cholesterol */}
              <div>
                <label className="block text-sm font-bold mb-1">
                  Cholesterol (mg/dl)
                </label>
                <input
                  type="number"
                  name="chol"
                  onChange={handleChange}
                  className="w-full p-2 rounded bg-white border border-gray-300 focus:outline-none focus:border-[#005f87]"
                  placeholder="e.g. 200"
                />
              </div>

              {/* Max Heart Rate */}
              <div>
                <label className="block text-sm font-bold mb-1">
                  Max Heart Rate
                </label>
                <input
                  type="number"
                  name="thalach"
                  onChange={handleChange}
                  className="w-full p-2 rounded bg-white border border-gray-300 focus:outline-none focus:border-[#005f87]"
                  placeholder="e.g. 150"
                />
              </div>

              {/* Fasting Blood Sugar */}
              <div>
                <label className="block text-sm font-bold mb-1">
                  Blood Sugar &gt; 120?
                </label>
                <select
                  name="fbs"
                  onChange={handleChange}
                  className="w-full p-2 rounded bg-white border border-gray-300 focus:outline-none focus:border-[#005f87]"
                >
                  <option value="False">No</option>
                  <option value="True">Yes</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-8 w-full bg-[#005f87] text-white font-bold py-3 rounded-xl hover:bg-[#004a6b] transition flex items-center justify-center gap-2 shadow-lg"
            >
              <Save size={20} /> Submit for Analysis
            </button>
          </div>

          {/* --- RIGHT COLUMN: File Upload --- */}
          <div className="flex flex-col gap-6">
            {/* Upload Box */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl flex-1 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/30 hover:bg-white/5 transition cursor-pointer">
              <div className="bg-[#00cba9] p-4 rounded-full text-[#005f87] mb-4">
                <UploadCloud size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Upload ECG File</h3>
              <p className="text-blue-200 text-sm mb-6">
                Supported formats: .CSV, .PDF, .JPG
              </p>
              <button className="bg-white text-[#005f87] px-6 py-2 rounded-full font-bold hover:bg-gray-100 transition">
                Choose File
              </button>
            </div>

            {/* Info Card */}
            <div className="bg-[#00cba9] text-[#005f87] p-6 rounded-2xl shadow-lg">
              <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                <CheckCircle2 size={20} /> How it works
              </h3>
              <p className="text-sm opacity-90 leading-relaxed">
                Our Hybrid AI model processes both your numerical vitals and ECG
                signal data to detect hidden comorbidities with 98% accuracy.
              </p>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default InputData;
