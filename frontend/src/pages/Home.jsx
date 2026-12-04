import { useEffect, useState } from "react";
import Hero from "../components/Hero";
import api from "../api/client";
import About from "../components/About";
import Skills from "../components/Skills";
import ProjectSection from "../components/ProjectSection";
import Services from "../components/Services";
import Experience from "../components/Experience";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import EducationSection from "../components/EducationSection";
const initialData = {
  projects: [],
  skills: [],
  experience: [],
  services: [],
};

export default function Home() {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPortfolio() {
      try {
        const responses = await Promise.all([
          api.get("projects/?featured=true"),
          api.get("skills/"),
          api.get("experience/"),
          api.get("services/"),
        ]);

        if (active) {
          setData({
            projects: responses[0].data,
            skills: responses[1].data,
            experience: responses[2].data,
            services: responses[3].data,
          });
        }
      } catch (err) {
        console.error(err);
        if (active) setError("Unable to load portfolio content.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPortfolio();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <>
      <Hero />

      <About />

      {loading && <p className="load-status">Loading portfolio...</p>}

      {error && (
        <p className="load-status" role="alert">
          {error}
        </p>
      )}

      <Skills skills={data.skills} />
      <ProjectSection projects={data.projects} />
      <Experience experiences={data.experience} />
      <EducationSection />
      <Services services={data.services} />
    </>
  );
}
