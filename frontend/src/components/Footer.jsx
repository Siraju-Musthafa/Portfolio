import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import "../styles/Footer.css";
import api from "../api/client";

/* ============ EDIT THESE ============ */
const BRAND = "SIRAJ"; // giant wordmark
const COPYRIGHT = "© 2026 SIRAJUL MUSTHAFA";

const CONTACT_EMAIL = "sirajulmusthafa786@gmail.com"; // used by the default "send" behaviour
const PHONE = "+91 9633390345";
const PHONE_HREF = "tel:+919633390345";

const SOCIALS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sirajul-musthafa/" },
  { label: "GitHub", href: "https://github.com/Siraju-Musthafa" },
  { label: "Instagram", href: "https://www.instagram.com/sirajulmusthafa/" },
];

const COPY = {
  eyebrow: "(GET IN TOUCH)",
  line1: "Have an idea in mind,",
  line2: "Let's build it together.",
  placeholder: "your@email.com",
  button: "SEND",
  callLabel: "(CALL ME)",
};

/* Small link groups under the wordmark. A link without href is just text. */
const SITEMAP = [
  {
    title: "MUSTHAFA",
    links: [
      { label: "Home", href: "/#home" },
      { label: "About", href: "/#about" },
      { label: "Skills", href: "/#skills" },
      { label: "Projects", href: "/#projects" },
      { label: "Services", href: "/#services" },
      { label: "Experience", href: "/#experience" },
      { label: "Contact", href: "#contact" },
    ],
  },
];
/* ==================================== */

/* Chunky spinning starburst */
const RAYS = Array.from({ length: 14 }, (_, i) => (360 / 14) * i);

const Starburst = () => (
  <svg viewBox="-100 -100 200 200" aria-hidden="true">
    <circle r="48" />
    {RAYS.map((angle) => (
      <rect
        key={angle}
        x="-9"
        y="-98"
        width="18"
        height="54"
        rx="9"
        transform={`rotate(${angle})`}
      />
    ))}
  </svg>
);

/**
 * Props
 *  - onSubmit(email): optional async function. Without it, the button opens
 *    the visitor's mail app addressed to CONTACT_EMAIL.
 */
export default function Footer({ onSubmit }) {
  const markRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [status, setStatus] = useState("idle");
  /* ---------- Form ---------- */
  
const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));

  if (status !== "idle") {
    setStatus("idle");
  }
};


