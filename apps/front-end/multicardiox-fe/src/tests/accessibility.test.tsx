import { render } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/PatientController/Dashboard";
import { ToastProvider } from "../context/ToastContext";
import ToastContainer from "../components/ToastContainer";

/**
 * Accessibility Testing — MultiCardioX Frontend
 * =============================================
 * 
 * Tool: vitest-axe (axe-core)
 * Standards: WCAG 2.1 AA
 * 
 * This suite scans the rendered DOM for accessibility violations such as:
 * - Insufficient color contrast
 * - Missing ARIA labels
 * - Non-semantic HTML
 * - Missing form labels
 */

// Mock lucide-react icons specifically to avoid hoisting and missing export errors
vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    const mocked: any = {};
    // Mock every icon as a simple div to prevent rendering overhead and avoid missing exports
    Object.keys(actual).forEach((key) => {
        mocked[key] = (props: any) => <div data-testid="icon" {...props} />;
    });
    return mocked;
});

describe("Accessibility (a11y) Tests", () => {

    beforeEach(() => {
        localStorage.clear();
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: true,
            json: async () => []
        }));
    });

    it("Login page should have no accessibility violations", async () => {
        const { container } = render(
            <MemoryRouter>
                <ToastProvider>
                    <Login />
                    <ToastContainer />
                </ToastProvider>
            </MemoryRouter>
        );

        const results = await axe(container);
        expect(results).toHaveNoViolations();
    });

    it("Patient Dashboard should have no accessibility violations", async () => {
        localStorage.setItem("username", "testuser");

        const { container } = render(
            <MemoryRouter>
                <ToastProvider>
                    <Dashboard />
                    <ToastContainer />
                </ToastProvider>
            </MemoryRouter>
        );

        const results = await axe(container);
        expect(results).toHaveNoViolations();
    });
});
