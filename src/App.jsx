import { useState, useEffect, Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import Header from "./Components/Header.jsx";
import Footer from "./Components/Footer.jsx";
import ScrollToTop from "./Components/ScrollToTop.jsx";
import { useRouteAnalytics, useSectionEngagement } from "./hooks/usePortfolioAnalytics.js";
import { trackEvent, updateThemeSuperProperty } from "./services/analytics.js";

// Lazy load components for performance optimization
const SEO = lazy(() => import("./Components/SEO.jsx"));
const Home = lazy(() => import("./Components/Home.jsx"));
const WhyHireMe = lazy(() => import("./Components/WhyHireMe.jsx"));
const About = lazy(() => import("./Components/About.jsx"));
const Expertise = lazy(() => import("./Components/Expertise.jsx"));
const Skills = lazy(() => import("./Components/Skills.jsx"));
const Experience = lazy(() => import("./Components/Experience.jsx"));
const Project = lazy(() => import("./Components/Project.jsx"));
const EngineeringJournal = lazy(() => import("./Components/EngineeringJournal.jsx"));
const Certifications = lazy(() => import("./Components/Certifications.jsx"));
const Contact = lazy(() => import("./Components/Contact.jsx"));
const GithubSection = lazy(() => import("./Components/GithubSection.jsx"));
const LighthouseMetrics = lazy(() => import("./Components/LighthouseMetrics.jsx"));
const ProjectCaseStudy = lazy(() => import("./Pages/ProjectCaseStudy.jsx"));
const Blog = lazy(() => import("./Pages/Blog.jsx"));
const BlogPost = lazy(() => import("./Pages/BlogPost.jsx"));
const AdminAnalytics = lazy(() => import("./Pages/AdminAnalytics.jsx"));

const Loader = () => (
  <div className="min-h-screen flex items-center justify-center bg-paper-50 dark:bg-[#191a16]">
    <div className="w-16 h-16 border-4 border-pine-500/20 border-t-pine-500 rounded-full animate-spin"></div>
  </div>
);

const LANDING_SECTIONS = [
  "home",
  "featured-projects",
  "what-i-build",
  "about",
  "experience",
  "blog",
  "skills",
  "projects",
  "certifications",
  "github",
  "lighthouse",
  "contact",
];

const AnalyticsBridge = () => {
  useRouteAnalytics();
  return null;
};

const MainLanding = () => {
  useSectionEngagement(LANDING_SECTIONS);

  return (
    <>
      <Home />
      <WhyHireMe />
      <About />
      <Experience />
      <EngineeringJournal />
      <Skills />
      <Project />
      <Certifications />
      <GithubSection />
      <LighthouseMetrics />
      <Contact />
    </>
  );
};

const App = () => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.remove("dark");
      root.classList.add("light");
    } else {
      root.classList.remove("light");
      root.classList.add("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      updateThemeSuperProperty(next);
      trackEvent("theme_toggled", { from: prev, to: next });
      return next;
    });
  };

  return (
    <HelmetProvider>
      <Router>
        <AnalyticsBridge />
        <div className="bg-paper-50 dark:bg-[#191a16] text-paper-800 dark:text-white relative min-h-screen overflow-x-hidden transition-colors duration-500">
          <Header theme={theme} toggleTheme={toggleTheme} />
          
          <Suspense fallback={<Loader />}>
            <SEO 
              title="Dinesh Kumar M B | Full-Stack & AI Engineer | React and Node.js"
              description="Full Stack Developer specializing in React.js, TypeScript, Node.js, MERN, GenAI, RAG and AI-powered applications."
            />
            <Routes>
              <Route path="/" element={<MainLanding />} />
              <Route path="/projects/:id" element={<ProjectCaseStudy />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
            </Routes>
          </Suspense>

          <Footer />
          <ScrollToTop />
        </div>
      </Router>
    </HelmetProvider>
  );
};

export default App;
