import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import InputData from "../../pages/PatientController/InputData";
import { ToastProvider } from "../../context/ToastContext";
import ToastContainer from "../../components/ToastContainer";

vi.mock("axios", () => {
  const mockAxios = {
    post: vi.fn(),
    isAxiosError: (payload: any) => !!payload?.isAxiosError,
  };
  return { default: mockAxios, ...mockAxios };
});
const mockedNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockedNavigate };
});

// Mock localStorage
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.setItem("username", "testpatient");
});

const renderInputData = () => {
  localStorage.setItem("username", "testpatient");
  return render(
    <BrowserRouter>
      <ToastProvider>
        <InputData />
        <ToastContainer />
      </ToastProvider>
    </BrowserRouter>,
  );
};

describe("InputData — Field Rendering", () => {
  it("renders all 7 clinical input fields", () => {
    renderInputData();

    expect(screen.getByPlaceholderText(/e\.g\. 45/i)).toBeInTheDocument(); // Age
    expect(screen.getByPlaceholderText(/e\.g\. 120/i)).toBeInTheDocument(); // Systolic BP
    expect(screen.getByPlaceholderText(/e\.g\. 80/i)).toBeInTheDocument(); // Diastolic BP
    expect(screen.getByPlaceholderText(/e\.g\. 190/i)).toBeInTheDocument(); // Cholesterol
    expect(screen.getByPlaceholderText(/e\.g\. 95/i)).toBeInTheDocument(); // Glucose
    expect(screen.getByPlaceholderText(/e\.g\. 72/i)).toBeInTheDocument(); // Heart Rate
    expect(screen.getByDisplayValue("Male")).toBeInTheDocument();
  });

  it("does NOT render ECG upload or Chest Pain Type fields (removed)", () => {
    renderInputData();
    expect(screen.queryByText(/ecg/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/chest pain/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/upload/i)).not.toBeInTheDocument();
  });

  it("does NOT render binary blood sugar (Yes/No) field", () => {
    renderInputData();
    expect(screen.queryByText(/blood sugar > 120/i)).not.toBeInTheDocument();
  });

  it("shows normal range hints for BP fields", () => {
    renderInputData();
    expect(screen.getByText(/normal: < 120 mmhg/i)).toBeInTheDocument();
    expect(screen.getByText(/normal: < 80 mmhg/i)).toBeInTheDocument();
  });

  it("shows 'Heart Rate (Resting)' label (not Maximum Heart Rate)", () => {
    renderInputData();
    expect(screen.getByText(/heart rate \(resting\)/i)).toBeInTheDocument();
    expect(screen.queryByText(/maximum heart rate/i)).not.toBeInTheDocument();
  });
});

describe("InputData — Form Interaction", () => {
  it("updates age input value", () => {
    renderInputData();
    const ageInput = screen.getByPlaceholderText(
      /e\.g\. 45/i,
    ) as HTMLInputElement;
    fireEvent.change(ageInput, { target: { value: "52" } });
    expect(ageInput.value).toBe("52");
  });

  it("updates gender selector to Female", () => {
    renderInputData();
    const genderSelect = screen.getByDisplayValue("Male") as HTMLSelectElement;
    fireEvent.change(genderSelect, { target: { value: "Female" } });
    expect(genderSelect.value).toBe("Female");
  });

  it("shows validation error when required fields are empty", async () => {
    renderInputData();
    const form = screen.getByLabelText(/patient health data form/i);
    fireEvent.submit(form);
    await waitFor(
      () => {
        expect(
          screen.getByText(/missing required metrics/i),
        ).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });
});

describe("InputData — Payload & API", () => {
  it("sends correct payload structure with systolicBp, diastolicBp, glucose", async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({
      data: {
        report: [
          {
            disease: "Hypertension",
            risk_level: "High Risk",
            probability: 0.8,
          },
        ],
        xaiData: [],
        advice: ["Monitor BP"],
      },
    });

    renderInputData();

    // Fill all fields
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 45/i), {
      target: { value: "45" },
    }); // age
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 120/i), {
      target: { value: "125" },
    }); // systolic
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 80/i), {
      target: { value: "82" },
    }); // diastolic
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 190/i), {
      target: { value: "200" },
    }); // chol
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 95/i), {
      target: { value: "105" },
    }); // glucose
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 72/i), {
      target: { value: "75" },
    }); // thalach

    fireEvent.click(screen.getByRole("button", { name: /run ai analysis/i }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/ai/predict"),
        expect.objectContaining({
          age: 45,
          gender: "Male",
          systolicBp: 125,
          diastolicBp: 82,
          chol: 200,
          glucose: 105,
          thalach: 75,
          patientUsername: "testpatient",
        }),
      );
    });
  });

  it("navigates to /patient-visualizations on successful analysis", async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({
      data: {
        report: [
          {
            disease: "Hypertension",
            risk_level: "High Risk",
            probability: 0.8,
          },
        ],
        xaiData: [{ feature: "Systolic_BP", impact: 0.25 }],
        advice: ["Monitor BP"],
      },
    });

    renderInputData();
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 45/i), {
      target: { value: "45" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 120/i), {
      target: { value: "120" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 80/i), {
      target: { value: "80" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 190/i), {
      target: { value: "190" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 95/i), {
      target: { value: "95" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 72/i), {
      target: { value: "72" },
    });

    fireEvent.click(screen.getByRole("button", { name: /run ai analysis/i }));

    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith(
        "/patient-visualizations",
        expect.objectContaining({
          state: expect.objectContaining({ report: expect.any(Array) }),
        }),
      );
    });
  });
});