const handleSubmit = async (e) => {
  e.preventDefault();

  if (status === "sending") return;

  const payload = {
    name: formData.name.trim(),
    email: formData.email.trim(),
    subject: formData.subject.trim(),
    message: formData.message.trim(),
  };

  // Frontend validation
  if (!payload.name || !payload.email || !payload.subject || !payload.message) {
    setStatus("error");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(payload.email)) {
    setStatus("invalid");
    return;
  }

  try {
    setStatus("sending");

    // Use a custom submit handler if one is provided.
    if (onSubmit) {
      await onSubmit(payload);
    } else {
      await api.post("contact/", payload);
    }

    setStatus("sent");

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  } catch (error) {
    console.error(
      "Contact form submission failed:",
      error.response?.data || error.message,
    );

    setStatus("error");
  }
};



  /* ---------- Size the giant wordmark from the screen height ---------- */
  useLayoutEffect(() => {
    const wrap = markRef.current;
    if (!wrap) return;

    const measure = () => {
      const textEl = wrap.firstElementChild;
      if (!textEl) return;

      const style = getComputedStyle(textEl);
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${style.fontWeight} 100px ${style.fontFamily}`;

      // real size of a capital letter in this font (per 100px)
      const h = ctx.measureText("H");
      const capRatio = (h.actualBoundingBoxAscent || 73) / 100;
      const ascent = h.fontBoundingBoxAscent
        ? h.fontBoundingBoxAscent / 100
        : null;
      const descent = h.fontBoundingBoxDescent
        ? h.fontBoundingBoxDescent / 100
        : null;
      const widthEm = ctx.measureText(BRAND).width / 100;

      // letters about 60% of the screen height, never wider than the footer
      const maxCap = Math.min(window.innerHeight * 0.6, 760);
      let fs = maxCap / capRatio;
      const available = wrap.clientWidth;
      if (widthEm * fs > available) fs = available / widthEm;

      const cap = capRatio * fs;

      // distance between the top of the line box and the top of the capitals
      let shift = 0;
      if (ascent !== null && descent !== null) {
        const top = (fs - (ascent + descent) * fs) / 2 + ascent * fs - cap;
        shift = -top;
      }

      wrap.style.setProperty("--sf-fs", `${fs}px`);
      wrap.style.setProperty("--sf-cap", `${cap}px`);
      wrap.style.setProperty("--sf-shift", `${shift}px`);
    };

    measure();

    // measure again when the font has really loaded
    if (document.fonts?.load) {
      document.fonts
        .load("400 100px Anton", BRAND)
        .then(measure)
        .catch(() => {});
    }
    if (document.fonts?.ready) document.fonts.ready.then(measure);

    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);

    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
    };
  }, []);

  const note =
    status === "invalid"
      ? "Please enter a valid email."
      : status === "sending"
        ? "Sending…"
        : status === "sent"
          ? "Thank you, I'll get back to you soon."
          : status === "error"
            ? "Something went wrong. Please try again."
            : "";

  return (
    <div className="footer-shell">
      {/* jump target: #contact lands exactly when the footer is fully revealed */}
      <span className="sf-anchor" id="contact" />

      <footer className="site-footer">
        {/* ---------- Screen 1: heading, form, contact ---------- */}
        <div className="sf-top">
          <div className="sf-left">
            <p className="sf-eyebrow">{COPY.eyebrow}</p>

            <h2 className="sf-heading">
              {COPY.line1}
              <em>{COPY.line2}</em>
            </h2>

            <form className="sf-form" onSubmit={handleSubmit}>
              <div className="sf-form-row">
                <input
                  className="sf-input"
                  type="text"
                  name="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength={150}
                />

                <input
                  className="sf-input"
                  type="email"
                  name="email"
                  placeholder="Your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <input
                className="sf-input"
                type="text"
                name="subject"
                placeholder="Subject"
                value={formData.subject}
                onChange={handleChange}
                required
                maxLength={255}
              />

              <textarea
                className="sf-input sf-textarea"
                name="message"
                placeholder="Tell me about your project or idea..."
                value={formData.message}
                onChange={handleChange}
                rows={4}
                required
              />

              <p
                className={`sf-note ${status}`}
                role="status"
                aria-live="polite"
              >
                {status === "invalid" && "Please enter a valid email address."}
                {status === "sending" && "Sending your message..."}
                {status === "sent" && "Message sent successfully. Thank you!"}
                {status === "error" &&
                  "Unable to send your message. Please check your details and try again."}
              </p>

              <button
                type="submit"
                className="sf-btn"
                disabled={status === "sending"}
                aria-busy={status === "sending"}
              >
                <span className="sf-btn-text">
                  {status === "sending"
                    ? "SENDING..."
                    : status === "sent"
                      ? "MESSAGE SENT"
                      : "SEND MESSAGE"}
                </span>

                <span className="sf-btn-icon">
                  {status === "sending" ? (
                    <span className="sf-spinner" />
                  ) : (
                    <ArrowRight size={20} strokeWidth={2} />
                  )}
                </span>
              </button>
            </form>
          </div>

          <div className="sf-right">
            <div className="sf-star">
              <Starburst />
            </div>

            <p className="sf-call-label">{COPY.callLabel}</p>

            <a href={PHONE_HREF} className="sf-phone">
              {PHONE}
            </a>

            <ul className="sf-socials">
              {SOCIALS.map((item) => (
                <li key={item.label}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    <span>{item.label}</span>
                    <ArrowUpRight size={22} strokeWidth={2.4} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ---------- Giant wordmark (top half in screen 1, rest in screen 2) ---------- */}
        <div className="sf-mark" ref={markRef} aria-hidden="true">
          <div className="sf-mark-text">
            {Array.from(BRAND).map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </div>
        </div>

        {/* ---------- Screen 2: sitemap + legal ---------- */}
        <div className="sf-lower">
          <div className="sf-sitemap">
            {SITEMAP.map((group) => (
              <div className="sf-group" key={group.title}>
                <p className="sf-group-title">{group.title}</p>

                <ul>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {link.href ? (
                        <a href={link.href}>{link.label}</a>
                      ) : (
                        <span>{link.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="sf-legal">
            <p>{COPYRIGHT}</p>

            <button
              type="button"
              className="sf-top-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <span>TOP OF PAGE</span>
              <i>
                <ArrowUpRight size={20} />
              </i>
            </button>
          </div>
        </div>
      </footer>

      {/* This empty block is what makes the footer stay still while the page slides away */}
      <div className="footer-spacer" aria-hidden="true" />
    </div>
  );
}
