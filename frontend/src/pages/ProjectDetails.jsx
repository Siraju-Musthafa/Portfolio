import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowUpRight, Github, ExternalLink } from "lucide-react";
import api from "../api/client";
import "../styles/ProjectDetails.css";

export default function ProjectDetails() {
  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchProject() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`projects/${slug}/`);

        if (active) {
          setProject(response.data);
        }
      } catch (err) {
        console.error("Project loading error:", err);

        if (active) {
          setError("Unable to load this project. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProject();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="project-detail-page">
        <p className="project-loading">Loading project...</p>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="project-detail-page">
        <p className="project-error">{error || "Project not found."}</p>
      </main>
    );
  }

  const technologies = Array.isArray(project.technologies)
    ? project.technologies
    : [];

  const images = Array.isArray(project.images) ? project.images : [];

  return (
    <main className="project-detail-page">
      {/* INTRO */}
      <section className="project-intro">
        <span className="project-eyebrow">PROJECT CASE STUDY</span>

        <h1>{project.title}</h1>

        {project.short_description && (
          <p className="project-short-description">
            {project.short_description}
          </p>
        )}

        <div className="project-meta">
          <span>{project.status || "Project"}</span>
          <span>•</span>
          <span>Full Stack Development</span>
        </div>
      </section>

      {/* PREVIEW VIDEO */}
      {(project.preview_video || project.banner_image) && (
        <section className="project-preview-section">
          <div className="project-section-heading">
            <span>01 / PROJECT PREVIEW</span>
            <h2>See it in action.</h2>
          </div>

          <div className="project-video-wrapper">
            {project.preview_video ? (
              <video
                className="project-preview-video"
                src={project.preview_video}
                poster={project.banner_image || undefined}
                controls
                playsInline
                preload="metadata"
              >
                Your browser does not support video playback.
              </video>
            ) : (
              <img
                className="project-preview-video"
                src={project.banner_image}
                alt={`${project.title} preview`}
              />
            )}
          </div>
        </section>
      )}

      {/* DESCRIPTION */}
      <section className="project-description-section">
        <div className="project-section-heading">
          <span>02 / ABOUT THE PROJECT</span>
          <h2>Behind the build.</h2>
        </div>

        <div className="project-description-content">
          <p>{project.description}</p>
        </div>
      </section>

      {/* TECHNOLOGIES */}
      {technologies.length > 0 && (
        <section className="project-tools-section">
          <div className="project-section-heading">
            <span>03 / TECHNOLOGIES</span>
            <h2>Tools & technologies.</h2>
          </div>

          <div className="project-tools-grid">
            {technologies.map((tech) => (
              <div className="project-tool-card" key={tech.id}>
                {tech.icon && <img src={tech.icon} alt="" />}

                <span>{tech.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FEATURES */}
      {project.features && (
        <section className="project-extra-section">
          <div className="project-section-heading">
            <span>04 / KEY FEATURES</span>
            <h2>What makes it work.</h2>
          </div>

          <p className="project-extra-content">{project.features}</p>
        </section>
      )}

      {/* CHALLENGES */}
      {project.challenges && (
        <section className="project-extra-section">
          <div className="project-section-heading">
            <span>05 / CHALLENGES</span>
            <h2>Challenges faced.</h2>
          </div>

          <p className="project-extra-content">{project.challenges}</p>
        </section>
      )}

      {/* SOLUTIONS */}
      {project.solutions && (
        <section className="project-extra-section">
          <div className="project-section-heading">
            <span>06 / SOLUTIONS</span>
            <h2>How I approached it.</h2>
          </div>

          <p className="project-extra-content">{project.solutions}</p>
        </section>
      )}

      {/* GALLERY */}
      {images.length > 0 && (
        <section className="project-gallery-section">
          <div className="project-section-heading">
            <span>07 / PROJECT GALLERY</span>
            <h2>More from the project.</h2>
          </div>

          <div className="project-gallery-grid">
            {images.map((image) => (
              <figure key={image.id}>
                <img
                  src={image.image}
                  alt={image.caption || project.title}
                  loading="lazy"
                />

                {image.caption && <figcaption>{image.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* PROJECT LINKS */}
      {(project.live_url || project.github_url) && (
        <section className="project-links-section">
          <div>
            <span className="project-eyebrow">NEXT STEP</span>
            <h2>Explore the project.</h2>
          </div>

          <div className="project-links">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link-primary"
              >
                VIEW LIVE PROJECT
                <ExternalLink size={18} />
              </a>
            )}

            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link-secondary"
              >
                SOURCE CODE
                <Github size={18} />
              </a>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
