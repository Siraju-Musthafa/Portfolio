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

// Supports both normal arrays and Django REST Framework pagination.
const getArray = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  console.warn("Unexpected API response:", data);
  return [];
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
            projects: getArray(responses[0]),
            skills: getArray(responses[1]),
            experience: getArray(responses[2]),
            services: getArray(responses[3]),
          });
        }
      } catch (err) {
        console.error("Portfolio API error:", err.response?.data || err);

        if (active) {
          setError("Unable to load portfolio content. Please try again later.");
        }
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

    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => clearTimeout(timer);
  }, [loading, data]);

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
