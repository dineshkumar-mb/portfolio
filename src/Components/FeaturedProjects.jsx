import { Link } from "react-router-dom";
import { FaArrowUp } from "react-icons/fa";
import emiPlatformImg from "../assets/emi-platform.png";

const FeaturedProjects = () => (
  <section id="featured-projects" aria-labelledby="featured-heading" className="min-w-0 overflow-hidden rounded-2xl bg-[#d9e8a7] text-[#212718]">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 px-5 py-4 text-sm font-semibold sm:px-7">
      <span>Featured case study</span>
      <span className="font-mono text-xs">React / Node.js / RAG</span>
    </div>
    <div className="px-5 pb-5 pt-6 sm:px-7 sm:pb-7">
      <img src={emiPlatformImg} alt="AI Financial Assistant dashboard" fetchPriority="high" className="aspect-video w-full rounded-lg border border-black/15 bg-paper-900 object-cover object-top shadow-lg" />
      <div className="mt-6 flex items-start justify-between gap-4">
        <div>
          <h2 id="featured-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">AI Financial Assistant</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#3b482d]">Search loan policies with Gemini and calculate repayment schedules with Node.js.</p>
        </div>
        <Link to="/projects/emi-loan-intelligence" aria-label="Explore the AI Financial Assistant case study" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#212718] text-white transition-colors hover:bg-pine-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
          <FaArrowUp className="rotate-45" aria-hidden="true" />
        </Link>
      </div>
    </div>
  </section>
);

export default FeaturedProjects;
