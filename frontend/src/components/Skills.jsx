import { useEffect, useRef, useState } from "react";
import "../styles/Skills.css";

/* ============ LOGOS ============
   Every image in src/assets/tech/ is picked up automatically. */
const logoFiles = import.meta.glob(
  "../assets/tech/*.{svg,png,jpg,jpeg,webp,avif}",
  { eager: true, import: "default" },
);

/* Order of the logos (file names without extension, lower case).
   Anything not in this list goes at the end, in alphabetical order. */
const ORDER = [
  "angular",
  "vue",
  "react",
  "nextjs",
  "nuxt",
  "gatsby",
  "typescript",
  "redux",
  "sass",
  "apollo",
  "rxjs",
  "webpack",
  "nodejs",
  "php",
  "ionic",
  "laravel",
];

/* Nice names for the hover tooltip and screen readers */
const LABELS = {
  angular: "Angular",
  vue: "Vue",
  react: "React",
  nextjs: "Next.js",
  nuxt: "Nuxt",
  gatsby: "Gatsby",
  typescript: "TypeScript",
  redux: "Redux",
  sass: "Sass",
  apollo: "Apollo",
  rxjs: "RxJS",
  webpack: "Webpack",
  nodejs: "Node.js",
  php: "PHP",
  ionic: "Ionic",
  laravel: "Laravel",
};

const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

const LOGOS = Object.entries(logoFiles)
  .map(([path, url]) => {
    const file = path
      .split("/")
      .pop()
      .replace(/\.[^.]+$/, "");
    const key = normalize(file);

    return {
      key,
      url,
      name:
        LABELS[key] ||
        file.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    };
  })
  .sort((a, b) => {
    const ia = ORDER.indexOf(a.key);
    const ib = ORDER.indexOf(b.key);

    if (ia === -1 && ib === -1) return a.name.localeCompare(b.name);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

/* mono = true turns the logos grey, and they get their colour back on hover */
function TechMarquee({ mono = false }) {
  if (!LOGOS.length) {
    // while developing, remind where to put the images
    return import.meta.env.DEV ? (
      <p className="sk-hint">
        Add logo images (svg / png / webp) to <code>src/assets/tech/</code> to
        show the moving strip here.
      </p>
    ) : null;
  }

  // make sure one half is always wider than the screen, even with few logos
  const repeat = Math.max(1, Math.ceil(10 / LOGOS.length));
  const half = Array.from({ length: repeat }).flatMap(() => LOGOS);

  return (
    <div className="sk-wrap">
      <div
        className={`sk-marquee ${mono ? "sk-marquee--mono" : ""}`}
        aria-label="Technologies I work with"
      >
        <p className="sk-label">
          <i aria-hidden="true">✱</i>
          TECHNOLOGIES I WORK WITH
        </p>

        <div className="sk-viewport">
          {/* two identical halves, so the loop never jumps */}
          <div
            className="sk-track"
            style={{ "--sk-duration": `${half.length * 3.2}s` }}
          >
            {[0, 1].map((copy) => (
              <ul className="sk-half" key={copy} aria-hidden={copy === 1}>
                {half.map((logo, i) => (
                  <li
                    className="sk-logo"
                    key={`${logo.key}-${i}`}
                    title={logo.name}
                  >
                    <img
                      src={logo.url}
                      alt={copy === 1 || i >= LOGOS.length ? "" : logo.name}
                      decoding="async"
                      draggable="false"
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Skills({ skills = [] }) {
  const [active, setActive] = useState(0);
  const sectionRef = useRef(null);
  const itemRefs = useRef([]);

  // Highlight the skill closest to the centre of the screen while scrolling
  useEffect(() => {
    if (!skills.length) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      const centre = window.innerHeight / 2;
      let closest = 0;
      let min = Infinity;

      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const distance = Math.abs(r.top + r.height / 2 - centre);
        if (distance < min) {
          min = distance;
          closest = i;
        }
      });

      setActive(closest);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [skills.length]);

  return (
    <section className="skills-section" id="skills" ref={sectionRef}>
      <div className="skills-top">
        <p className="skills-label">MY SKILLS</p>
        <p className="skills-count">
          {String(skills.length).padStart(2, "0")} TECHNOLOGIES
        </p>
      </div>

      {skills.length > 0 ? (
        <ul className="skills-list">
          {skills.map((skill, index) => (
            <li
              key={skill.id}
              ref={(el) => (itemRefs.current[index] = el)}
              className={`skills-item ${active === index ? "is-active" : ""}`}
              onMouseEnter={() => setActive(index)}
            >
              <span className="skills-item-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="skills-item-name">{skill.name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="skills-empty">
          Skills will appear here once they are added.
        </p>
      )}

      {/* Moving technology logos */}
      <TechMarquee />
    </section>
  );
}
