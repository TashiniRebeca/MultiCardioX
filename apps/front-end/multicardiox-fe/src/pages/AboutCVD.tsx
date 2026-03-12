import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import ScrollToTop from "../components/ScrollToTop";
import { useNavigate } from "react-router-dom";
import {
    Heart,
    AlertTriangle,
    Activity,
    Brain,
    Droplets,
    Zap,
    Globe,
    TrendingUp,
    Users,
} from "lucide-react";

const COMORBIDITIES = [
    {
        icon: Heart,
        name: "Hypertension",
        color: "bg-red-500",
        light: "bg-red-50 border-red-200",
        text: "text-red-600",
        desc:
            "High blood pressure silently damages arteries over years. It is the leading risk factor for stroke and heart attack, affecting 1 in 3 adults worldwide.",
    },
    {
        icon: Activity,
        name: "Coronary Artery Disease (CAD)",
        color: "bg-orange-500",
        light: "bg-orange-50 border-orange-200",
        text: "text-orange-600",
        desc:
            "Plaque buildup in the coronary arteries reduces blood flow to the heart muscle, causing chest pain (angina) and potentially fatal heart attacks.",
    },
    {
        icon: Droplets,
        name: "Diabetes Mellitus",
        color: "bg-purple-500",
        light: "bg-purple-50 border-purple-200",
        text: "text-purple-600",
        desc:
            "Chronic high blood glucose damages blood vessels and nerves throughout the body. Diabetics are 2–4× more likely to develop cardiovascular disease.",
    },
    {
        icon: Zap,
        name: "Heart Failure",
        color: "bg-blue-500",
        light: "bg-blue-50 border-blue-200",
        text: "text-blue-600",
        desc:
            "The heart cannot pump enough blood to meet the body's needs. Over 64 million people worldwide live with heart failure, often alongside other CVD conditions.",
    },
    {
        icon: Brain,
        name: "Chronic Kidney Disease (CKD)",
        color: "bg-teal-500",
        light: "bg-teal-50 border-teal-200",
        text: "text-teal-600",
        desc:
            "The kidneys and heart are deeply interconnected. CKD accelerates cardiovascular disease progression and is present in up to 50% of heart failure patients.",
    },
    {
        icon: TrendingUp,
        name: "Hyperlipidemia",
        color: "bg-yellow-500",
        light: "bg-yellow-50 border-yellow-200",
        text: "text-yellow-600",
        desc:
            "Elevated cholesterol and triglycerides in the blood contribute directly to atherosclerosis — the buildup of plaques that block arteries across the body.",
    },
];

const STATS = [
    { value: "17.9M", label: "Deaths per year from CVD", icon: "💀" },
    { value: "32%", label: "Of all global deaths", icon: "🌍" },
    { value: "523M", label: "People living with CVD", icon: "🫀" },
    { value: "85%", label: "Deaths in low-income countries", icon: "📉" },
];

