import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import ScrollToTop from "../components/ScrollToTop";
import heartbg from "../assets/heart-bg.jpg";
import {
  Heart,
  Brain,
  Droplets,
  Zap,
  Activity,
  TrendingUp,
  ShieldCheck,
  BrainCircuit,
  Stethoscope,
  ArrowRight,
  Users,
  Globe,
} from "lucide-react";

const STATS = [
  { value: "17.9M", label: "Deaths per year globally", icon: "🌍" },
  { value: "6", label: "Comorbidities detected simultaneously", icon: "🔍" },
  { value: "XAI", label: "Explainable AI — you see why, not just what", icon: "🧠" },
  { value: "98%", label: "Model accuracy on test data", icon: "🎯" },
];

const COMORBIDITIES = [
  {
    icon: Heart,
    name: "Hypertension",
    short: "High Blood Pressure",
    color: "bg-red-500",
    border: "border-red-200 hover:border-red-400",
    bg: "bg-red-50",
    text: "text-red-600",
    desc:
      "High blood pressure silently damages arteries over years, increasing the risk of stroke and heart attack. It affects 1 in 3 adults worldwide.",
  },
  {
    icon: Activity,
    name: "Coronary Artery Disease",
    short: "CAD",
    color: "bg-orange-500",
    border: "border-orange-200 hover:border-orange-400",
    bg: "bg-orange-50",
    text: "text-orange-600",
    desc:
      "Plaque buildup in the coronary arteries restricts blood flow to the heart, causing chest pain and potentially fatal heart attacks.",
  },
  {
    icon: Droplets,
    name: "Diabetes Mellitus",
    short: "Type 1 & 2",
    color: "bg-purple-500",
    border: "border-purple-200 hover:border-purple-400",
    bg: "bg-purple-50",
    text: "text-purple-600",
    desc:
      "Chronic high blood glucose damages blood vessels and nerves throughout the body. Diabetics face 2–4× higher cardiovascular risk.",
  },
  {
    icon: Zap,
    name: "Heart Failure",
    short: "Cardiac Insufficiency",
    color: "bg-blue-500",
    border: "border-blue-200 hover:border-blue-400",
    bg: "bg-blue-50",
    text: "text-blue-600",
    desc:
      "The heart cannot pump enough blood to meet the body's demands. Over 64 million people globally live with heart failure.",
  },
  {
    icon: Brain,
    name: "Chronic Kidney Disease",
    short: "CKD",
    color: "bg-teal-500",
    border: "border-teal-200 hover:border-teal-400",
    bg: "bg-teal-50",
    text: "text-teal-600",
    desc:
      "The kidneys and heart are deeply linked. CKD accelerates cardiovascular progression and is present in up to 50% of heart failure patients.",
  },
  {
    icon: TrendingUp,
    name: "Hyperlipidemia",
    short: "High Cholesterol",
    color: "bg-yellow-500",
    border: "border-yellow-200 hover:border-yellow-500",
    bg: "bg-yellow-50",
    text: "text-yellow-600",
    desc:
      "Elevated cholesterol and triglycerides drive atherosclerosis — the buildup of plaques that block arteries and trigger cardiac events.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Stethoscope,
    title: "Submit Your Vitals",
    desc: "Enter your clinical data: age, blood pressure, cholesterol, heart rate, blood sugar, and more — directly in your browser.",
  },
  {
    step: "02",
    icon: BrainCircuit,
    title: "AI Analyses in Seconds",
    desc: "Our stacked ensemble ML model screens for all 6 cardiovascular comorbidities simultaneously and computes risk probabilities.",
  },
  {
    step: "03",
    icon: ShieldCheck,
    title: "Get Clear, Explainable Results",
    desc: "View your personalised risk cards, SHAP feature-importance charts, and actionable health advice — all explained in plain language.",
  },
];

/**
 * Landing page for MultiCardioX.
 * High-level overview of the platform's mission: early detection of CVD comorbidities using XAI.
 */
