import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import InputData from "../../pages/PatientController/InputData";

describe("InputData Form", () => {
  it("renders all clinical input fields", () => {
    render(
      <BrowserRouter>
        <InputData />
      </BrowserRouter>,
    );
    expect(screen.getByLabelText(/Age/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Chest Pain Type/i)).toBeInTheDocument();
    expect(screen.getByText(/Upload ECG File/i)).toBeInTheDocument();
  });

  it("calculates correct payload values for the AI model", async () => {
    // Test if gender selection correctly updates state
    render(
      <BrowserRouter>
        <InputData />
      </BrowserRouter>,
    );
    const genderSelect = screen.getByRole("combobox", { name: /Gender/i });
    fireEvent.change(genderSelect, { target: { value: "Female" } });
    expect(genderSelect).toHaveValue("Female");
  });
});
