import { FaArrowRight, FaDownload, FaGithub, FaLinkedin } from "react-icons/fa";
import FeaturedProjects from "./FeaturedProjects";
import { trackEvent } from "../services/analytics";

const profiles = [
  { label: "GitHub", url: "https://github.com/dineshkumar-mb", Icon: FaGithub },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/dinesh-kumar-mannibrundha13393/", Icon: FaLinkedin },
];

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine-500";

const Home = () => (
  <section id="home" aria-labelledby="home-title" className="border-b border-paper-200 bg-paper-50 dark:border-white/10 dark:bg-paper-950">
    <div className="mx-auto grid max-w-[88rem] gap-10 px-6 pb-12 pt-28 sm:px-10 lg:grid-cols-[1fr_1.08fr] lg:items-center lg:gap-12 lg:pb-16 lg:pt-36">
      <div>
        <div className="mb-7 flex items-center gap-3">
          <img src="/profile.jpeg" alt="" width="40" height="40" className="h-10 w-10 rounded-full object-cover" />
          <span className="text-sm font-semibold">Dinesh Kumar M B</span>
        </div>
        <h1 id="home-title" className="max-w-[10ch] text-[clamp(3.15rem,6.4vw,7rem)] font-black leading-[0.92] tracking-[-0.075em] text-paper-950 dark:text-paper-50">
          Full-Stack <span className="text-pine-700 dark:text-pine-300">&amp; AI</span> Engineer
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-paper-700 dark:text-paper-300 sm:text-lg">
          I build React applications and Node.js services. My recent work includes a loan policy assistant that searches PDFs and a sprint management app that turns plans into tickets.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#featured-projects" onClick={() => trackEvent("cta_clicked", { label: "View featured project", source: "hero" })} className={`inline-flex min-h-12 items-center gap-3 rounded-lg bg-pine-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-pine-800 ${focusRing}`}>
            View featured project <FaArrowRight aria-hidden="true" />
          </a>
          <a href="/DineshKumar-FSD-Resume.pdf" download onClick={() => trackEvent("resume_action", { action: "download", source: "hero" })} className={`inline-flex min-h-12 items-center gap-3 rounded-lg border border-paper-300 px-5 text-sm font-semibold transition-colors hover:bg-paper-100 dark:border-white/20 dark:hover:bg-white/10 ${focusRing}`}>
            Download résumé <FaDownload aria-hidden="true" />
          </a>
        </div>

        <ul className="mt-6 flex flex-wrap gap-x-6">
          {profiles.map(({ label, url, Icon }) => (
            <li key={label}>
              <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("outbound_click", { platform: label, source: "hero_social", url })} className={`inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline ${focusRing}`}>
                <Icon aria-hidden="true" /> {label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <FeaturedProjects />
    </div>
  </section>
);

export default Home;
