import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";

import "../styles/Navbar.css";

/* ============ EDIT THESE ============ */
const LOGO_TEXT = "SIRAJUL MUSTHAFA";
const EMAIL = "sirajulmusthafa786@gmail.com";
const COPYRIGHT = "© 2026 SIRAJUL MUSTHAFA";

/* "/#id" scrolls to that section on the home page */
const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#experience" },
  { label: "Services", href: "/#services" },
  { label: "Contact", href: "/#contact" },
];

/* Same links as your footer. Keep them in sync. */
const SOCIALS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sirajul-musthafa/",
    Icon: LinkedInIcon,
  },
  {
    label: "GitHub",
    href: "https://github.com/Siraju-Musthafa",
    Icon: GitHubIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/sirajulmusthafa/",
    Icon: InstagramIcon,
  },
  { label: "Email", href: `mailto:${EMAIL}`, Icon: MailIcon },
];
/* ==================================== */

/* Small inline icons, so you don't depend on any icon library's brand set */
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.7" fill="currentColor" />
    </svg>
  );
}

function MailIcon() {
  return <Mail size={26} strokeWidth={1.8} aria-hidden="true" />;
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [current, setCurrent] = useState("/");

  const { pathname } = useLocation();
  const navigate = useNavigate();

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  /* Which section is on screen right now? (it is shown in white in the menu) */
  const getCurrent = () => {
    if (pathname !== "/") return null;

    let found = "/";
    navLinks.forEach((item) => {
      const id = item.href.split("#")[1];
      if (!id) return;

      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
        found = item.href;
      }
    });

    return found;
  };

  const openMenu = () => {
    setCurrent(getCurrent());
    setMenuOpen(true);
  };

  /* Lock page scroll while the menu is open */
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menuOpen);
    return () => document.documentElement.classList.remove("menu-open");
  }, [menuOpen]);

  /* Esc closes the menu */
  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  /* Close when the page changes */
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const scrollToTarget = (hash) => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash)?.scrollIntoView();
  };

  /* Wait for the menu to fade out, then go to the page or section */
  const handleLink = (e, item) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();

    const [path, hash] = item.href.split("#");
    const target = path || "/";

    closeMenu();

    window.setTimeout(() => {
      if (pathname === target) {
        scrollToTarget(hash);
      } else {
        navigate(target);
        window.setTimeout(() => scrollToTarget(hash), 700);
      }
    }, 450);
  };

  const handleLogo = (e) => {
    closeMenu();

    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* ---------- The only thing visible on the page: logo + menu icon ---------- */}
      <header className="site-nav">
        <Link
          to="/"
          className="site-nav-logo"
          aria-label="Home"
          onClick={handleLogo}
        >
          {LOGO_TEXT}
          <span>.</span>
        </Link>

        <button
          type="button"
          className={`site-nav-toggle ${menuOpen ? "is-open" : ""}`}
          onClick={() => (menuOpen ? closeMenu() : openMenu())}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
        >
          <span className="site-nav-lines" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </header>

      {/* ---------- Full-screen menu ---------- */}
      <div
        id="site-menu"
        className={`nav-overlay ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <nav className="nav-links" aria-label="Main navigation">
          {navLinks.map((item, i) => (
            <span className="nav-item" style={{ "--i": i }} key={item.label}>
              <a
                href={item.href}
                data-text={item.label}
                className={`nav-link ${current === item.href ? "is-current" : ""}`}
                onClick={(e) => handleLink(e, item)}
                tabIndex={menuOpen ? 0 : -1}
              >
                {item.label}
              </a>
            </span>
          ))}
        </nav>

        <ul className="nav-socials">
          {SOCIALS.map(({ label, href, Icon }, i) => (
            <li
              className="nav-item"
              style={{ "--i": navLinks.length + i }}
              key={label}
            >
              <a
                href={href}
                aria-label={label}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-meta">
          <span>
            {COPYRIGHT}
            <em>FULL STACK DEVELOPER</em>
          </span>

          <a href={`mailto:${EMAIL}`} tabIndex={menuOpen ? 0 : -1}>
            {EMAIL}
          </a>

         </div>
      </div>
    </>
  );
}