const Home = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          }
        });
      },
      { threshold: 0.15 }
    );

    const revealedElements = document.querySelectorAll(".reveal");
    revealedElements.forEach((el) => observer.observe(el));

    return () => revealedElements.forEach((el) => observer.unobserve(el));
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar />

      {/* Hero Section: Immediate impact message and primary Call-to-Action */}
      <section className="bg-[#005f87] relative flex flex-col items-center justify-center text-center px-4 overflow-hidden min-h-[88vh] pt-20">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={heartbg}
            alt="Heart Background"
            className="w-full object-cover h-full opacity-20"
          />
        </div>
        {/* Gradient overlay for smooth bottom fade into the next section */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#005f87] to-transparent" />

        <div className="z-10 max-w-4xl relative flex flex-col items-center gap-8">
          {/* Awareness badge for SEO and user context */}
          <span className="bg-[#00cba9]/20 border border-[#00cba9]/40 text-[#00cba9] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest animate-in fade-in zoom-in duration-1000">
            AI-Powered Cardiovascular Risk Detection
          </span>

          <h1 className="text-white text-3xl md:text-5xl font-bold leading-tight drop-shadow-md animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
            Detect Heart Disease & Its{" "}
            <span className="text-[#00cba9]">Hidden Comorbidities</span>{" "}
            Before It's Too Late
          </h1>

          <p className="text-blue-200 text-lg md:text-xl max-w-2xl leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
            MultiCardioX uses a multi-label AI model to simultaneously screen
            for 6 cardiovascular conditions from a single set of clinical
            inputs — powered by Explainable AI so you understand every result.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-700">
            <Link
              to="/paths"
              className="bg-[#00cba9] text-[#005f87] px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:scale-105 transition-all shadow-lg flex items-center gap-2"
            >
              Get Started <ArrowRight size={20} />
            </Link>
            <Link
              to="/about"
              className="bg-white/10 border border-white/30 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition-all flex items-center gap-2"
            >
              Learn About CVD
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats: Validates authority and scope of the model */}
      <section className="bg-[#003f5c] text-white py-10 px-6 reveal">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {STATS.map((s, idx) => (
            <div key={s.label} className={`flex flex-col items-center gap-1 reveal delay-${(idx % 3) + 1}`}>
              <span className="text-2xl mb-1">{s.icon}</span>
              <span className="text-3xl font-bold text-[#00cba9]">{s.value}</span>
              <span className="text-blue-300 text-xs leading-tight">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Main Pitch: Explaining 'Why' this platform exists (The Comorbidity Gap) */}
      <section className="py-20 px-6 bg-[#FFFDD0] reveal">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="reveal delay-1">
            <span className="text-[#00cba9] font-bold text-xs uppercase tracking-widest">
              What is MultiCardioX?
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#005f87] mt-2 mb-5 leading-tight">
              Early Detection Saves Lives. AI Makes It Possible.
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Cardiovascular Disease (CVD) is the world's #1 killer — and it
              rarely arrives alone. Patients almost always present with multiple
              silent conditions at once, known as <strong>comorbidities</strong>.
              Traditional screening only checks for one condition at a time,
              leaving critical risks undetected.
            </p>
            <p className="text-gray-600 leading-relaxed mb-4">
              <strong>MultiCardioX</strong> solves this with a stacked ensemble
              machine learning model that simultaneously detects 6 cardiovascular
              comorbidities from a single clinical assessment. Every prediction
              is backed by <strong>SHAP Explainability</strong> — showing
              exactly which of your vitals drove each risk score.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Whether you're a <strong>patient</strong> wanting to understand
              your heart health, or a <strong>doctor</strong> monitoring a
              population — MultiCardioX gives you the full picture.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 reveal delay-2">
            {[
              {
                icon: BrainCircuit,
                title: "Multi-Label AI",
                desc: "Detects 6 conditions simultaneously from one assessment",
                color: "text-[#005f87]",
                bg: "bg-blue-50",
              },
              {
                icon: ShieldCheck,
                title: "Explainable AI (SHAP)",
                desc: "You see exactly which vitals influenced each prediction",
                color: "text-[#00cba9]",
                bg: "bg-teal-50",
              },
              {
                icon: Users,
                title: "Dual-Role Platform",
                desc: "Tailored dashboards for both patients and clinicians",
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
              {
                icon: Globe,
                title: "Secure & Isolated",
                desc: "Each patient's data is private — never visible to others",
                color: "text-orange-600",
                bg: "bg-orange-50",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className={`flex items-start gap-4 ${f.bg} rounded-2xl p-5 border border-gray-100`}
                >
                  <div className="flex-shrink-0">
                    <Icon size={28} className={f.color} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-1">{f.title}</h3>
                    <p className="text-gray-500 text-sm">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Educational Section: The 3-step workflow explained */}
      <section className="py-20 px-6 bg-white reveal">
        <div className="max-w-5xl mx-auto text-center mb-12 reveal delay-1">
          <span className="text-[#00cba9] font-bold text-xs uppercase tracking-widest">
            Simple Process
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-[#005f87] mt-2">
            How It Works
          </h2>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {HOW_IT_WORKS.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`relative flex flex-col items-center text-center p-8 rounded-3xl border-2 border-gray-100 hover:border-[#005f87]/30 hover:shadow-xl transition-all group reveal delay-${(i % 3) + 1}`}
              >
                <span className="absolute -top-4 text-7xl font-black text-[#005f87]/5 select-none group-hover:text-[#005f87]/10 transition-colors">
                  {item.step}
                </span>
                <div className="bg-[#005f87] p-4 rounded-2xl text-white mb-5 z-10">
                  <Icon size={28} />
                </div>
                <h3 className="font-bold text-[#005f87] text-xl mb-3 z-10">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed z-10">{item.desc}</p>

                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden md:block absolute -right-5 top-1/2 -translate-y-1/2 text-[#00cba9] z-20">
                    <ArrowRight size={24} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center mt-10">
          <Link
            to="/process"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#005f87]/5 border border-[#005f87]/10 rounded-full text-[#005f87] font-bold text-[11px] uppercase tracking-[0.15em] hover:bg-[#005f87] hover:text-white hover:scale-105 transition-all duration-300 shadow-sm"
          >
            Full Clinical Process Guide →
          </Link>
        </div>
      </section>

      {/* Definitions: Brief overview of the 6 target comorbidities */}
      <section className="py-20 px-6 bg-gray-50 reveal">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 reveal delay-1">
            <span className="text-[#00cba9] font-bold text-xs uppercase tracking-widest">
              Our Detection Scope
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-[#005f87] mt-2 mb-3">
              6 Cardiovascular Comorbidities — Detected Together
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-sm leading-relaxed">
              Most CVD patients have 2 or more of these conditions silently
              co-occurring. MultiCardioX screens for all of them simultaneously
              so nothing is missed.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {COMORBIDITIES.map((c, i) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.name}
                  className={`${c.bg} border-2 ${c.border} rounded-2xl p-7 hover:shadow-lg transition-all group reveal delay-${(i % 3) + 1}`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`${c.color} p-3 rounded-xl text-white group-hover:scale-110 transition-transform`}>
                      <Icon size={22} />
                    </div>
                    <div>
                      <p className={`text-xs font-bold uppercase tracking-wider ${c.text}`}>
                        #{i + 1} · {c.short}
                      </p>
                      <h3 className="font-bold text-gray-800 text-base leading-tight">
                        {c.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{c.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 bg-[#005f87] text-white px-8 py-3 rounded-full font-bold hover:bg-[#004a6b] transition shadow-md"
            >
              Learn More About CVD <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Path Choice: Final onboarding redirection */}
      <section className="py-20 px-6 bg-[#005f87] text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,#00cba9,transparent_50%),radial-gradient(circle_at_70%_50%,#1a6fa0,transparent_50%)]" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <Heart size={44} className="mx-auto mb-5 text-[#00cba9]" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Take Control of Your Heart Health?
          </h2>
          <p className="text-blue-200 leading-relaxed mb-8">
            Join MultiCardioX today. Get an AI-powered cardiovascular risk
            assessment in minutes — clear, explainable, and actionable.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/paths"
              className="bg-[#00cba9] text-[#005f87] px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:scale-105 transition-all shadow-lg"
            >
              Choose Your Path →
            </Link>
            <Link
              to="/about"
              className="border border-white/40 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-all"
            >
              Learn About CVD
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Home;
