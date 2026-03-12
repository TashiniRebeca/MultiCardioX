import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import ScrollToTop from "../components/ScrollToTop";
import { useNavigate } from "react-router-dom";
import {
    UserCircle2,
    Stethoscope,
    ClipboardList,
    BarChart2,
    LogIn,
    FileInput,
    Eye,
    Users,
    CheckCircle,
    ArrowRight,
} from "lucide-react";

const PATIENT_STEPS = [
    {
        icon: LogIn,
        title: "1. Register & Log In",
        desc: "Create your patient account with your username and password. Your data stays private and is only visible to you and your assigned doctor.",
    },
    {
        icon: FileInput,
        title: "2. Enter Your Health Data",
        desc: "Navigate to 'Input Health Data' and fill in your clinical vitals: age, gender, blood pressure, cholesterol, heart rate, blood sugar, chest pain type, and exercise angina.",
    },
    {
        icon: BarChart2,
        title: "3. Get Your AI Analysis",
        desc: "Our hybrid AI model processes your inputs and simultaneously screens for 6 cardiovascular comorbidities within seconds.",
    },
    {
        icon: Eye,
        title: "4. View Your Visualizations",
        desc: "See your personalised risk results, probability scores for each condition, SHAP explainability charts showing which vitals drove the prediction, and actionable health advice.",
    },
    {
        icon: ClipboardList,
        title: "5. Review Your History",
        desc: "All your past submissions are securely stored in your personal record. Switch between them from the 'Past Results' dropdown anytime.",
    },
];

const DOCTOR_STEPS = [
    {
        icon: LogIn,
        title: "1. Doctor Login",
        desc: "Log in with your doctor credentials. The system automatically redirects you to your Doctor Dashboard based on your assigned role.",
    },
    {
        icon: Users,
        title: "2. View the Patient Registry",
        desc: "Go to 'Patient List' to see all patients who have submitted health data. Each row shows username, primary detected condition, risk level badge, and submission date.",
    },
    {
        icon: Eye,
        title: "3. Open Any Patient's Analysis",
        desc: "Click the 👁 icon on any patient row to open their full AI-generated risk analysis — complete with SHAP feature importance charts and disease probabilities.",
    },
    {
        icon: BarChart2,
        title: "4. Monitor Health Analytics",
        desc: "The 'Analytics' page gives you a bird's-eye view of your entire patient population: risk distribution percentages and the most frequently detected comorbidities.",
    },
    {
        icon: CheckCircle,
        title: "5. Use the AI Insight",
        desc: "The AI Insight box on the Analytics page summarises population-level trends automatically, helping you prioritise follow-up screenings and interventions.",
    },
];

const ProcessFlow = () => {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen flex flex-col font-sans bg-white">
            <Navbar />

            {/* Hero */}
            <section className="bg-[#005f87] text-white py-20 px-6 text-center relative overflow-hidden pt-32">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_50%,#00cba9,transparent_50%),radial-gradient(circle_at_80%_50%,#1a6fa0,transparent_50%)]" />
                <div className="relative z-10 max-w-3xl mx-auto">
                    <div className="flex justify-center mb-6">
                        <div className="bg-[#00cba9]/20 p-5 rounded-full">
                            <ClipboardList className="text-[#00cba9]" size={48} />
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        How to Use MultiCardioX
                    </h1>
                    <p className="text-blue-200 text-lg leading-relaxed">
                        Whether you're a patient tracking your heart health or a doctor
                        monitoring your patients — here's everything you need to know to get
                        started.
                    </p>
                </div>
            </section>

            {/* Patient Flow */}
            <section className="py-16 px-6 bg-[#FFFDD0]">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="bg-[#005f87] p-3 rounded-xl text-white">
                            <UserCircle2 size={28} />
                        </div>
                        <div>
                            <p className="text-[#00cba9] font-bold text-xs uppercase tracking-wider">
                                Guide for
                            </p>
                            <h2 className="text-3xl font-bold text-[#005f87]">Patients</h2>
                        </div>
                    </div>

                    <div className="relative">
                        {/* Vertical line */}
                        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-[#005f87]/20 hidden md:block" />

                        <div className="space-y-6">
                            {PATIENT_STEPS.map((step, i) => {
                                const Icon = step.icon;
                                return (
                                    <div
                                        key={step.title}
                                        className="relative flex gap-6 bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow"
                                    >
                                        {/* Step number circle on the line */}
                                        <div className="flex-shrink-0 w-12 h-12 bg-[#005f87] rounded-full flex items-center justify-center text-white font-bold text-lg z-10">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Icon size={18} className="text-[#00cba9]" />
                                                <h3 className="font-bold text-[#005f87] text-lg">
                                                    {step.title}
                                                </h3>
                                            </div>
                                            <p className="text-gray-600 leading-relaxed">{step.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => navigate("/login")}
                            className="bg-[#005f87] text-white px-8 py-3 rounded-full font-bold hover:bg-[#004a6b] transition flex items-center gap-2 mx-auto"
                        >
                            Start as a Patient <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Doctor Flow */}
            <section className="py-16 px-6 bg-white">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="bg-[#00cba9] p-3 rounded-xl text-[#005f87]">
                            <Stethoscope size={28} />
                        </div>
                        <div>
                            <p className="text-[#005f87] font-bold text-xs uppercase tracking-wider">
                                Guide for
                            </p>
                            <h2 className="text-3xl font-bold text-[#005f87]">Doctors</h2>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-[#00cba9]/30 hidden md:block" />

                        <div className="space-y-6">
                            {DOCTOR_STEPS.map((step, i) => {
                                const Icon = step.icon;
                                return (
                                    <div
                                        key={step.title}
                                        className="relative flex gap-6 bg-[#f0faf8] rounded-2xl p-6 shadow-md border border-teal-100 hover:shadow-lg transition-shadow"
                                    >
                                        <div className="flex-shrink-0 w-12 h-12 bg-[#00cba9] rounded-full flex items-center justify-center text-[#005f87] font-bold text-lg z-10">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Icon size={18} className="text-[#005f87]" />
                                                <h3 className="font-bold text-[#005f87] text-lg">
                                                    {step.title}
                                                </h3>
                                            </div>
                                            <p className="text-gray-600 leading-relaxed">{step.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => navigate("/login")}
                            className="bg-[#00cba9] text-[#005f87] px-8 py-3 rounded-full font-bold hover:bg-[#005f87] hover:text-white transition flex items-center gap-2 mx-auto"
                        >
                            Start as a Doctor <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Key Features Summary */}
            <section className="py-12 px-6 bg-[#005f87] text-white">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-2xl font-bold mb-8">What Makes This Platform Different</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { emoji: "🤖", title: "Multi-Label AI", desc: "Detects 6 conditions simultaneously from a single assessment" },
                            { emoji: "🔍", title: "Explainable AI (SHAP)", desc: "See exactly which clinical factors influenced each prediction" },
                            { emoji: "🔒", title: "Patient Data Isolation", desc: "Every patient's data is private — only visible to themselves and their doctor" },
                        ].map((f) => (
                            <div key={f.title} className="bg-white/10 rounded-2xl p-6 border border-white/10">
                                <div className="text-4xl mb-3">{f.emoji}</div>
                                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                                <p className="text-blue-200 text-sm leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
            <ScrollToTop />
        </div>
    );
};

export default ProcessFlow;
