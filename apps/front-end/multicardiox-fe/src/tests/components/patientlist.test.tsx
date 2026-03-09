import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import PatientList from "../../pages/DoctorController/PatientList";

const mockedNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return { ...actual, useNavigate: () => mockedNavigate };
});

// Sample records: tashi has 2 submissions, joe01 and alex each have 1
const mockRecords = [
    {
        id: 10,
        patientId: "P-9991",
        patientName: "tashi",
        riskLevel: "low",
        timestamp: "2026-03-09T08:00:00Z",
        report: JSON.stringify([{ disease: "Hypertension", risk_level: "Low Risk" }]),
    },
    {
        id: 9,
        patientId: "P-6637",
        patientName: "tashi",
        riskLevel: "high",
        timestamp: "2026-03-09T06:00:00Z",
        report: JSON.stringify([{ disease: "Hypertension", risk_level: "High Risk" }]),
    },
    {
        id: 8,
        patientId: "P-958",
        patientName: "joe01",
        riskLevel: "low",
        timestamp: "2026-03-08T10:00:00Z",
        report: JSON.stringify([{ disease: "Heart Failure", risk_level: "Low Risk" }]),
    },
    {
        id: 7,
        patientId: "P-112",
        patientName: "alex",
        riskLevel: "medium",
        timestamp: "2026-03-08T09:00:00Z",
        report: JSON.stringify([{ disease: "Atrial Fibrillation", risk_level: "Medium Risk" }]),
    },
];

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockRecords,
    }));
});

const renderPatientList = () =>
    render(
        <BrowserRouter>
            <PatientList />
        </BrowserRouter>
    );

describe("PatientList — Rendering", () => {
    it("renders the Patient Registry heading", async () => {
        renderPatientList();
        expect(await screen.findByText(/patient registry/i)).toBeInTheDocument();
    });

    it("shows table headers", async () => {
        renderPatientList();
        await screen.findByText(/patient registry/i);
        expect(screen.getByText(/username/i)).toBeInTheDocument();
        expect(screen.getByText(/risk level/i)).toBeInTheDocument();
        expect(screen.getByText(/primary condition/i)).toBeInTheDocument();
    });
});

describe("PatientList — Deduplication (one row per patient)", () => {
    it("shows 3 unique patients even though 4 records exist", async () => {
        renderPatientList();
        // Wait for data to load
        await screen.findByText("joe01");

        // tashi should appear only ONCE (latest submission, id=10, Low Risk)
        const tashiRows = screen.getAllByText("tashi");
        expect(tashiRows).toHaveLength(1);

        // Overall: 3 unique patients
        expect(screen.getByText("joe01")).toBeInTheDocument();
        expect(screen.getByText("alex")).toBeInTheDocument();
    });

    it("shows the LATEST record for tashi (LOW risk, not the old HIGH)", async () => {
        renderPatientList();
        await screen.findByText("tashi");
        // tashi deduped to LOW; joe01 is also LOW → multiple LOW badges OK
        const lowBadges = screen.getAllByText("LOW");
        expect(lowBadges.length).toBeGreaterThanOrEqual(1);
        // tashi's old HIGH record was deduplicated — no HIGH badge should exist
        const highBadges = screen.queryAllByText("HIGH");
        expect(highBadges).toHaveLength(0);
    });
});

describe("PatientList — Search", () => {
    it("filters rows by patient username", async () => {
        renderPatientList();
        await screen.findByText("joe01");

        const searchInput = screen.getByPlaceholderText(/search/i);
        fireEvent.change(searchInput, { target: { value: "joe" } });

        await waitFor(() => {
            expect(screen.getByText("joe01")).toBeInTheDocument();
            expect(screen.queryByText("alex")).not.toBeInTheDocument();
            expect(screen.queryByText("tashi")).not.toBeInTheDocument();
        });
    });

    it("shows 'No patients found' when search matches nothing", async () => {
        renderPatientList();
        await screen.findByText("joe01");

        fireEvent.change(screen.getByPlaceholderText(/search/i), {
            target: { value: "zzznomatch" },
        });

        await waitFor(() => {
            expect(screen.getByText(/no patients found/i)).toBeInTheDocument();
        });
    });
});

describe("PatientList — Error State", () => {
    it("shows error message when API call fails", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
        renderPatientList();
        await waitFor(() => {
            expect(screen.getByText(/could not load patient records/i)).toBeInTheDocument();
        });
    });
});
