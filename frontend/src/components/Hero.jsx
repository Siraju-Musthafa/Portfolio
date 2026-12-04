import { useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import "../styles/Hero.css";

const TITLE = "PORTFOLIO";

export default function Hero() {
  const heroRef = useRef(null);
  const lettersRef = useRef([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const letters = lettersRef.current.filter(Boolean);

      // Initial letter appearance
      gsap.set(letters, {
        color: "#484b42",
        textShadow: "0 0 0px transparent",
      });

      // Main entrance animation
      const intro = gsap.timeline();

      intro
        .from(".hero-portfolio-title", {
          y: 70,
          opacity: 0,
          scale: 0.92,
          duration: 1.2,
          ease: "power4.out",
        })
        .from(
          ".hero-person",
          {
            y: 100,
            opacity: 0,
            duration: 1.3,
            ease: "power3.out",
          },
          "-=0.7",
        )
        .from(
          ".hero-side-content",
          {
            y: 30,
            opacity: 0,
            stagger: 0.2,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.7",
        );

      // ==================================
      // REPEATING LETTER HIGHLIGHT EFFECT
      // ==================================

      const highlightTimeline = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.4,
        delay: 1.5,
      });

      letters.forEach((letter, index) => {
        const position = index * 0.18;

        // Highlight current letter
        highlightTimeline.to(
          letter,
          {
            color: "#edffae",
            textShadow: `
              0 0 5px rgba(220,255,120,0.9),
              0 0 15px rgba(220,255,100,0.85),
              0 0 35px rgba(220,255,100,0.55),
              0 0 60px rgba(220,255,100,0.25)
            `,
            duration: 0.22,
            ease: "power2.out",
          },
          position,
        );

        // Return letter to its dark state
        highlightTimeline.to(
          letter,
          {
            color: "#484b42",
            textShadow: "0 0 0px transparent",
            duration: 0.4,
            ease: "power2.inOut",
          },
          position + 0.42,
        );
      });

      // Subtle continuous portrait movement
      gsap.to(".hero-person-image", {
        y: -8,
        duration: 2.5,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="hero-section" id="home" ref={heroRef}>
      {/* Background effects */}
      <div className="hero-bg-glow"></div>
      <div className="hero-noise"></div>

      {/* Top navigation */}
      <div className="hero-topbar">
        {/* Keep empty if your separate Navbar handles navigation */}
      </div>

      {/* Animated portfolio heading */}
      <div className="hero-title-wrapper">
        <h1 className="hero-portfolio-title" aria-label="Portfolio">
          {TITLE.split("").map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className="hero-title-letter"
              ref={(element) => {
                lettersRef.current[index] = element;
              }}
              aria-hidden="true"
            >
              {letter}
            </span>
          ))}
          <span className="hero-title-dot">.</span>
        </h1>
      </div>

      {/* Portrait */}
      <div className="hero-person">
        <div className="hero-person-glow"></div>

        <img
          src="/images/siraj.png"
          alt="Portrait of the portfolio owner"
          className="hero-person-image"
        />
      </div>

      {/* Left content */}
      <div className="hero-side-content hero-left-content">
        <span className="hero-small-label">HELLO, I'M</span>

        <h2>
          SIRAJUL
          <br />
          MUSTHAFA.
        </h2>

        <p className="hero-role">Full Stack Developer</p>

        <a href="#about" className="hero-discover">
          DISCOVER MORE
          <ArrowDown size={14} />
        </a>
      </div>

      {/* Right content */}
      <div className="hero-side-content hero-right-content">
        <span className="hero-available">
          <span></span>
          AVAILABLE FOR OPPORTUNITIES
        </span>

        <h3>
          LET'S BUILD
          <br />
          SOMETHING
          <br />
          GREAT.
        </h3>

        <a href="#contact" className="hero-contact">
          CONTACT ME
          <ArrowUpRight size={17} />
        </a>
      </div>
    </section>
  );
}
