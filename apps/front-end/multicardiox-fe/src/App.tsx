// import { useState } from "react";
// import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import DoctorDashboard from "./pages/DoctorController/Dashboard";
import PatientList from "./pages/DoctorController/PatientList";
import Analytics from "./pages/DoctorController/Analytics";
import DoctorPatientAnalysis from "./pages/DoctorController/DoctorPatientAnalysis";
import PatientDashboard from "./pages/PatientController/Dashboard";
import InputData from "./pages/PatientController/InputData";
import PatientVisualizations from "./pages/PatientController/Visulizations";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/patients" element={<PatientList />} />
        <Route path="/doctor/patient-analysis" element={<DoctorPatientAnalysis />} />
        <Route path="/analytics" element={<Analytics />} />

        <Route path="/patient-dashboard" element={<PatientDashboard />} />
        <Route path="/input-data" element={<InputData />} />
        <Route
          path="/patient-visualizations"
          element={<PatientVisualizations />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
