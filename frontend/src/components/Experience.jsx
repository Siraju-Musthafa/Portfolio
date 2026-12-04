import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "../styles/Experience.css";

gsap.registerPlugin(ScrollTrigger);

/* Change to your Django address (or set VITE_API_URL in .env) */
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const getImageUrl = (path) => {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
};

/* Per-card variety: vertical offset, tilt, size, parallax depth */
const OFFSETS = [4, 26, 0, 22, 8, 28]; // svh
const ROTS = [-5, 4, -3, 5, -4, 3]; // deg
const SCALES = [1, 0.9, 1.04, 0.92, 1, 0.9];
const DEPTH = [0, 0.16, -0.1, 0.12, -0.06, 0.14]; // parallax factor

const monthYear = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "";

const yearOf = (d) => (d ? new Date(d).getFullYear() : "");

const initialsOf = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export default function Experience({ experiences = [] }) {
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const [active, setActive] = useState(1);

  const total = experiences.length;

  /* ---------- Pinned horizontal scroll + parallax + scroll tilt ---------- */
  useLayoutEffect(() => {
    if (!total) return;

    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const isMobile = window.matchMedia("(max-width: 700px)").matches;
      const getDist = () => Math.max(track.scrollWidth - window.innerWidth, 0);

      const slots = gsap.utils.toArray(".ex-slot", track);
      const vels = slots.map((s) => s.querySelector(".ex-vel"));

      gsap.set(vels, { transformPerspective: 1100 });

      const velTo = vels.map((el) =>
        gsap.quickTo(el, "rotationY", { duration: 0.7, ease: "power3.out" }),
      );

      let timer;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () =>
            `+=${Math.max(getDist() * (isMobile ? 1.5 : 1.1), window.innerHeight * 0.8)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActive(
              Math.min(total, Math.round(self.progress * (total - 1)) + 1),
            );

            // cards swing in 3D with scroll speed
            const v = gsap.utils.clamp(-30, 30, self.getVelocity() / -90);
            velTo.forEach((fn) => fn(v));

            clearTimeout(timer);
            timer = setTimeout(() => velTo.forEach((fn) => fn(0)), 120);
          },
        },
      });

      // 1) the whole row moves sideways
      tl.to(track, { x: () => -getDist() }, 0);

      // 2) each card gets its own parallax speed
      slots.forEach((slot, i) => {
        const depth = slot.querySelector(".ex-depth");
        const k = DEPTH[i % DEPTH.length] * (isMobile ? 0.2 : 1);
        tl.fromTo(depth, { x: 0 }, { x: () => getDist() * k }, 0);
      });

      // 3) ghost heading drifts, progress bar fills
      tl.to(stage.querySelector(".ex-ghost"), { x: "-10vw" }, 0);
      tl.fromTo(
        stage.querySelector(".ex-progress-bar"),
        { scaleX: 0 },
        { scaleX: 1 },
        0,
      );

      return () => clearTimeout(timer);
    });

    return () => mm.revert();
  }, [experiences, total]);

  /* ---------- Mouse 3D tilt on each card ---------- */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !total) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const slots = Array.from(stage.querySelectorAll(".ex-slot"));

    const cleanups = slots.map((slot) => {
      const hit = slot.querySelector(".ex-vel");
      const el = slot.querySelector(".ex-tilt");
      if (!hit || !el) return () => {};

      gsap.set(el, { transformPerspective: 900 });

      const rx = gsap.quickTo(el, "rotationX", {
        duration: 0.5,
        ease: "power3.out",
      });
      const ry = gsap.quickTo(el, "rotationY", {
        duration: 0.5,
        ease: "power3.out",
      });

      const onMove = (e) => {
        const r = hit.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;

        ry(nx * 24);
        rx(-ny * 24);

        el.style.setProperty("--mx", `${(nx + 0.5) * 100}%`);
        el.style.setProperty("--my", `${(ny + 0.5) * 100}%`);
      };

      const onLeave = () => {
        rx(0);
        ry(0);
      };

      hit.addEventListener("pointermove", onMove);
      hit.addEventListener("pointerleave", onLeave);

      return () => {
        hit.removeEventListener("pointermove", onMove);
        hit.removeEventListener("pointerleave", onLeave);
      };
    });

    return () => cleanups.forEach((fn) => fn());
  }, [experiences, total]);

  /* ---------- Empty state ---------- */
  if (!total) {
    return (
      <section className="experience-section" id="experience">
        <p className="ex-empty">
          Experience will appear here once it is added.
        </p>
      </section>
    );
  }

  return (
    <section
      className="experience-section"
      id="experience"
      style={{ "--ex-n": total }}
    >
      <div className="ex-stage" ref={stageRef}>
        {/* Ghost heading */}
        <h2 className="ex-ghost" aria-label="Experience">
          Experience
        </h2>

        {/* Horizontal track */}
        <div className="ex-track" ref={trackRef}>
          {experiences.map((item, i) => {
            const n = i % OFFSETS.length;
            const number = String(i + 1).padStart(2, "0");

            const current = item.currently_working || !item.end_date;
            const startYear = yearOf(item.start_date);
            const endYear = current ? "NOW" : yearOf(item.end_date);

            const range = `${monthYear(item.start_date)} — ${
              current ? "Present" : monthYear(item.end_date)
            }`;

            const logo = getImageUrl(item.company_logo);

            const meta = [item.employment_type, item.location]
              .filter(Boolean)
              .join(" · ");

            return (
              <div
                className="ex-slot"
                key={item.id}
                style={{
                  "--ty": `${OFFSETS[n]}svh`,
                  "--rot": `${ROTS[n]}deg`,
                  "--s": SCALES[n],
                }}
              >
                {/* Faint year behind the card */}
                <span className="ex-year" aria-hidden="true">
                  {startYear}
                </span>

                <div className="ex-depth">
                  <div className="ex-vel">
                    <div className="ex-tilt">
                      <article
                        className="ex-card"
                        tabIndex={0}
                        aria-label={`${item.job_title} at ${item.company_name}`}
                      >
                        <div className="ex-frame">
                          <div className="ex-face">
                            <div className="ex-face-top">
                              <span>{number}</span>
                              <span>{current ? "● CURRENT" : endYear}</span>
                            </div>

                            <div className="ex-face-mid">
                              {logo ? (
                                <span className="ex-logo">
                                  <img
                                    src={logo}
                                    alt=""
                                    loading="lazy"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />
                                </span>
                              ) : (
                                <span className="ex-initials">
                                  {initialsOf(item.company_name)}
                                </span>
                              )}
                            </div>

                            <div className="ex-face-bottom">
                              <strong>{item.job_title}</strong>
                              <span>{range}</span>
                            </div>

                            {/* Description slides up on hover / focus */}
                            <div className="ex-desc">
                              <em>ABOUT THE ROLE</em>
                              <p>{item.description}</p>
                            </div>

                            <span className="ex-glare" />
                          </div>
                        </div>
                      </article>
                    </div>
                  </div>

                  {/* Caption under the card */}
                  <div className="ex-caption">
                    <strong>{item.company_name}</strong>
                    {meta && <span>{meta}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom: counter + progress */}
        

        <div className="ex-grain" aria-hidden="true" />
      </div>
    </section>
  );
}
