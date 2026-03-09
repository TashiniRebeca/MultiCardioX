// import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/NavBar";
import heartbg from "../assets/heart-bg.jpg";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <div className="flex-1 bg-[#005f87] relative flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* --- BACKGROUND LAYER (The Heart) --- */}
        {/* 'absolute inset-0' makes it fill the blue box */}
        {/* 'pointer-events-none' ensures you can still click text/buttons over it */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={heartbg}
            alt="Heart Background"
            className="w-full object-cover h-4/5 md:h-5/6 opacity-20"
          />
        </div>

        {/* z-10 brings this to the front so it sits ON TOP of the heart */}
        <div className="z-10 max-w-4xl relative">
          <h1 className="text-white text-2xl md:text-4xl font-normal leading-relaxed mb-10 tracking-wide drop-shadow-md">
            Advanced Multi-Label AI that detects Cardiovascular Disease and its
            hidden comorbidities early. Powered by Explainable AI for results
            you can trust.
          </h1>

          <Link
            to="/paths"
            className="inline-block bg-[#FFFDD0] text-[#005f87] px-10 py-4 rounded-full font-bold text-xl hover:bg-white hover:scale-105 transition-all shadow-lg"
          >
            Choose Your Path
          </Link>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="h-12 bg-[#FFFDD0]"></div>
    </div>
  );
};

export default Home;
