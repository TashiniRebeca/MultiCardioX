import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import { Mail, Github, Linkedin, MapPin, GraduationCap, Heart } from "lucide-react";

const Contact = () => {
    return (
        <div className="min-h-screen flex flex-col font-sans bg-white">
            <Navbar />

            {/* Hero */}
            <section className="bg-[#005f87] text-white py-20 px-6 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_50%,#00cba9,transparent_60%)]" />
                <div className="relative z-10">
                    <div className="flex justify-center mb-6">
                        <div className="bg-[#00cba9]/20 p-5 rounded-full">
                            <Mail className="text-[#00cba9]" size={48} />
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">Get in Touch</h1>
                    <p className="text-blue-200 text-lg max-w-lg mx-auto">
                        Questions about the platform, research collaboration, or just want
                        to say hello — reach out anytime.
                    </p>
                </div>
            </section>

            {/* Contact Card */}
            <section className="py-20 px-6 bg-[#FFFDD0] flex-1">
                <div className="max-w-3xl mx-auto">

                    {/* Profile Card */}
                    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                        {/* Coloured top strip */}
                        <div className="h-28 bg-gradient-to-r from-[#005f87] to-[#00cba9]" />

                        <div className="px-8 pb-10">
                            {/* Avatar */}
                            <div className="-mt-14 mb-6 flex items-end gap-5">
                                <div className="w-24 h-24 rounded-full bg-[#005f87] border-4 border-white shadow-lg flex items-center justify-center text-white font-bold text-3xl flex-shrink-0">
                                    TR
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-[#005f87]">
                                        Tashini Rebeca
                                    </h2>
                                    <p className="text-gray-500 text-sm">
                                        Final Year Undergraduate · AI &amp; Healthcare
                                    </p>
                                </div>
                            </div>

                            {/* About */}
                            <p className="text-gray-600 leading-relaxed mb-8 border-l-4 border-[#00cba9] pl-4">
                                I'm the developer of MultiCardioX — a Final Year Project focused on
                                applying multi-label machine learning and Explainable AI to early
                                cardiovascular disease detection. I'm passionate about using AI
                                responsibly in healthcare to make a real-world impact.
                            </p>

                            {/* Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                {[
                                    {
                                        icon: Mail,
                                        label: "Email",
                                        value: "tashinirebeca@email.com",
                                        href: "mailto:tashinirebeca@email.com",
                                    },
                                    {
                                        icon: Github,
                                        label: "GitHub",
                                        value: "github.com/TashiniRebeca",
                                        href: "https://github.com/TashiniRebeca",
                                    },
                                    {
                                        icon: Linkedin,
                                        label: "LinkedIn",
                                        value: "linkedin.com/in/tashinirebeca",
                                        href: "https://linkedin.com/in/tashinirebeca",
                                    },
                                    {
                                        icon: MapPin,
                                        label: "Location",
                                        value: "Sri Lanka 🇱🇰",
                                        href: null,
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    const content = (
                                        <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl p-4 hover:bg-blue-50 hover:border-[#005f87]/30 transition">
                                            <div className="w-10 h-10 bg-[#005f87]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <Icon size={18} className="text-[#005f87]" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                                                    {item.label}
                                                </p>
                                                <p className="text-[#005f87] font-semibold text-sm">
                                                    {item.value}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                    return item.href ? (
                                        <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">
                                            {content}
                                        </a>
                                    ) : (
                                        <div key={item.label}>{content}</div>
                                    );
                                })}
                            </div>

                            {/* Project Info */}
                            <div className="bg-[#005f87]/5 rounded-2xl p-6 border border-[#005f87]/10">
                                <div className="flex items-center gap-2 mb-3">
                                    <GraduationCap size={20} className="text-[#005f87]" />
                                    <h3 className="font-bold text-[#005f87]">About This Project</h3>
                                </div>
                                <p className="text-gray-600 text-sm leading-relaxed">
                                    <strong>MultiCardioX</strong> is a Final Year Project (FYP) submitted
                                    in partial fulfilment of a BSc in Computing. The platform uses a
                                    stacked ensemble ML model trained on clinical cardiovascular data to
                                    perform multi-label classification across 6 comorbidities. SHAP values
                                    are computed for model explainability. Built with React, Spring Boot, and
                                    Python (FastAPI).
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Note */}
                    <p className="text-center text-gray-400 text-sm mt-6 flex items-center justify-center gap-1">
                        Built with <Heart size={14} className="text-red-400 fill-red-400" /> for better cardiovascular care.
                    </p>
                </div>
            </section>

            <Footer />

        </div>
    );
};

export default Contact;
