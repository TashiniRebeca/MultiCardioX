import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const Navbar = () => {
  return (
    <nav className="bg-[#FFFDD0] px-6 py-4 flex justify-between items-center shadow-md">
      {/* Logo Section */}
      <div className="flex items-center gap-2">
        <img src={logo} alt="MultiCardioX Logo" className="h-10" />
        <span className="text-[#005f87] font-bold text-xl">MultiCardioX</span>
      </div>

      {/* Navigation Links */}
      <div className="flex gap-6 text-[#1a1a1a] font-medium">
        <Link to="/" className="hover:text-[#008CBA]">
          Home
        </Link>
        <Link to="/about" className="hover:text-[#008CBA]">
          About CVD
        </Link>
        <Link to="/process" className="hover:text-[#008CBA]">
          Process Flow
        </Link>
        <Link to="/paths" className="hover:text-[#008CBA]">
          Paths
        </Link>
        <Link to="/contact" className="hover:text-[#008CBA]">
          Contact
        </Link>
      </div>

      {/* Login Button */}
      <Link
        to="/login"
        className="flex items-center gap-2 text-[#005f87] font-semibold hover:text-[#161718]"
      >
        Login <span>➜</span>
      </Link>
    </nav>
  );
};

export default Navbar;
