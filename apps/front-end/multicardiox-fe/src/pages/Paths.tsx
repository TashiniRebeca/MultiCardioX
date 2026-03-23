import { useState } from "react";
import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import {
    UserCircle2,
    Stethoscope,
    ArrowRight,
    Heart,
    BarChart2,
    Eye,
    ShieldCheck,
    BrainCircuit,
    Users,
} from "lucide-react";

const PATIENT_FEATURES = [
    { icon: Heart, text: "Submit clinical vitals for AI analysis" },
    { icon: Eye, text: "View your personalised risk visualizations" },
    { icon: BrainCircuit, text: "Understand SHAP AI explanations" },
    { icon: ShieldCheck, text: "Access your full submission history securely" },
];

const DOCTOR_FEATURES = [
    { icon: Users, text: "Monitor all patients from one dashboard" },
    { icon: Eye, text: "Open any patient's detailed AI analysis" },
    { icon: BarChart2, text: "View population-level health analytics" },
    { icon: BrainCircuit, text: "AI-generated insights and comorbidity trends" },
];

const Paths = () => {
    const navigate = useNavigate();
    const [hovered, setHovered] = useState<"patient" | "doctor" | null>(null);

    return (
        <div className="min-h-screen flex flex-col font-sans bg-white">
            <Navbar />

            {/* Hero */}
            <section className="bg-[#005f87] text-white pt-32 pb-16 px-6 text-center">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                    Choose Your Path
                </h1>
                <p className="text-blue-200 text-lg max-w-xl mx-auto">
                    MultiCardioX serves two types of users. Select the role that fits you
                    to learn what the platform offers and get started.
                </p>
            </section>

            {/* Path Cards */}
            <section className="flex-1 py-20 px-6 bg-[#FFFDD0]">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">

                    {/* ── Patient Card ── */}
                    <div
                        onMouseEnter={() => setHovered("patient")}
                        onMouseLeave={() => setHovered(null)}
                        className={`rounded-3xl border-2 bg-white p-10 flex flex-col transition-all duration-300 cursor-pointer shadow-md
              ${hovered === "patient" ? "border-[#005f87] shadow-2xl scale-105" : "border-gray-200 hover:border-[#005f87]"}`}
                    >
                        {/* Icon */}
                        <div
                            className={`w-20 h-20 flex items-center justify-center rounded-full mx-auto mb-6 transition-all duration-300
                ${hovered === "patient" ? "bg-[#005f87] text-white scale-110" : "bg-[#005f87]/10 text-[#005f87]"}`}
                        >
                            <UserCircle2 size={40} />
                        </div>

                        <h2 className="text-2xl font-bold text-[#005f87] text-center mb-3">
                            I'm a Patient
                        </h2>
                        <p className="text-gray-500 text-center text-sm mb-6 leading-relaxed">
                            Take charge of your cardiovascular health. Submit your clinical
                            data and receive instant, personalised AI-powered risk assessments
                            for 6 heart conditions — explained clearly, so you understand your
                            own health.
                        </p>

                        <div className="space-y-3 mb-8 flex-1">
                            {PATIENT_FEATURES.map((f) => {
                                const Icon = f.icon;
                                return (
                                    <div key={f.text} className="flex items-center gap-3 text-gray-600 text-sm">
                                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <Icon size={16} className="text-[#005f87]" />
                                        </div>
                                        {f.text}
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            onClick={() => navigate("/login")}
                            className="w-full bg-[#005f87] text-white py-3 rounded-xl font-bold hover:bg-[#004a6b] transition flex items-center justify-center gap-2"
                        >
                            Continue as Patient <ArrowRight size={18} />
                        </button>
                    </div>

                    {/* ── Doctor Card ── */}
                    <div
                        onMouseEnter={() => setHovered("doctor")}
                        onMouseLeave={() => setHovered(null)}
                        className={`rounded-3xl border-2 bg-white p-10 flex flex-col transition-all duration-300 cursor-pointer shadow-md
              ${hovered === "doctor" ? "border-[#00cba9] shadow-2xl scale-105" : "border-gray-200 hover:border-[#00cba9]"}`}
                    >
                        {/* Icon */}
                        <div
                            className={`w-20 h-20 flex items-center justify-center rounded-full mx-auto mb-6 transition-all duration-300
                ${hovered === "doctor" ? "bg-[#00cba9] text-[#005f87] scale-110" : "bg-[#00cba9]/10 text-[#00cba9]"}`}
                        >
                            <Stethoscope size={40} />
                        </div>

                        <h2 className="text-2xl font-bold text-[#005f87] text-center mb-3">
                            I'm a Doctor
                        </h2>
                        <p className="text-gray-500 text-center text-sm mb-6 leading-relaxed">
                            Monitor your patients' cardiovascular health at scale. Access a
                            central registry of all patient submissions, view detailed per-patient
                            AI analyses, and track population-level trends from the analytics
                            dashboard.
                        </p>

                        <div className="space-y-3 mb-8 flex-1">
                            {DOCTOR_FEATURES.map((f) => {
                                const Icon = f.icon;
                                return (
                                    <div key={f.text} className="flex items-center gap-3 text-gray-600 text-sm">
                                        <div className="w-8 h-8 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <Icon size={16} className="text-[#00cba9]" />
                                        </div>
                                        {f.text}
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            onClick={() => navigate("/login")}
                            className="w-full bg-[#00cba9] text-[#005f87] py-3 rounded-xl font-bold hover:bg-[#009e83] hover:text-white transition flex items-center justify-center gap-2"
                        >
                            Continue as Doctor <ArrowRight size={18} />
                        </button>
                    </div>
                </div>

                {/* Bottom note */}
                <p className="text-center text-gray-400 text-sm mt-10">
                    Both paths require a registered account. Use the Login page to sign in
                    — the system will direct you to the correct dashboard based on your
                    role.
                </p>
            </section>

            {/* Not sure? Banner */}
            <section className="py-10 px-6 bg-[#005f87] text-white text-center">
                <p className="text-blue-200 mb-3">Not sure how the platform works?</p>
                <button
                    onClick={() => navigate("/process")}
                    className="text-[#00cba9] font-bold underline underline-offset-4 hover:text-white transition"
                >
                    Read the full Process Flow guide →
                </button>
            </section>

            <Footer />

        </div>
    );
};

export default Paths;
