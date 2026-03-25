import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Utility component that resets the scroll position to (0,0) whenever the route changes.
 * This ensures that navigating to a new page always starts the user at the top of the new content.
 */
const ScrollToTopNav = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTopNav;
