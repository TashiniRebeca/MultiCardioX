import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white/90 backdrop-blur-md px-6 py-4 shadow-sm fixed top-0 left-0 right-0 z-[100] border-b border-gray-100">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        {/* Logo Section */}
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src={logo} alt="MultiCardioX Logo" className="h-10" />
          <span className="text-[#005f87] font-bold text-xl">MultiCardioX</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex gap-8 font-semibold text-sm uppercase tracking-wide">
          <Link to="/" className={`transition-all hover:scale-105 ${isActive("/") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a] hover:text-[#008CBA]"}`}>Home</Link>
          <Link to="/about" className={`transition-all hover:scale-105 ${isActive("/about") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a] hover:text-[#008CBA]"}`}>About CVD</Link>
          <Link to="/process" className={`transition-all hover:scale-105 ${isActive("/process") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a] hover:text-[#008CBA]"}`}>Process Flow</Link>
          <Link to="/paths" className={`transition-all hover:scale-105 ${isActive("/paths") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a] hover:text-[#008CBA]"}`}>Paths</Link>
          <Link to="/contact" className={`transition-all hover:scale-105 ${isActive("/contact") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a] hover:text-[#008CBA]"}`}>Contact</Link>
        </div>

        {/* Desktop Login Button */}
        <div className="hidden md:block">
          <Link
            to="/login"
            className="bg-[#005f87] text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-[#00cba9] hover:text-[#005f87] transition-all transform hover:scale-105 shadow-md flex items-center gap-2"
          >
            Login <span className="text-lg">➜</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-[#005f87] focus:outline-none"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Navigation Links */}
      {isOpen && (
        <div className="md:hidden mt-4 flex flex-col gap-4 pb-4 animate-in fade-in slide-in-from-top-4 duration-200">
          <Link to="/" onClick={() => setIsOpen(false)} className={`font-medium border-b border-gray-100 pb-2 ${isActive("/") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a]"}`}>Home</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className={`font-medium border-b border-gray-100 pb-2 ${isActive("/about") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a]"}`}>About CVD</Link>
          <Link to="/process" onClick={() => setIsOpen(false)} className={`font-medium border-b border-gray-100 pb-2 ${isActive("/process") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a]"}`}>Process Flow</Link>
          <Link to="/paths" onClick={() => setIsOpen(false)} className={`font-medium border-b border-gray-100 pb-2 ${isActive("/paths") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a]"}`}>Paths</Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} className={`font-medium border-b border-gray-100 pb-2 ${isActive("/contact") ? "text-[#008CBA] font-bold" : "text-[#1a1a1a]"}`}>Contact</Link>
          <Link to="/login" onClick={() => setIsOpen(false)} className="text-[#005f87] font-bold py-2 mt-2">Login ➜</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
