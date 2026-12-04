import { useEffect, useRef } from "react";
import gsap from "gsap";
import "../styles/CustomCursor.css";

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    // Custom cursor is only for devices with a real mouse.
    const canUseMouse = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;

    if (!canUseMouse) return;

    const cursor = cursorRef.current;
    const dot = dotRef.current;

    if (!cursor || !dot) return;

    const moveX = gsap.quickTo(cursor, "x", {
      duration: 0.35,
      ease: "power3.out",
    });

    const moveY = gsap.quickTo(cursor, "y", {
      duration: 0.35,
      ease: "power3.out",
    });

    const dotX = gsap.quickTo(dot, "x", {
      duration: 0.12,
      ease: "power2.out",
    });

    const dotY = gsap.quickTo(dot, "y", {
      duration: 0.12,
      ease: "power2.out",
    });

    const handleMouseMove = (event) => {
      moveX(event.clientX);
      moveY(event.clientY);

      dotX(event.clientX);
      dotY(event.clientY);

      cursor.classList.add("cursor-visible");
      dot.classList.add("cursor-visible");
    };

    const handleMouseOver = (event) => {
      const target = event.target.closest(
        "a, button, input, textarea, select, [role='button'], .project-card, .skills-item",
      );

      cursor.classList.toggle("cursor-hover", Boolean(target));
    };

    const handleMouseDown = () => {
      cursor.classList.add("cursor-click");
    };

    const handleMouseUp = () => {
      cursor.classList.remove("cursor-click");
    };

    const handleMouseLeave = () => {
      cursor.classList.remove("cursor-visible");
      dot.classList.remove("cursor-visible");
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseover", handleMouseOver);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <>
      <div className="custom-cursor" ref={cursorRef}></div>
      <div className="custom-cursor-dot" ref={dotRef}></div>
    </>
  );
}
