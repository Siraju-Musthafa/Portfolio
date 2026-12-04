import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "../styles/ProjectSection.css";

gsap.registerPlugin(ScrollTrigger);

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const getMediaUrl = (path) => {
  if (!path || typeof path !== "string") return "";

  if (/^https?:\/\//i.test(path)) return path;

  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
};

const getCategory = (project) => {
  const category = project.category;

  if (typeof category === "string") return category;
  if (category && typeof category === "object") {
    return category.name || category.title || "Other";
  }

  return project.category_name || "Other";
};

const getTechnologies = (technologies) => {
  if (!technologies) return [];

  if (typeof technologies === "string") {
    return technologies
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 5);
  }

  if (Array.isArray(technologies)) {
    return technologies
      .map((item) =>
        typeof item === "string" ? item : item?.name || item?.title,
      )
      .filter(Boolean)
      .slice(0, 5);
  }

  return [];
};

const ProjectSection = ({ projects = [] }) => {
  const sectionRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("All");

  // Build category filters from the projects returned by Django.
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(projects.map(getCategory).filter((item) => item !== "Other")),
    ];

    return ["All", ...uniqueCategories];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;

    return projects.filter((project) => getCategory(project) === activeFilter);
  }, [projects, activeFilter]);

  // Animate the heading and each project row as they enter the viewport.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(".pw-heading, .pw-intro, .pw-filters", {
        y: 35,
        opacity: 0,
        duration: 0.85,
        stagger: 0.13,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          once: true,
        },
      });

      const rows = gsap.utils.toArray(".pw-project");

      rows.forEach((row) => {
        gsap.from(row.querySelectorAll(".pw-animate"), {
          y: 35,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: row,
            start: "top 82%",
            once: true,
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, [filteredProjects]);

  // Play project videos only while their project rows are visible.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const videos = section.querySelectorAll(".pw-video");

    if (!("IntersectionObserver" in window)) {
      videos.forEach((video) => video.play().catch(() => {}));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;

          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.25 },
    );

    videos.forEach((video) => observer.observe(video));

    return () => observer.disconnect();
  }, [filteredProjects]);

  return (
    <section className="projects-section" id="projects" ref={sectionRef}>
      <div className="pw-container">
        {/* Section heading and introduction */}
        <div className="pw-header">
          <div className="pw-heading">
           
            <h2>
              SELECTED
              <br />
              WORK<span>.</span>
            </h2>
          </div>

          <p className="pw-intro">
            A collection of projects built with creativity and purpose — from
            full-stack web applications to thoughtful digital experiences. Each
            project reflects my approach to clean development, practical
            solutions, and user-focused design.
          </p>
        </div>

        {/* Category filters */}
        {categories.length > 1 && (
          <div className="pw-filters" aria-label="Filter projects">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={`pw-filter ${
                  activeFilter === category ? "is-active" : ""
                }`}
                onClick={() => setActiveFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Project list */}
        <div className="pw-list">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project, index) => {
              const number = String(index + 1).padStart(2, "0");

              // Supports common Django serializer field names.
              const videoPath =
                project.preview_video ||
                project.video ||
                project.video_url ||
                project.project_video;

              const imagePath =
                project.thumbnail || project.banner_image || project.image;

              const videoUrl = getMediaUrl(videoPath);
              const imageUrl = getMediaUrl(imagePath);
              const technologies = getTechnologies(
                project.technologies || project.tech_stack || project.tags,
              );

              const projectUrl = project.slug
                ? `/projects/${project.slug}`
                : "/projects";

              return (
                <article
                  className={`pw-project ${
                    index % 2 !== 0 ? "pw-project--reverse" : ""
                  }`}
                  key={project.id || project.slug || index}
                >
                  {/* Project media */}
                  <div className="pw-media pw-animate">
                    <Link
                      to={projectUrl}
                      className="pw-media-link"
                      aria-label={`View ${project.title}`}
                    >
                      {videoUrl ? (
                        <video
                          className="pw-video"
                          src={videoUrl}
                          poster={imageUrl || undefined}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="metadata"
                        />
                      ) : imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`${project.title} preview`}
                          loading="lazy"
                        />
                      ) : (
                        <div className="pw-media-placeholder">
                          <Play size={28} />
                          <span>PROJECT PREVIEW</span>
                        </div>
                      )}

                      <span className="pw-media-label">
                        {videoUrl ? "VIDEO PREVIEW" : "PROJECT PREVIEW"}
                      </span>

                      <span className="pw-media-arrow">
                        <ArrowUpRight size={21} />
                      </span>
                    </Link>
                  </div>

                  {/* Project information */}
                  <div className="pw-details">
                    <div className="pw-project-meta pw-animate">
                      <span className="pw-project-number">{number} /</span>
                      <span>{getCategory(project)}</span>
                      {project.status && (
                        <span className="pw-status">{project.status}</span>
                      )}
                    </div>

                    <h3 className="pw-project-title pw-animate">
                      {project.title}
                    </h3>

                    {project.short_description && (
                      <p className="pw-project-description pw-animate">
                        {project.short_description}
                      </p>
                    )}

                    <div className="pw-project-actions pw-animate">
                      <Link to={projectUrl} className="pw-view-button">
                        VIEW PROJECT
                        <ArrowUpRight size={17} />
                      </Link>

                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pw-live-link"
                        >
                          LIVE WEBSITE
                          <ArrowUpRight size={15} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="pw-empty">
              {projects.length
                ? "No projects found in this category."
                : "Projects will appear here soon."}
            </p>
          )}
        </div>

        {/* Bottom link */}
        {projects.length > 0 && (
          <div className="pw-footer">
            <Link to="/projects" className="pw-all-button">
              EXPLORE ALL PROJECTS
              <ArrowUpRight size={18} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectSection;

// import { useLayoutEffect, useEffect, useRef, useState } from "react";
// import { Link } from "react-router-dom";
// import { ArrowRight, ArrowUpRight } from "lucide-react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";

// import "../styles/ProjectSection.css";

// gsap.registerPlugin(ScrollTrigger);

// /* Change to your Django address (or set VITE_API_URL in .env) */
// const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// const getImageUrl = (path) => {
//   if (!path) return null;
//   if (/^https?:\/\//.test(path)) return path;
//   return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
// };

// const STATUS_LABELS = {
//   completed: "Completed",
//   ongoing: "Ongoing",
//   planned: "Planned",
// };

// const techNames = (technologies = []) =>
//   technologies
//     .map((t) => (typeof t === "string" ? t : t?.name))
//     .filter(Boolean)
//     .slice(0, 5)
//     .join(" · ");

// /* Image links to the live site if there is one, otherwise the detail page */
// const MediaLink = ({ project, children }) =>
//   project.live_url ? (
//     <a
//       href={project.live_url}
//       target="_blank"
//       rel="noopener noreferrer"
//       className="pp-media"
//       aria-label={`Open ${project.title}`}
//     >
//       {children}
//     </a>
//   ) : (
//     <Link
//       to={`/projects/${project.slug}`}
//       className="pp-media"
//       aria-label={`View ${project.title}`}
//     >
//       {children}
//     </Link>
//   );

// const ProjectSection = ({ projects = [] }) => {
//   const sectionRef = useRef(null);
//   const stageRef = useRef(null);
//   const cursorRef = useRef(null);
//   const [active, setActive] = useState(0); // 0 = intro, 1..n = projects

//   const total = projects.length + 1; // intro + projects

//   /* ---------- Pinned stacking animation ---------- */
//   useLayoutEffect(() => {
//     if (!projects.length) return;

//     const stage = stageRef.current;
//     if (!stage) return;

//     const mm = gsap.matchMedia();

//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const panels = gsap.utils.toArray(".pp-panel", stage);

//       // Intro text enters when the section comes into view
//       gsap.from(stage.querySelectorAll(".pp-intro .pp-reveal"), {
//         y: 50,
//         opacity: 0,
//         duration: 1,
//         stagger: 0.12,
//         ease: "power3.out",
//         scrollTrigger: {
//           trigger: stage,
//           start: "top 80%",
//           once: true,
//         },
//       });

//       const tl = gsap.timeline({
//         defaults: { ease: "none" },
//         scrollTrigger: {
//           trigger: stage,
//           start: "top top",
//           end: () => `+=${window.innerHeight * (total - 1)}`,
//           pin: true,
//           pinSpacing: true,
//           scrub: 0.6,
//           anticipatePin: 1,
//           invalidateOnRefresh: true,
//           snap: {
//             snapTo: 1 / (total - 1), // remove this block to disable snapping
//             duration: { min: 0.2, max: 0.6 },
//             ease: "power1.inOut",
//           },
//           onUpdate: (self) => {
//             setActive(Math.round(self.progress * (total - 1)));
//           },
//         },
//       });

//       panels.forEach((panel, i) => {
//         if (i === 0) return;

//         const prev = panels[i - 1];

//         // new panel slides up over the previous one
//         tl.fromTo(panel, { yPercent: 100 }, { yPercent: 0 }, i - 1);

//         // previous panel shrinks and dims
//         tl.to(prev.querySelector(".pp-inner"), { scale: 0.93 }, i - 1);
//         tl.to(prev.querySelector(".pp-dim"), { opacity: 0.6 }, i - 1);

//         // new panel content fades up
//         tl.fromTo(
//           panel.querySelectorAll(".pp-reveal"),
//           { y: 60, opacity: 0 },
//           {
//             y: 0,
//             opacity: 1,
//             duration: 0.4,
//             stagger: 0.04,
//             ease: "power2.out",
//           },
//           i - 1 + 0.3,
//         );
//       });
//     });

//     return () => mm.revert();
//   }, [projects, total]);

//   /* ---------- "View" cursor bubble over images ---------- */
//   useEffect(() => {
//     const section = sectionRef.current;
//     const cursor = cursorRef.current;
//     if (!section || !cursor) return;
//     if (window.matchMedia("(hover: none)").matches) return;

//     const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
//     const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });

//     let visible = false;

//     const setVisible = (v) => {
//       if (v === visible) return;
//       visible = v;
//       gsap.to(cursor, {
//         scale: v ? 1 : 0,
//         opacity: v ? 1 : 0,
//         duration: 0.25,
//         ease: v ? "power3.out" : "power3.in",
//       });
//     };

//     const onMove = (e) => {
//       xTo(e.clientX);
//       yTo(e.clientY);
//       setVisible(!!e.target.closest?.(".pp-media"));
//     };
//     const onLeave = () => setVisible(false);

//     section.addEventListener("mousemove", onMove);
//     section.addEventListener("mouseleave", onLeave);

//     return () => {
//       section.removeEventListener("mousemove", onMove);
//       section.removeEventListener("mouseleave", onLeave);
//     };
//   }, [projects]);

//   /* ---------- Empty state ---------- */
//   if (!projects.length) {
//     return (
//       <section className="projects-section" id="projects">
//         <p className="pp-empty">Projects will appear here soon.</p>
//       </section>
//     );
//   }

//   return (
//     <section className="projects-section" id="projects" ref={sectionRef}>
//       <div className="pp-stage" ref={stageRef}>
//         {/* ---------- Intro panel ---------- */}
//         <div className="pp-panel pp-panel--dark pp-intro" style={{ zIndex: 1 }}>
//           <div className="pp-inner pp-intro-inner">
//             <p className="pp-intro-eyebrow pp-reveal">[ MY WORK ]</p>

//             <h2 className="pp-intro-title pp-reveal">
//               Selected projects, <em>built to be used.</em>
//             </h2>

//             <div className="pp-intro-scroll pp-reveal">
//               <span>THE PROJECTS</span>
//               <i />
//             </div>
//           </div>
//           <div className="pp-dim" />
//         </div>

//         {/* ---------- Project panels ---------- */}
//         {projects.map((project, index) => {
//           const number = String(index + 1).padStart(2, "0");
//           const theme = index % 2 === 0 ? "light" : "dark";

//           const imageSrc = getImageUrl(
//             project.thumbnail ||
//               project.banner_image ||
//               project.images?.[0]?.image,
//           );

//           const tech = techNames(project.technologies);

//           return (
//             <div
//               className={`pp-panel pp-panel--${theme}`}
//               key={project.id}
//               style={{ zIndex: index + 2 }}
//             >
//               <div className="pp-inner">
//                 {/* Giant faded number */}
//                 <span className="pp-bignum" aria-hidden="true">
//                   {number}
//                 </span>

//                 {/* Top bar */}
//                 <div className="pp-topbar pp-reveal">
//                   <span>
//                     <b>{number}</b> / PROJECT
//                   </span>
//                   <span>{STATUS_LABELS[project.status] || "Project"}</span>
//                 </div>

//                 <div className="pp-body">
//                   {/* Text */}
//                   <div className="pp-text">
//                     {tech && <p className="pp-tech pp-reveal">{tech}</p>}

//                     <h3 className="pp-title pp-reveal">{project.title}</h3>

//                     {project.short_description && (
//                       <p className="pp-desc pp-reveal">
//                         {project.short_description}
//                       </p>
//                     )}

//                     <Link
//                       to={`/projects/${project.slug}`}
//                       className="pp-link pp-reveal"
//                     >
//                       <span>VIEW THE PROJECT</span>
//                       <span className="pp-link-circle">
//                         <ArrowRight size={16} />
//                       </span>
//                     </Link>
//                   </div>

//                   {/* Image */}
//                   <div className="pp-reveal pp-media-wrap">
//                     <MediaLink project={project}>
//                       {imageSrc ? (
//                         <img
//                           src={imageSrc}
//                           alt={project.title}
//                           loading={index === 0 ? "eager" : "lazy"}
//                           onError={(e) => {
//                             console.error("Image failed to load:", imageSrc);
//                             e.currentTarget.style.display = "none";
//                           }}
//                         />
//                       ) : null}
//                     </MediaLink>
//                   </div>
//                 </div>
//               </div>

//               <div className="pp-dim" />
//             </div>
//           );
//         })}

//         {/* ---------- Side index ---------- */}
//         <ul className="pp-index" aria-hidden="true">
//           {projects.map((project, i) => (
//             <li
//               key={project.id}
//               className={active === i + 1 ? "is-active" : ""}
//             >
//               <i />
//               <span>{String(i + 1).padStart(2, "0")}</span>
//             </li>
//           ))}
//         </ul>
//       </div>

//       {/* View all button (after the pinned part) */}
//       <div className="pp-footer">
//         <Link to="/projects" className="pp-all-button">
//           <span>VIEW ALL PROJECTS</span>
//           <ArrowUpRight size={20} />
//         </Link>
//       </div>

//       {/* Cursor bubble */}
//       <div className="pp-cursor" ref={cursorRef} aria-hidden="true">
//         View
//       </div>
//     </section>
//   );
// };

// export default ProjectSection;
