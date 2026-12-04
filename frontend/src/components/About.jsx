import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../styles/About.css";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const label = section.querySelector(".about-section-label");
      const title = section.querySelector(".about-heading");
      const image = section.querySelector(".about-image-card");
      const card = section.querySelector(".about-glass-card");

      const paragraphs = gsap.utils.toArray(
        ".about-description, .about-highlight, .about-card-footer",
        section,
      );

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },
      });

      timeline
        .from(label, {
          y: 15,
          opacity: 0,
          duration: 0.5,
        })
        .from(
          title,
          {
            y: 45,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.2",
        )
        .from(
          image,
          {
            x: -60,
            opacity: 0,
            scale: 0.96,
            duration: 1,
            ease: "power3.out",
          },
          "-=0.35",
        )
        .from(
          card,
          {
            x: 60,
            opacity: 0,
            y: 20,
            duration: 1,
            ease: "power3.out",
          },
          "-=0.7",
        )
        .from(
          paragraphs,
          {
            y: 18,
            opacity: 0,
            stagger: 0.12,
            duration: 0.6,
            ease: "power2.out",
          },
          "-=0.45",
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section className="about-section" id="about" ref={sectionRef}>
      <div className="about-container">
        <div className="about-layout">
          {/* LEFT COLUMN - PORTRAIT */}
          <div className="about-image-column">
            <div className="about-image-card">
              <img
                src="/images/about-me.png"
                alt="Portrait of Sirajul Musthafa"
                className="about-profile-image"
              />

              <div className="about-image-caption">
                <span>GET TO KNOW ME</span>
                <span>FULL STACK DEVELOPER ↗</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - TITLE + INTRO CARD */}
          <div className="about-right-column">
            {/* INTRO HEADING ABOVE THE CARD */}
            <div className="about-heading-wrap">
          

              <h2 className="about-heading">
                Intro<span>.</span>
              </h2>
            </div>

            {/* INTRODUCTION CARD */}
            <div className="about-glass-card">
             

              <div className="about-copy">
                <p className="about-description">
                  Hey, I'm <strong>Sirajul Musthafa</strong>, a Full Stack
                  Developer passionate about building modern, scalable, and
                  meaningful digital experiences.
                </p>

                <p className="about-description">
                  I work across the development stack — from creating responsive
                  interfaces with <strong>React.js</strong> to developing
                  powerful backend applications using
                  <strong> Python and Django</strong>.
                </p>

                <p className="about-description">
                  My focus is on writing clean code, building reliable REST
                  APIs, integrating databases, and transforming ideas into
                  functional web applications.
                </p>

                <div className="about-highlight">
                  <span className="about-highlight-label">CURRENTLY</span>

                  <p>
                    Working at <strong>Vynzora Private Limited</strong>,
                    contributing to application development using Django and
                    React.
                  </p>
                </div>

                <div className="about-highlight">
                  <span className="about-highlight-label">MY APPROACH</span>

                  <p>
                    Clean development. Thoughtful design. Continuous learning.
                    Building things that make a difference.
                  </p>
                </div>
              </div>

              <div className="about-card-footer">
                <span>LET'S CREATE SOMETHING GREAT</span>

                <a href="#contact" className="about-cta">
                  START A PROJECT
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// import { useLayoutEffect, useRef } from "react";
// import { ArrowUpRight } from "lucide-react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import "../styles/About.css";

// gsap.registerPlugin(ScrollTrigger);

// export default function About() {
//   const sectionRef = useRef(null);

//   useLayoutEffect(() => {
//     const ctx = gsap.context(() => {
//       const title = sectionRef.current.querySelector(".about-heading");
//       const image = sectionRef.current.querySelector(".about-image-card");
//       const content = sectionRef.current.querySelector(".about-glass-card");
//       const paragraphs = gsap.utils.toArray(
//         ".about-description, .about-highlight, .about-cta",
//         sectionRef.current,
//       );

//       const timeline = gsap.timeline({
//         scrollTrigger: {
//           trigger: sectionRef.current,
//           start: "top 75%",
//           once: true,
//         },
//       });

//       timeline
//         .from(title, {
//           y: 50,
//           opacity: 0,
//           duration: 0.9,
//           ease: "power3.out",
//         })
//         .from(
//           image,
//           {
//             x: -60,
//             opacity: 0,
//             scale: 0.95,
//             duration: 1,
//             ease: "power3.out",
//           },
//           "-=0.45",
//         )
//         .from(
//           content,
//           {
//             x: 60,
//             opacity: 0,
//             y: 20,
//             duration: 1,
//             ease: "power3.out",
//           },
//           "-=0.7",
//         )
//         .from(
//           paragraphs,
//           {
//             y: 20,
//             opacity: 0,
//             stagger: 0.15,
//             duration: 0.65,
//             ease: "power2.out",
//           },
//           "-=0.5",
//         );
//     }, sectionRef);

//     return () => ctx.revert();
//   }, []);

//   return (
//     <section className="about-section" id="about" ref={sectionRef}>
//       <div className="about-container">
//         {/* Heading */}
//         <div className="about-heading-wrap">
//           <span className="about-section-label">01 / ABOUT ME</span>
//           <h2 className="about-heading">
//             Intro<span>.</span>
//           </h2>
//         </div>

//         {/* Main content */}
//         <div className="about-layout">
//           {/* Left portrait */}
//           <div className="about-image-card">
//             <img
//               src="/images/about-me.png"
//               alt="Portrait of Sirajul Musthafa"
//               className="about-profile-image"
//             />

//             <div className="about-image-caption">
//               <span>GET TO KNOW ME</span>
//               <span>FULL STACK DEVELOPER ↗</span>
//             </div>
//           </div>

//           {/* Right information card */}
//           <div className="about-glass-card">
//             <div className="about-card-top">
//               <span className="about-card-label">A LITTLE INTRODUCTION</span>
//               <span className="about-card-number">01 — 04</span>
//             </div>

//             <div className="about-copy">
//               <p className="about-description">
//                 Hey, I'm <strong>Sirajul Musthafa</strong>, a Full Stack
//                 Developer passionate about building modern, scalable, and
//                 meaningful digital experiences.
//               </p>

//               <p className="about-description">
//                 I work across the development stack — from creating responsive
//                 interfaces with <strong>React.js</strong> to developing powerful
//                 backend applications using
//                 <strong> Python and Django</strong>.
//               </p>

//               <p className="about-description">
//                 My focus is on writing clean code, building reliable REST APIs,
//                 integrating databases, and transforming ideas into functional
//                 web applications.
//               </p>

//               <div className="about-highlight">
//                 <span className="about-highlight-label">CURRENTLY</span>
//                 <p>
//                   Working at <strong>Vynzora Private Limited</strong>,
//                   contributing to application development using Django and
//                   React.
//                 </p>
//               </div>

//               <div className="about-highlight">
//                 <span className="about-highlight-label">MY APPROACH</span>
//                 <p>
//                   Clean development. Thoughtful design. Continuous learning.
//                   Building things that make a difference.
//                 </p>
//               </div>
//             </div>

//             <div className="about-card-footer">
//               <span>LET'S CREATE SOMETHING GREAT</span>

//               <a href="#contact" className="about-cta">
//                 START A PROJECT
//                 <ArrowUpRight size={17} />
//               </a>
//             </div>
//           </div>
//         </div>

//       </div>
//     </section>
//   );
// }
