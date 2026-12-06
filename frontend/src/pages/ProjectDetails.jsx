import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";

export default function ProjectDetails() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    setProject(null);
    setError("");

    api
      .get(`projects/${slug}/`)
      .then((response) => {
        if (active) setProject(response.data);
      })
      .catch(() => {
        if (active) setError("Project not found.");
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (error) return <div className="detail-page">{error}</div>;
  if (!project) return <div className="detail-page">Loading...</div>;

  return (
    <main className="detail-page">
      <p className="section-label">PROJECT CASE STUDY</p>
      <h1>{project.title}</h1>
      <p>{project.description}</p>

      {project.banner_image && (
        <img
          className="detail-banner"
          src={project.banner_image}
          alt={project.title}
        />
      )}

      <div className="tag-grid">
        {(Array.isArray(project.technologies) ? project.technologies : []).map(
          (tech) => (
            <span className="skill-tag" key={tech.id}>
              {tech.name}
            </span>
          ),
        )}
      </div>

      <div className="project-gallery">
        {(Array.isArray(project.images) ? project.images : []).map((image) => (
          <figure key={image.id}>
            <img src={image.image} alt={image.caption || project.title} />
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>

      {project.live_url && (
        <a href={project.live_url} target="_blank" rel="noopener noreferrer">
          VIEW LIVE PROJECT ↗
        </a>
      )}
    </main>
  );
}
