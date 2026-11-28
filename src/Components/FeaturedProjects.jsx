import { Link } from "react-router-dom";
import emiPlatformImg from "../assets/emi-platform.png";

const FeaturedProjects = () => (
  <section id="featured-projects" aria-labelledby="featured-heading" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-16">
    <div className="grid items-center gap-8 rounded-3xl border border-paper-200 bg-white p-6 dark:border-white/10 dark:bg-paper-900 md:grid-cols-2 md:p-10">
      <img src={emiPlatformImg} loading="lazy" alt="AI financial assistant interface" className="w-full rounded-xl" />
      <div>
        <p className="text-sm font-semibold text-pine-700 dark:text-pine-300">Featured case study</p>
        <h2 id="featured-heading" className="my-3 text-3xl font-bold">AI Financial Assistant</h2>
        <p className="leading-relaxed text-paper-700 dark:text-paper-300">Loan agents can search policy PDFs and calculate monthly payments in one React app. I used OCR and ChromaDB to retrieve policy passages for Gemini, and a dedicated Node.js engine to calculate repayment schedules.</p>
        <Link to="/projects/emi-loan-intelligence" className="mt-5 inline-block font-semibold text-pine-700 underline underline-offset-4 dark:text-pine-300">Explore the architecture</Link>
      </div>
    </div>
  </section>
);

export default FeaturedProjects;
