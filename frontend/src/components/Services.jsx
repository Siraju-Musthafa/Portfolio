import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "../styles/Services.css";

gsap.registerPlugin(ScrollTrigger);

const NUMBER_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];

/* Tags for the small marquee:
   1) service.tags  (comma separated string or array)
   2) lines / commas inside service.description
   3) short_description */
const getTags = (service) => {
  let raw = [];

  if (Array.isArray(service.tags)) {
    raw = service.tags;
  } else if (typeof service.tags === "string" && service.tags.trim()) {
    raw = service.tags.split(",");
  } else if (service.description) {
    raw = service.description.split(/[\n,•|;]+/);
  }

  const cleaned = raw
    .map((t) => String(t).trim())
    .filter((t) => t && t.length <= 28)
    .slice(0, 8);

  if (cleaned.length) return cleaned;
  if (service.short_description)
    return [service.short_description.slice(0, 70)];
  return [service.title];
};

/* How many title copies one half of the marquee needs to be wider than the screen */
const buildTitleHalf = (title) => {
  const per = Math.max(4, Math.ceil(22 / (title.length * 0.48 + 0.4)));
  const count = per % 2 === 0 ? per : per + 1; // even, so solid/outline alternate
  return Array.from({ length: count }, (_, i) => i);
};

const buildTagHalf = (tags) => {
  const width = tags.reduce((sum, t) => sum + t.length * 9 + 50, 0);
  const repeat = Math.max(1, Math.ceil(2800 / width));
  return Array.from({ length: repeat }).flatMap(() => tags);
};

export default function Services({ services = [] }) {
  const sectionRef = useRef(null);
  const lastPointer = useRef("mouse");
  const [activeId, setActiveId] = useState(null);

  const count = services.length;
  const countWord = NUMBER_WORDS[count] || String(count);

  /* ---------- Entrance animation ---------- */
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || !services.length) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from(".sv-head > *", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: ".sv-head", start: "top 85%", once: true },
      });

      gsap.from(".sv-row", {
        y: 50,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: ".sv-list", start: "top 88%", once: true },
      });
    }, section);

    return () => ctx.revert();
  }, [services]);

  /* ---------- Empty state ---------- */
  if (!services.length) {
    return (
      <section className="services-section" id="services">
        <p className="sv-empty">
          Services will appear here once they are added.
        </p>
      </section>
    );
  }

  return (
    <section className="services-section" id="services" ref={sectionRef}>
      {/* Header */}
      <div className="sv-head">
        <p className="sv-eyebrow">[ WHAT I DO ]</p>

        <h2 className="sv-heading">
          I work across <em>{countWord} services.</em>
        </h2>

        <p className="sv-hint">
          <span className="sv-hint-hover">
            Hover over each service to discover what is delivered there.
          </span>
          <span className="sv-hint-tap">
            Tap each service to discover what is delivered there.
          </span>
        </p>
      </div>

      {/* List */}
      <ul
        className={`sv-list ${activeId !== null ? "has-active" : ""}`}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setActiveId(null);
        }}
      >
        {services.map((service, index) => {
          const isActive = activeId === service.id;
          const number = String(index + 1).padStart(2, "0");
          const title = service.title;
          const tags = getTags(service);

          const titleHalf = buildTitleHalf(title);
          const tagHalf = buildTagHalf(tags);

          return (
            <li
              key={service.id}
              className={`sv-row ${isActive ? "is-active" : ""}`}
              tabIndex={0}
              aria-label={`${title}. ${service.short_description || ""}`}
              aria-expanded={isActive}
              onPointerDown={(e) => {
                lastPointer.current = e.pointerType;
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActiveId(service.id);
              }}
              onClick={() => {
                // touch / pen: tap toggles (mouse uses hover)
                if (lastPointer.current !== "mouse") {
                  setActiveId((current) =>
                    current === service.id ? null : service.id,
                  );
                }
              }}
              onFocus={(e) => {
                // keyboard focus only
                if (e.currentTarget.matches(":focus-visible")) {
                  setActiveId(service.id);
                }
              }}
              onBlur={() => setActiveId(null)}
            >
              <div className="sv-row-inner">
                <span className="sv-num">
                  <i />
                  {number}
                </span>

                <div className="sv-titlezone">
                  {/* Static title with outline copy */}
                  <h3 className="sv-title">
                    <span className="sv-title-solid">{title}</span>
                    <span className="sv-title-ghost" aria-hidden="true">
                      {title}
                    </span>
                  </h3>

                  {/* Hover marquee: solid / outline titles */}
                  <div className="sv-marquee" aria-hidden="true">
                    <div className="sv-track" style={{ "--sv-speed": "30s" }}>
                      {[0, 1].map((copy) => (
                        <div className="sv-half" key={copy}>
                          {titleHalf.map((i) => (
                            <span
                              key={i}
                              className={`sv-mq-item ${
                                i % 2 === 0 ? "is-solid" : "is-outline"
                              }`}
                            >
                              {title}
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tags marquee (opens under the title) */}
              <div className="sv-tagswrap" aria-hidden="true">
                <div className="sv-tagbar">
                  <div className="sv-tagbar-in">
                    <span className="sv-line" />

                    <div className="sv-track" style={{ "--sv-speed": "45s" }}>
                      {[0, 1].map((copy) => (
                        <div className="sv-half" key={copy}>
                          {tagHalf.map((tag, i) => (
                            <span className="sv-tag" key={`${tag}-${i}`}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
