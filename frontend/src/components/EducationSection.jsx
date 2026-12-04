import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "../styles/EducationSection.css";

gsap.registerPlugin(ScrollTrigger);

const educationDetails = [
  {
    number: "01",
    level: "POSTGRADUATE",
    degree: "Master of Computer Applications",
    institution: "Hemavati Nandan Bahuguna Garhwal Central University",
    location: "Uttarakhand, India",
  },
  {
    number: "02",
    level: "UNDERGRADUATE",
    degree: "BSc Computer Science",
    institution: "Calicut University",
    location: "Kerala, India",
  },
];

const EducationSection = () => {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(".edu-heading, .edu-university, .edu-label", {
        y: 35,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          once: true,
        },
      });

      gsap.from(".edu-item", {
        y: 45,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".edu-list",
          start: "top 82%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section className="education-section" id="education" ref={sectionRef}>
      <div className="edu-container">
        {/* Section heading */}
        <div className="edu-header">
          <div className="edu-heading">
            <span className="edu-label">[ EDUCATION & BACKGROUND ]</span>

            <h2>
              THE
              <br />
              JOURNEY<span>.</span>
            </h2>
          </div>

          <div className="edu-university">
            <span>ACADEMIC</span>
            <span>BACKGROUND</span>
            <span className="edu-university-mark">✳</span>
          </div>
        </div>

        {/* Education list */}
        <div className="edu-list">
          {educationDetails.map((item) => (
            <article className="edu-item" key={item.number}>
              <div className="edu-number">
                <span>{item.number}</span>
                <i />
              </div>

              <div className="edu-content">
                <span className="edu-level">{item.level}</span>

                <h3>{item.degree}</h3>

                <p className="edu-institution">{item.institution}</p>

                <p className="edu-location">{item.location}</p>
              </div>

              <div className="edu-action">
                <ArrowUpRight size={21} />
              </div>
            </article>
          ))}
        </div>

        {/* Bottom note */}
        <div className="edu-footer">
          <span>LEARNING IS A CONTINUOUS JOURNEY.</span>
          <span>EDUCATION / 01—02</span>
        </div>
      </div>
    </section>
  );
};

export default EducationSection;
