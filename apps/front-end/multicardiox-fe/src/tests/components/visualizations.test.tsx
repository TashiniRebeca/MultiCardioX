import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import PatientVisualizations from "../../pages/PatientController/Visulizations";
import { ToastProvider } from "../../context/ToastContext";
import ToastContainer from "../../components/ToastContainer";

const mockedNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockedNavigate };
});

// Mock fetch for history loading
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.setItem("username", "testpatient");
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    }),
  );
});

// Sample SHAP data for tests
const mockShapData = [
  { feature: "Systolic_BP", impact: 0.321 },
  { feature: "Age", impact: 0.215 },
  { feature: "Glucose", impact: -0.18 },
  { feature: "Cardiac_Workload", impact: 0.14 },
];

const mockReport = [
  { disease: "Hypertension", risk_level: "High Risk", probability: 0.85 },
  { disease: "Heart Failure", risk_level: "Low Risk", probability: 0.12 },
];

const renderWithResults = () =>
  render(
    <ToastProvider>
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/patient-visualizations",
            state: {
              report: mockReport,
              xaiData: mockShapData,
              advice: ["Monitor your blood pressure daily."],
              inputs: { age: 50, gender: "Male" },
            },
          },
        ]}
      >
        <PatientVisualizations />
        <ToastContainer />
      </MemoryRouter>
    </ToastProvider>,
  );

describe("PatientVisualizations — Risk Cards", () => {
  it("renders risk cards for each disease in the report", async () => {
    renderWithResults();
    expect(await screen.findByText(/hypertension/i)).toBeInTheDocument();
    expect(screen.getByText(/heart failure/i)).toBeInTheDocument();
  });

  it("shows correct probability percentage for high-risk disease", async () => {
    renderWithResults();
    // 0.85 * 100 = 85.0%
    expect(await screen.findByText(/85\.0%/)).toBeInTheDocument();
  });

  it("shows risk level labels from the ML report", async () => {
    renderWithResults();
    expect(await screen.findByText(/high risk/i)).toBeInTheDocument();
    expect(screen.getByText(/low risk/i)).toBeInTheDocument();
  });
});

describe("PatientVisualizations — SHAP Section", () => {
  it("shows the SHAP analysis heading", async () => {
    renderWithResults();
    expect(
      await screen.findByText(/risk factor analysis/i),
    ).toBeInTheDocument();
  });

  it("shows Feature Impact Analysis subheading", async () => {
    renderWithResults();
    expect(
      await screen.findByText(/key predictors performance/i),
    ).toBeInTheDocument();
  });

  it("renders feature names from shapData (underscores replaced with spaces)", async () => {
    renderWithResults();
    expect(await screen.findByText(/systolic bp/i)).toBeInTheDocument();
  });

  it("shows 'Increases Risk' and 'Reduces Risk' legend items", async () => {
    renderWithResults();
    expect(await screen.findByText(/increases risk/i)).toBeInTheDocument();
    expect(screen.getByText(/reduces risk/i)).toBeInTheDocument();
  });
});

describe("PatientVisualizations — Print Button", () => {
  it("shows Print / Save as PDF button", async () => {
    renderWithResults();
    expect(
      await screen.findByText(/print \/ save as pdf/i),
    ).toBeInTheDocument();
  });
});
