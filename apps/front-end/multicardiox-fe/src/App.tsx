// import { useState } from "react";
// import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import AboutCVD from "./pages/AboutCVD";
import ProcessFlow from "./pages/ProcessFlow";
import Paths from "./pages/Paths";
import Contact from "./pages/Contact";
import DoctorDashboard from "./pages/DoctorController/Dashboard";
import PatientList from "./pages/DoctorController/PatientList";
import Analytics from "./pages/DoctorController/Analytics";
import DoctorPatientAnalysis from "./pages/DoctorController/DoctorPatientAnalysis";
import Reports from "./pages/DoctorController/Reports";
import PatientDashboard from "./pages/PatientController/Dashboard";
import InputData from "./pages/PatientController/InputData";
import PatientVisualizations from "./pages/PatientController/Visulizations";
import ScrollToTopNav from "./components/ScrollToTop_Nav";

function App() {
  return (
    <BrowserRouter>
      <ScrollToTopNav />
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Navigate to="/login" replace />} />
        <Route path="/about" element={<AboutCVD />} />
        <Route path="/process" element={<ProcessFlow />} />
        <Route path="/paths" element={<Paths />} />
        <Route path="/contact" element={<Contact />} />

        {/* Doctor pages */}
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/patients" element={<PatientList />} />
        <Route path="/doctor/patient-analysis" element={<DoctorPatientAnalysis />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/reports" element={<Reports />} />

        {/* Patient pages */}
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

