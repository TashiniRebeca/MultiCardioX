import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Functional component that displays a button to scroll to the top of the page when clicked.
 * It dynamically shows or hides the button based on the scroll position.
 */
const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  const toggleVisibility = () => {
    if (window.pageYOffset > 400) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  // Set the top scroll position
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  return (
    <div className="fixed bottom-8 right-8 z-[150]">
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="bg-[#00cba9] text-[#005f87] p-3 rounded-full shadow-2xl hover:bg-white hover:scale-110 transition-all border-2 border-[#005f87]/10 animate-in fade-in slide-in-from-bottom-4 duration-300 group"
          aria-label="Scroll to top"
        >
          <ArrowUp
            size={24}
            className="group-hover:-translate-y-1 transition-transform"
          />
        </button>
      )}
    </div>
  );
};

export default ScrollToTop;
