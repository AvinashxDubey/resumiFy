import { useEffect, useRef } from 'react';

export default function useLandingMotion() {
  const root = useRef(null);

  useEffect(() => {
    const page = root.current;
    const art = page.querySelector('.hero-art');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let previousOffset = -1;

    const reveal = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries, observer) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.setAttribute('data-revealed', '');
          observer.unobserve(target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -18px 0px' })
      : null;

    page.querySelectorAll('[data-scroll-reveal]').forEach((element) => reveal?.observe(element));

    function scheduleDrift() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const offset = Math.max(0, Math.min(22, Math.round(window.scrollY * 0.055)));
        if (offset === previousOffset) return;
        previousOffset = offset;
        art.style.setProperty('--hero-drift', offset + 'px');
      });
    }

    function stopDrift() {
      window.removeEventListener('scroll', scheduleDrift);
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousOffset = -1;
      art.style.removeProperty('--hero-drift');
    }

    function syncMotionPreference() {
      if (preference.matches) {
        stopDrift();
      } else {
        window.addEventListener('scroll', scheduleDrift, { passive: true });
        scheduleDrift();
      }
    }

    syncMotionPreference();
    preference.addEventListener('change', syncMotionPreference);
    return () => {
      reveal?.disconnect();
      stopDrift();
      preference.removeEventListener('change', syncMotionPreference);
    };
  }, []);

  return root;
}
