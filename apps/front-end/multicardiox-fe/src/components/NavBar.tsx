import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Home, Info, Activity, Map, Phone } from "lucide-react";
import logo from "../assets/logo.png";

/**
 * Functional component for the Navbar of the website.
 * Manages the navigation bar appearance and behavior based on scroll position and active page.
 */
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-[100] flex justify-center transition-all duration-500 ${scrolled ? "pt-2 md:pt-4" : "pt-4 md:pt-6"}`}
    >
      <nav
        className={`inline-flex rounded-full transition-all duration-500 border relative items-center justify-between
        ${
          scrolled
            ? "bg-[#001724]/60 backdrop-blur-xl border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] py-2 px-6 w-[95%] max-w-4xl"
            : "bg-[#001724]/40 backdrop-blur-lg border-white/15 shadow-2xl py-2.5 px-8 w-[95%] max-w-5xl"
        }`}
      >
        <div className="flex justify-between items-center w-full">
          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="bg-white/90 p-1 rounded-full shadow-sm overflow-hidden flex items-center justify-center">
              <img
                src={logo}
                alt="MultiCardioX Logo"
                className="h-7 w-7 md:h-8 md:w-8 rounded-full object-cover"
              />
            </div>
            <span className="text-white font-extrabold text-lg md:text-xl tracking-tight drop-shadow-sm hidden sm:block">
              MultiCardioX
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1 mx-auto">
            {[
              { path: "/", label: "Home", icon: Home },
              { path: "/about", label: "About CVD", icon: Info },
              { path: "/process", label: "Process Flow", icon: Activity },
              { path: "/paths", label: "Paths", icon: Map },
              { path: "/contact", label: "Contact", icon: Phone },
            ].map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-2xl transition-all duration-300 gap-1 relative group ${
                    isActive(link.path)
                      ? "text-white bg-white/10 shadow-inner"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon
                    size={18}
                    strokeWidth={isActive(link.path) ? 2.5 : 2}
                    className="transition-transform group-hover:scale-110"
                  />
                  <span className="text-[9px] uppercase font-bold tracking-widest">
                    {link.label}
                  </span>

                  {/* Active Indicator Dot */}
                  {isActive(link.path) && (
                    <div className="absolute -bottom-1 w-1 h-1 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Login Button */}
          <div className="hidden md:block">
            <Link
              to="/login"
              className="bg-white/10 text-white px-5 py-2 rounded-full font-bold text-xs hover:bg-white/20 transition-all duration-300 shadow-md border border-white/20 flex items-center gap-2 group backdrop-blur-md"
            >
              Login{" "}
              <span className="text-sm transition-transform group-hover:translate-x-1">
                ➜
              </span>
            </Link>
          </div>

          {/* Mobile Version */}
          {/* Menu Button */}
          <button
            className="md:hidden bg-white/10 p-2 rounded-full text-white hover:bg-white/20 transition-colors focus:outline-none border border-white/10"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Navigation Links */}
        {isOpen && (
          <div className="md:hidden mt-4 bg-[#001724]/90 backdrop-blur-xl rounded-3xl p-4 border border-white/20 shadow-2xl flex flex-col gap-2 pb-4 animate-in fade-in slide-in-from-top-4 duration-300 absolute left-0 right-0 top-full mx-auto w-full origin-top">
            {[
              { path: "/", label: "Home" },
              { path: "/about", label: "About CVD" },
              { path: "/process", label: "Process Flow" },
              { path: "/paths", label: "Paths" },
              { path: "/contact", label: "Contact" },
            ].map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`px-4 py-3 rounded-2xl font-bold uppercase tracking-widest text-xs text-center transition-all ${
                  isActive(link.path)
                    ? "bg-white/20 text-white shadow-sm"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="mt-2 bg-white/20 text-white px-4 py-3 rounded-2xl font-bold uppercase tracking-widest text-xs text-center shadow-md flex justify-center items-center gap-2 border border-white/20"
            >
              Login <span className="text-sm">➜</span>
            </Link>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;