const AboutCVD = () => {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen flex flex-col font-sans bg-white">
            <Navbar />

            {/* Hero */}
            <section className="bg-[#005f87] text-white py-20 px-6 text-center relative overflow-hidden pt-32">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,#00cba9,transparent_60%),radial-gradient(circle_at_70%_50%,#1a6fa0,transparent_60%)]" />
                <div className="relative z-10 max-w-3xl mx-auto">
                    <div className="flex justify-center mb-6">
                        <div className="bg-[#00cba9]/20 p-5 rounded-full">
                            <Heart className="text-[#00cba9]" size={48} />
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
                        Understanding Cardiovascular Disease
                    </h1>
                    <p className="text-blue-200 text-lg leading-relaxed">
                        CVD is the world's leading cause of death. Early detection of its
                        hidden comorbidities is the key to saving lives — and that's exactly
                        what MultiCardioX is built for.
                    </p>
                </div>
            </section>

            {/* Global Impact Stats */}
            <section className="py-16 px-6 bg-[#FFFDD0]">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center gap-3 mb-8">
                        <Globe className="text-[#005f87]" size={28} />
                        <h2 className="text-3xl font-bold text-[#005f87]">
                            The Global Impact of CVD
                        </h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {STATS.map((s) => (
                            <div
                                key={s.label}
                                className="bg-white rounded-2xl p-6 text-center shadow-md border border-gray-100 hover:shadow-xl transition-shadow"
                            >
                                <div className="text-4xl mb-2">{s.icon}</div>
                                <div className="text-3xl font-bold text-[#005f87] mb-1">
                                    {s.value}
                                </div>
                                <p className="text-sm text-gray-500 leading-tight">{s.label}</p>
                            </div>
                        ))}
                    </div>
                    <p className="mt-8 text-[#005f87]/80 text-sm text-center italic">
                        Source: World Health Organization (WHO), Global Health Estimates 2023
                    </p>
                </div>
            </section>

            {/* What is CVD */}
            <section className="py-16 px-6 bg-white">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-3xl font-bold text-[#005f87] mb-4">
                            What is Cardiovascular Disease?
                        </h2>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            Cardiovascular Disease (CVD) is an umbrella term for a group of
                            disorders affecting the heart and blood vessels. It includes
                            conditions like coronary artery disease, heart failure,
                            hypertension, and stroke.
                        </p>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            What makes CVD particularly dangerous is that it rarely appears
                            alone. Patients almost always present with multiple coexisting
                            conditions — known as <strong>comorbidities</strong> — that
                            compound risk and complicate treatment.
                        </p>
                        <p className="text-gray-600 leading-relaxed">
                            MultiCardioX uses a multi-label AI model to detect up to 6 of
                            these comorbidities simultaneously from a single set of clinical
                            inputs, enabling early intervention before conditions become
                            life-threatening.
                        </p>
                    </div>
                    <div className="bg-[#005f87] rounded-3xl p-8 text-white">
                        <AlertTriangle className="text-yellow-400 mb-4" size={32} />
                        <h3 className="text-xl font-bold mb-3">Why Early Detection Matters</h3>
                        <ul className="space-y-3 text-blue-100 text-sm">
                            {[
                                "80% of premature CVD deaths are preventable with early diagnosis",
                                "Most CVD patients have 2+ silent comorbidities at time of diagnosis",
                                "Each additional comorbidity doubles the risk of a cardiac event",
                                "AI-powered screening can flag risk years before clinical symptoms appear",
                            ].map((point) => (
                                <li key={point} className="flex items-start gap-2">
                                    <span className="text-[#00cba9] mt-1 font-bold flex-shrink-0">✓</span>
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* The Six Comorbidities */}
            <section className="py-16 px-6 bg-gray-50">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-[#005f87] mb-3">
                            The 6 Comorbidities We Detect
                        </h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            MultiCardioX simultaneously screens for all six of these
                            conditions that most commonly co-occur with cardiovascular disease.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {COMORBIDITIES.map((c, i) => {
                            const Icon = c.icon;
                            return (
                                <div
                                    key={c.name}
                                    className={`rounded-2xl border-2 ${c.light} p-6 hover:shadow-lg transition-shadow`}
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className={`${c.color} p-3 rounded-xl text-white`}>
                                            <Icon size={20} />
                                        </div>
                                        <div>
                                            <span className={`text-xs font-bold uppercase tracking-wider ${c.text}`}>
                                                Comorbidity #{i + 1}
                                            </span>
                                            <h3 className="font-bold text-gray-800 leading-tight">
                                                {c.name}
                                            </h3>
                                        </div>
                                    </div>
                                    <p className="text-gray-600 text-sm leading-relaxed">{c.desc}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 px-6 bg-[#005f87] text-white text-center">
                <div className="max-w-2xl mx-auto">
                    <Users size={40} className="mx-auto mb-4 text-[#00cba9]" />
                    <h2 className="text-3xl font-bold mb-4">
                        Ready to Screen for CVD Comorbidities?
                    </h2>
                    <p className="text-blue-200 mb-8 leading-relaxed">
                        MultiCardioX combines clinical vitals with Explainable AI to give
                        both patients and doctors a clear, actionable picture of
                        cardiovascular health — in seconds.
                    </p>
                    <button
                        onClick={() => navigate("/paths")}
                        className="bg-[#00cba9] text-[#005f87] px-10 py-4 rounded-full font-bold text-lg hover:bg-white hover:scale-105 transition-all shadow-lg"
                    >
                        Choose Your Path →
                    </button>
                </div>
            </section>

            <Footer />
            <ScrollToTop />
        </div>
    );
};

export default AboutCVD;
