import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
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
  }, [pathname, hash, key]);

  return null;
};

export default ScrollToTop;

