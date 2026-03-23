import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/logo.png";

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
    <div className={`fixed top-0 left-0 right-0 z-[100] flex justify-center transition-all duration-500 ${scrolled ? 'pt-3 md:pt-4' : 'pt-5 md:pt-8'}`}>
      <nav className={`w-[95%] max-w-6xl rounded-full transition-all duration-500 border relative
        ${scrolled 
          ? 'bg-white/40 backdrop-blur-2xl border-white/60 shadow-[0_8px_32px_0_rgba(0,95,135,0.15)] py-3 px-6' 
          : 'bg-white/20 backdrop-blur-xl border-white/40 shadow-lg py-4 px-8'
        }`}
      >
        <div className="flex justify-between items-center">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="bg-white/80 p-1.5 rounded-full shadow-sm">
              <img src={logo} alt="MultiCardioX Logo" className="h-8 w-8 object-contain" />
            </div>
            <span className="text-[#005f87] font-extrabold text-xl tracking-tight drop-shadow-sm hidden sm:block">MultiCardioX</span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1.5 bg-white/20 p-1.5 rounded-full border border-white/30 shadow-inner">
            {[
              { path: "/", label: "Home" },
              { path: "/about", label: "About CVD" },
              { path: "/process", label: "Process Flow" },
              { path: "/paths", label: "Paths" },
              { path: "/contact", label: "Contact" }
            ].map((link) => (
              <Link 
                key={link.path}
                to={link.path} 
                className={`px-5 py-2 rounded-full font-bold text-sm tracking-widest uppercase transition-all duration-300 ${
                  isActive(link.path) 
                    ? "bg-[#00cba9] text-[#005f87] shadow-md scale-105" 
                    : "text-[#005f87] hover:bg-white/60 hover:scale-105"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Login Button */}
          <div className="hidden md:block">
            <Link
              to="/login"
              className="bg-[#005f87] text-white px-7 py-2.5 rounded-full font-bold text-sm hover:bg-[#005f87]/90 transition-all duration-300 transform hover:scale-105 shadow-[0_4px_14px_0_rgba(0,95,135,0.39)] border border-[#005f87]/50 flex items-center gap-2 group ring-2 ring-white/20"
            >
              Login <span className="text-lg transition-transform group-hover:translate-x-1">➜</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden bg-white/50 p-2 rounded-full text-[#005f87] hover:bg-white/80 transition-colors focus:outline-none"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Links */}
        {isOpen && (
          <div className="md:hidden mt-4 bg-white/70 backdrop-blur-3xl rounded-3xl p-4 border border-white/60 shadow-2xl flex flex-col gap-2 pb-4 animate-in fade-in slide-in-from-top-4 duration-300 absolute left-0 right-0 top-full mx-auto w-full origin-top">
            {[
              { path: "/", label: "Home" },
              { path: "/about", label: "About CVD" },
              { path: "/process", label: "Process Flow" },
              { path: "/paths", label: "Paths" },
              { path: "/contact", label: "Contact" }
            ].map((link) => (
              <Link 
                key={link.path}
                to={link.path} 
                onClick={() => setIsOpen(false)} 
                className={`px-4 py-3 rounded-2xl font-black uppercase tracking-wider text-center transition-all ${
                  isActive(link.path) 
                    ? "bg-[#00cba9] text-[#005f87] shadow-sm" 
                    : "text-[#005f87] hover:bg-white/80"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link 
              to="/login" 
              onClick={() => setIsOpen(false)} 
              className="mt-2 bg-[#005f87] text-white px-4 py-3 rounded-2xl font-black uppercase tracking-wider text-center shadow-md flex justify-center items-center gap-2"
            >
              Login <span className="text-lg">➜</span>
            </Link>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;
