import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "../styles/Preloader.css";

gsap.registerPlugin(ScrollTrigger);

const NAME = "SIRAJ";
const ROLE = "Software Developer";

/* true  = play only once per browser session
   false = play on every reload (handy while building) */
const ONCE_PER_SESSION = false;
const STORAGE_KEY = "preloader-seen";

const OUTLINE_HIDDEN = "inset(-6% 100% -6% 0%)";
const OUTLINE_SHOWN = "inset(-6% -3% -6% -3%)";
const SUB_HIDDEN = "inset(-30% 100% -60% 0%)";
const SUB_SHOWN = "inset(-30% -3% -60% -3%)";
const CENTER_OPEN = "inset(-30% -3% -60% -3%)";
const CENTER_CLOSED = "inset(-30% 50% -60% 50%)";

export default function Preloader({ onComplete }) {
  const rootRef = useRef(null);
  const centerRef = useRef(null);
  const outlineRef = useRef(null);
  const solidRef = useRef(null);
  const subRef = useRef(null);
  const lineRef = useRef(null);
  const skipRef = useRef(null);

  const callbackRef = useRef(onComplete);
  callbackRef.current = onComplete;

  const api = useRef({ skip: () => {} });

  useLayoutEffect(() => {
    const html = document.documentElement;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const alreadySeen =
      ONCE_PER_SESSION && sessionStorage.getItem(STORAGE_KEY) === "1";

    let finished = false;
    let exiting = false;
    let cancelled = false;
    let introTl = null;
    let exitTl = null;
    let safetyTimer = null;

    const finish = () => {
      if (finished) return;
      finished = true;

      html.classList.remove("is-loading");
      if (ONCE_PER_SESSION) sessionStorage.setItem(STORAGE_KEY, "1");

      callbackRef.current?.();

      // pinned ScrollTrigger sections need to re-measure after the lock is gone
      requestAnimationFrame(() =>
        requestAnimationFrame(() => ScrollTrigger.refresh()),
      );
    };

    if (reduceMotion || alreadySeen) {
      finish();
      return;
    }

    html.classList.add("is-loading");
    window.scrollTo(0, 0);

    /* ---------- Exit: word closes in, black screen slides up ---------- */
    const exit = (fast = false) => {
      if (exiting) return;
      exiting = true;

      const d = fast ? 0.5 : 1;

      exitTl = gsap.timeline({ onComplete: finish });

      exitTl
        .to(skipRef.current, { opacity: 0, duration: 0.3 }, 0)
        .to(
          centerRef.current,
          { clipPath: CENTER_CLOSED, duration: 0.8 * d, ease: "power3.inOut" },
          0,
        )
        .to(
          rootRef.current,
          { yPercent: -100, duration: 1 * d, ease: "power4.inOut" },
          0.65 * d,
        );
    };

    const exitWhenLoaded = () => {
      if (document.readyState === "complete") exit();
      else window.addEventListener("load", () => exit(), { once: true });
    };

    api.current.skip = () => {
      if (introTl) introTl.kill();
      exit(true);
    };

    /* ---------- Intro: outline, fill, subtitle ---------- */
    const play = () => {
      if (cancelled) return;

      gsap.set(centerRef.current, { clipPath: CENTER_OPEN });

      introTl = gsap.timeline({ onComplete: exitWhenLoaded });

      introTl
        .fromTo(
          outlineRef.current,
          { clipPath: OUTLINE_HIDDEN },
          { clipPath: OUTLINE_SHOWN, duration: 1.2, ease: "power3.inOut" },
          0.2,
        )
        .fromTo(
          solidRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.8, ease: "power2.out" },
          1.2,
        )
        .fromTo(
          subRef.current,
          { clipPath: SUB_HIDDEN, x: -12 },
          { clipPath: SUB_SHOWN, x: 0, duration: 0.9, ease: "power3.out" },
          1.5,
        )
        .fromTo(
          lineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: "power3.out" },
          1.65,
        )
        .to({}, { duration: 0.7 }); // hold
    };

    // wait for the fonts so the outline is drawn with the right shape
    Promise.race([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]).then(play);

    // safety net: never keep the visitor stuck on the loader
    safetyTimer = setTimeout(() => exit(), 9000);

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
      if (introTl) introTl.kill();
      if (exitTl) exitTl.kill();
      html.classList.remove("is-loading");
    };
  }, []);

  return (
    <div
      className="preloader"
      ref={rootRef}
      role="status"
      aria-label={`${NAME}, ${ROLE}. Loading.`}
    >
      <div className="pl-center" ref={centerRef}>
        <div className="pl-word" aria-hidden="true">
          <span className="pl-outline" ref={outlineRef}>
            {NAME}
          </span>
          <span className="pl-solid" ref={solidRef}>
            {NAME}
          </span>
        </div>

        <div className="pl-sub" ref={subRef} aria-hidden="true">
          <span>{ROLE}</span>
          <i className="pl-line" ref={lineRef} />
        </div>
      </div>

      
    </div>
  );
}
