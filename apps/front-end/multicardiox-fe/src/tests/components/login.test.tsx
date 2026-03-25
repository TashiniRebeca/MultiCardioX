import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import Login from "../../pages/Login";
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

const renderLogin = () =>
  render(
    <BrowserRouter>
      <ToastProvider>
        <Login />
        <ToastContainer />
      </ToastProvider>
    </BrowserRouter>,
  );

// Helper: switch to Sign Up tab
const switchToSignUp = () => fireEvent.click(screen.getByText("Sign Up"));

describe("Login — Tab Switching", () => {
  it("shows Login form by default with username/password placeholders", () => {
    renderLogin();
    expect(screen.getByPlaceholderText("Your username")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Your password")).toBeInTheDocument();
    // Use getAllByRole as there's a tab and a submit button both named "Log In"
    expect(
      screen.getAllByRole("button", { name: "Log In" }).length,
    ).toBeGreaterThan(0);
  });

  it("switches to Sign Up tab and shows signup fields", () => {
    renderLogin();
    switchToSignUp();
    // Signup-specific fields appear
    expect(screen.getByPlaceholderText("e.g. john_doe")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Min. 6 characters"),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Re-enter password"),
    ).toBeInTheDocument();
  });

  it("shows patient-only notice on Sign Up tab", () => {
    renderLogin();
    switchToSignUp();
    expect(screen.getByText(/for patients only/i)).toBeInTheDocument();
  });
});

describe("Login — Login Form", () => {
  beforeEach(() => vi.clearAllMocks());

  it("updates username and password inputs", () => {
    renderLogin();
    const usernameInput = screen.getByPlaceholderText(
      "Your username",
    ) as HTMLInputElement;
    const passwordInput = screen.getByPlaceholderText(
      "Your password",
    ) as HTMLInputElement;
    fireEvent.change(usernameInput, { target: { value: "doctor01" } });
    fireEvent.change(passwordInput, { target: { value: "securePass" } });
    expect(usernameInput.value).toBe("doctor01");
    expect(passwordInput.value).toBe("securePass");
  });

  it("calls /api/auth/login with correct payload on submit", async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({
      data: { role: "DOCTOR", message: "Login Successful" },
    });
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText("Your username"), {
      target: { value: "doctor01" },
    });
    fireEvent.change(screen.getByPlaceholderText("Your password"), {
      target: { value: "pass123" },
    });
    // Use getAllByRole as there is a tab and a submit button with the same label
    const submitBtn = screen
      .getAllByRole("button", { name: "Log In" })
      .find((b) => b.getAttribute("type") === "submit");
    fireEvent.click(submitBtn!);
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/auth/login"),
        { username: "doctor01", password: "pass123" },
      );
    });
  });

  it("navigates to /doctor-dashboard for DOCTOR role", async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({
      data: { role: "DOCTOR", message: "Login Successful" },
    });
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText("Your username"), {
      target: { value: "doctor01" },
    });
    fireEvent.change(screen.getByPlaceholderText("Your password"), {
      target: { value: "pass123" },
    });
    const submitBtn = screen
      .getAllByRole("button", { name: "Log In" })
      .find((b) => b.getAttribute("type") === "submit");
    fireEvent.click(submitBtn!);
    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith("/doctor-dashboard");
    });
  });

  it("navigates to /patient-dashboard for PATIENT role", async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({
      data: { role: "PATIENT", message: "Login Successful" },
    });
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText("Your username"), {
      target: { value: "tashi99" },
    });
    fireEvent.change(screen.getByPlaceholderText("Your password"), {
      target: { value: "pass" },
    });
    const submitBtn = screen
      .getAllByRole("button", { name: "Log In" })
      .find((b) => b.getAttribute("type") === "submit");
    fireEvent.click(submitBtn!);
    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith("/patient-dashboard");
    });
  });

  it("shows error message on invalid credentials", async () => {
    vi.mocked(axios.post).mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401, data: { message: "Invalid credentials" } },
    });
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText("Your username"), {
      target: { value: "wrong" },
    });
    fireEvent.change(screen.getByPlaceholderText("Your password"), {
      target: { value: "wrong" },
    });
    const submitBtn = screen
      .getAllByRole("button", { name: "Log In" })
      .find((b) => b.getAttribute("type") === "submit");
    fireEvent.click(submitBtn!);
    await waitFor(() => {
      expect(
        screen.getByText(/invalid username or password/i),
      ).toBeInTheDocument();
    });
  });
});

describe("Login — Sign Up Form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const fillSignup = (
    username = "newpatient",
    email = "np@test.com",
    pass = "Secret123!",
  ) => {
    renderLogin();
    switchToSignUp();
    fireEvent.change(screen.getByPlaceholderText("e.g. john_doe"), {
      target: { value: username },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: email },
    });
    fireEvent.change(screen.getByPlaceholderText("Min. 6 characters"), {
      target: { value: pass },
    });
    fireEvent.change(screen.getByPlaceholderText("Re-enter password"), {
      target: { value: pass },
    });
  };

  it("calls /api/auth/register with correct payload", async () => {
    vi.mocked(axios.post).mockResolvedValueOnce({
      data: { message: "Account created successfully. You can now log in." },
    });
    fillSignup();
    fireEvent.click(screen.getByRole("button", { name: "Create My Account" }));
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/auth/register"),
        expect.objectContaining({
          username: "newpatient",
          email: "np@test.com",
        }),
      );
    });
  });

  it("shows duplicate username error (409)", async () => {
    vi.mocked(axios.post).mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 409,
        data: { message: "Username already taken. Please choose another." },
      },
    });
    fillSignup("tashi");
    fireEvent.click(screen.getByRole("button", { name: "Create My Account" }));
    await waitFor(() => {
      expect(screen.getByText(/username already taken/i)).toBeInTheDocument();
    });
  });

  it("shows client-side error when passwords don't match", async () => {
    renderLogin();
    switchToSignUp();
    fireEvent.change(screen.getByPlaceholderText("e.g. john_doe"), {
      target: { value: "user1" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "u@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Min. 6 characters"), {
      target: { value: "Pass123!" },
    });
    fireEvent.change(screen.getByPlaceholderText("Re-enter password"), {
      target: { value: "Different!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create My Account" }));
    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    });

    expect(axios.post).not.toHaveBeenCalled();
  });
});
