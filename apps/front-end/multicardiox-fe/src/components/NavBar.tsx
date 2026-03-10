import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../assets/logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-[#FFFDD0] px-6 py-4 shadow-md sticky top-0 z-[100]">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        {/* Logo Section */}
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="MultiCardioX Logo" className="h-10" />
          <span className="text-[#005f87] font-bold text-xl">MultiCardioX</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex gap-6 text-[#1a1a1a] font-medium">
          <Link to="/" className="hover:text-[#008CBA] transition-colors">Home</Link>
          <Link to="/about" className="hover:text-[#008CBA] transition-colors">About CVD</Link>
          <Link to="/process" className="hover:text-[#008CBA] transition-colors">Process Flow</Link>
          <Link to="/paths" className="hover:text-[#008CBA] transition-colors">Paths</Link>
          <Link to="/contact" className="hover:text-[#008CBA] transition-colors">Contact</Link>
        </div>

        {/* Desktop Login Button */}
        <div className="hidden md:block">
          <Link
            to="/login"
            className="flex items-center gap-2 text-[#005f87] font-semibold hover:text-[#161718] transition-colors"
          >
            Login <span>➜</span>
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
