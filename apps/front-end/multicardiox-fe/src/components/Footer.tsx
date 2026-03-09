import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import logo from "../assets/logo.png";

const Footer = () => {
    return (
        <footer className="bg-[#003f5c] text-white">
            {/* Main footer content */}
            <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">

                {/* Brand */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <img src={logo} alt="MultiCardioX Logo" className="h-8" />
                        <span className="font-bold text-xl text-[#00cba9]">MultiCardioX</span>
                    </div>
                    <p className="text-blue-200 text-sm leading-relaxed">
                        AI-powered multi-label cardiovascular disease detection platform.
                        Built to help patients understand their heart health and support
                        clinicians with explainable risk insights.
                    </p>
                </div>

                {/* Navigation */}
                <div>
                    <h4 className="font-bold text-[#00cba9] mb-4 uppercase text-xs tracking-wider">
                        Navigation
                    </h4>
                    <ul className="space-y-2 text-sm text-blue-200">
                        {[
                            { label: "Home", to: "/" },
                            { label: "About CVD", to: "/about" },
                            { label: "Process Flow", to: "/process" },
                            { label: "Choose Your Path", to: "/paths" },
                            { label: "Contact", to: "/contact" },
                            { label: "Login", to: "/login" },
                        ].map((l) => (
                            <li key={l.to}>
                                <Link to={l.to} className="hover:text-[#00cba9] transition">
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Project Info */}
                <div>
                    <h4 className="font-bold text-[#00cba9] mb-4 uppercase text-xs tracking-wider">
                        About This Project
                    </h4>
                    <p className="text-blue-200 text-sm leading-relaxed mb-3">
                        MultiCardioX is a Final Year Project (FYP) submitted in partial
                        fulfilment of a BSc in Computing, focused on Explainable AI and
                        multi-label clinical risk prediction.
                    </p>
                    <p className="text-blue-300 text-xs">
                        Built with React · Spring Boot · Python (FastAPI) · SHAP
                    </p>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-white/10 py-4 px-6 flex flex-col md:flex-row justify-between items-center gap-2 text-xs text-blue-300">
                <p className="flex items-center gap-1">
                    Made with <Heart size={11} className="text-red-400 fill-red-400 mx-0.5" /> by Tashini Rebeca · 2026
                </p>
                <p>MultiCardioX · All rights reserved</p>
            </div>
        </footer>
    );
};

export default Footer;
