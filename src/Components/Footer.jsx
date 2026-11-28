import { FaGithub, FaLinkedin, FaEnvelope, FaRss, FaBook } from "react-icons/fa";
import { Link } from "react-router-dom";
import LiveVisitsBadge from "./LiveVisitsBadge";
import { trackEvent } from "../services/analytics";

const Footer = () => {
  const trackFooterLink = (label, destination) => {
    trackEvent("footer_link_clicked", { label, destination });
  };

  return (
    <footer className="bg-white/80 dark:bg-[#191a16]/80 backdrop-blur-sm border-t border-paper-200 dark:border-white/5 py-12 text-paper-800 dark:text-white transition-colors duration-300">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-center md:text-left">
          {/* Brand Info */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold bg-gradient-to-r from-pine-600 to-clay-600 text-transparent bg-clip-text">
              Dinesh Kumar M B
            </h3>
            <p className="text-xs text-paper-500 dark:text-paper-400 leading-relaxed">
              Full-Stack MERN Developer | AI Application Builder specializing in RAG systems, microservices, and interactive web architectures.
            </p>
          </div>

          {/* Developer Blog Topics */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-paper-400 dark:text-paper-400 flex items-center justify-center md:justify-start gap-1.5">
              <FaBook aria-hidden="true" className="text-pine-500" /> Developer Journal
            </h4>
            <ul className="flex flex-wrap justify-center md:justify-start gap-2 text-xs font-medium text-paper-600 dark:text-paper-300">
              <li>
                <Link to="/blog" onClick={() => trackFooterLink("AI Engineering", "/blog")} className="hover:text-pine-500 transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded">AI Engineering</Link>
              </li>
              <li>•</li>
              <li>
                <Link to="/blog" onClick={() => trackFooterLink("Full Stack", "/blog")} className="hover:text-pine-500 transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded">Full Stack</Link>
              </li>
              <li>•</li>
              <li>
                <Link to="/blog" onClick={() => trackFooterLink("React", "/blog")} className="hover:text-pine-500 transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded">React</Link>
              </li>
              <li>•</li>
              <li>
                <Link to="/blog" onClick={() => trackFooterLink("Node.js", "/blog")} className="hover:text-pine-500 transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded">Node.js</Link>
              </li>
              <li>•</li>
              <li>
                <Link to="/blog" onClick={() => trackFooterLink("Architecture", "/blog")} className="hover:text-pine-500 transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded">Architecture</Link>
              </li>
            </ul>
          </div>

          {/* Social Icons & RSS */}
          <div className="flex flex-col items-center md:items-end justify-center space-y-3">
            <div className="flex items-center space-x-5">
              <a
                href="https://github.com/dineshkumar-mb"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackFooterLink("GitHub", "https://github.com/dineshkumar-mb")}
                className="text-paper-500 hover:text-paper-900 dark:text-paper-400 dark:hover:text-white transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded-lg p-1"
                aria-label="GitHub Profile (opens in new tab)"
              >
                <FaGithub aria-hidden="true" size={20} />
              </a>
              <a
                href="https://www.linkedin.com/in/dinesh-kumar-mannibrundha13393/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackFooterLink("LinkedIn", "https://www.linkedin.com/in/dinesh-kumar-mannibrundha13393/")}
                className="text-paper-500 hover:text-paper-900 dark:text-paper-400 dark:hover:text-white transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded-lg p-1"
                aria-label="LinkedIn Profile (opens in new tab)"
              >
                <FaLinkedin aria-hidden="true" size={20} />
              </a>
              <a
                href="mailto:dineshkumarmannibrundha@gmail.com"
                onClick={() => trackFooterLink("Email", "mailto:dineshkumarmannibrundha@gmail.com")}
                className="text-paper-500 hover:text-paper-900 dark:text-paper-400 dark:hover:text-white transition focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded-lg p-1"
                aria-label="Email Dinesh Kumar"
              >
                <FaEnvelope aria-hidden="true" size={20} />
              </a>
              <a
                href="/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackFooterLink("RSS", "/rss.xml")}
                className="text-paper-500 hover:text-orange-500 dark:text-paper-400 dark:hover:text-orange-400 transition focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none rounded-lg p-1"
                aria-label="RSS Feed (opens in new tab)"
                title="RSS Feed"
              >
                <FaRss aria-hidden="true" size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Public Live Visits & Copyright */}
        <div className="pt-6 border-t border-paper-200/60 dark:border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-paper-500 dark:text-paper-400 text-xs">
            © {new Date().getFullYear()} Dinesh Kumar M B. All rights reserved.
          </p>
          <LiveVisitsBadge variant="footer" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
