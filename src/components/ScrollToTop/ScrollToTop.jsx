import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Normalize legacy HashRouter URLs (e.g. /#/about or /#/#applications) to clean paths
    if (hash && hash.startsWith("#/")) {
      const normalized = hash.slice(1);
      navigate(normalized.startsWith("/#") ? normalized : normalized || "/", {
        replace: true,
      });
      return;
    }

    const targetId = hash ? hash.replace(/^#/, "") : "";

    if (!targetId) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }

    let attempts = 0;
    let timerId = null;

    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      attempts += 1;
      if (attempts < 15) {
        timerId = window.setTimeout(tryScroll, 60);
      }
    };

    tryScroll();

    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, [pathname, hash, key, navigate]);

  return null;
};

export default ScrollToTop;

