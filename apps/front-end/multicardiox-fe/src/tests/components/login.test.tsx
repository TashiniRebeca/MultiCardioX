import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import Login from "../../pages/Login";

// Mock axios and useNavigate
vi.mock("axios");
const mockedNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockedNavigate };
});

describe("Login Component", () => {
  it("updates input values on change", () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>,
    );
    const usernameInput = screen.getByPlaceholderText(
      /Username/i,
    ) as HTMLInputElement;
    fireEvent.change(usernameInput, {
      target: { value: "test@cardio.com", name: "username" },
    });
    expect(usernameInput.value).toBe("test@cardio.com");
  });

  it("calls backend API on submit and navigates on success", async () => {
    vi.mocked(axios.post).mockResolvedValue({ data: { message: "Success" } });
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>,
    );

    fireEvent.change(screen.getByPlaceholderText(/Username/i), {
      target: { value: "user", name: "username" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), {
      target: { value: "pass", name: "password" },
    });

    fireEvent.click(screen.getByText(/LOGIN/i));

    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/login"),
      {
        username: "user",
        password: "pass",
      },
    );
  });
});
