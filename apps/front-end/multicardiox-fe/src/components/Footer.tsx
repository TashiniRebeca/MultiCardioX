import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { Mail, MapPin } from "lucide-react";

/**
 * Functional component representing the footer section of a website.
 */
const Footer = () => {
  return (
    <footer className="relative bg-[#001724] text-white border-t border-white/5 overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-[#00cba9]/5 blur-[100px] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 py-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/10 p-1 rounded-full backdrop-blur-md border border-white/10 overflow-hidden">
                <img
                  src={logo}
                  alt="MultiCardioX Logo"
                  className="h-7 w-7 rounded-full object-cover"
                />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">
                MultiCardioX
              </span>
            </div>
            <p className="text-white/50 text-[11px] leading-relaxed max-w-xs">
              AI-powered multi-label cardiovascular risk detection platform.
              Bridging the gap between clinical data and patient understanding.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-white/90 mb-4 uppercase text-[10px] tracking-[0.2em]">
              Navigation
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] text-white/60">
              {[
                { label: "Home", to: "/" },
                { label: "About CVD", to: "/about" },
                { label: "Process", to: "/process" },
                { label: "Contact", to: "/contact" },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="hover:text-[#00cba9] transition-colors duration-300"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Project Context */}
          <div className="col-span-1 md:col-span-1">
            <h4 className="font-bold text-white/90 mb-4 uppercase text-[10px] tracking-[0.2em]">
              Research & Dev
            </h4>
            <p className="text-white/50 text-[11px] leading-relaxed italic">
              Final Year Project (FYP) focused on Explainable AI and multi-label
              heart disease screening.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-bold text-white/90 mb-4 uppercase text-[10px] tracking-[0.2em]">
              Support
            </h4>
            <div className="flex flex-col gap-2 text-[11px] text-white/60">
              <div className="flex items-center gap-2">
                <Mail size={12} className="text-[#00cba9]/70" />
                <span>support@multicardiox.ai</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={12} className="text-[#00cba9]/70" />
                <span>Colombo, Sri Lanka</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[9px] uppercase tracking-widest text-white/30">
          <p>© 2026 MultiCardioX · All rights reserved</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Safety
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
