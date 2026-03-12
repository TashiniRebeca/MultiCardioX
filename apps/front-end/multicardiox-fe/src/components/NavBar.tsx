import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-[#FFFDD0]/90 backdrop-blur-md px-6 py-4 shadow-sm fixed top-0 left-0 right-0 z-[100] border-b border-[#005f87]/10">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        {/* Logo Section */}
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src={logo} alt="MultiCardioX Logo" className="h-10" />
          <span className="text-[#005f87] font-bold text-xl">MultiCardioX</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex gap-8 text-[#1a1a1a] font-semibold text-sm uppercase tracking-wide">
          <Link to="/" className="hover:text-[#008CBA] transition-all hover:scale-105">Home</Link>
          <Link to="/about" className="hover:text-[#008CBA] transition-all hover:scale-105">About CVD</Link>
          <Link to="/process" className="hover:text-[#008CBA] transition-all hover:scale-105">Process Flow</Link>
          <Link to="/paths" className="hover:text-[#008CBA] transition-all hover:scale-105">Paths</Link>
          <Link to="/contact" className="hover:text-[#008CBA] transition-all hover:scale-105">Contact</Link>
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
          <Link to="/" onClick={() => setIsOpen(false)} className="text-[#1a1a1a] font-medium border-b border-gray-100 pb-2">Home</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className="text-[#1a1a1a] font-medium border-b border-gray-100 pb-2">About CVD</Link>
          <Link to="/process" onClick={() => setIsOpen(false)} className="text-[#1a1a1a] font-medium border-b border-gray-100 pb-2">Process Flow</Link>
          <Link to="/paths" onClick={() => setIsOpen(false)} className="text-[#1a1a1a] font-medium border-b border-gray-100 pb-2">Paths</Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} className="text-[#1a1a1a] font-medium border-b border-gray-100 pb-2">Contact</Link>
          <Link to="/login" onClick={() => setIsOpen(false)} className="text-[#005f87] font-bold py-2 mt-2">Login ➜</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
