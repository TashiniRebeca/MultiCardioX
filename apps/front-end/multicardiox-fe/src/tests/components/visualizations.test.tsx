/// <reference types="jest" />

import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PatientVisualizations from "../../pages/PatientController/Visulizations";

describe("PatientVisualizations", () => {
  const mockReport = [
    { disease: "Hypertension", risk_level: "High", probability: 0.85 },
    { disease: "Diabetes", risk_level: "Low", probability: 0.12 },
  ];

  it("renders risk analysis from the multi-label model", () => {
    // Provide mock state to MemoryRouter
    render(
      <MemoryRouter
        initialEntries={[{ pathname: "/", state: { report: mockReport } }]}
      >
        <PatientVisualizations />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Hypertension/i)).toBeInTheDocument();
    expect(screen.getByText(/High/i)).toBeInTheDocument();
  });

  it("displays the XAI explanation text", () => {
    render(
      <MemoryRouter>
        <PatientVisualizations />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(/indicate factors lowering risk/i),
    ).toBeInTheDocument();
  });
});
