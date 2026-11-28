import { Link } from "react-router-dom";
import { FaExternalLinkAlt, FaFolderOpen, FaArrowRight } from "react-icons/fa";
import { trackEvent } from "../../services/analytics";

const ProjectReference = ({ projectTitle, projectSlug, projectLink }) => {
  if (!projectTitle) return null;

  return (
    <div className="my-10 p-6 md:p-8 rounded-3xl bg-gradient-to-br from-pine-500/5 via-clay-500/5 to-pine-500/5 dark:from-pine-900/20 dark:via-clay-900/20 dark:to-paper-900/40 border border-pine-200/80 dark:border-pine-500/30 shadow-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pine-600 dark:text-pine-400">
            <FaFolderOpen />
            Related Portfolio Project
          </div>
          <h4 className="text-xl font-black text-paper-900 dark:text-white">
            {projectTitle}
          </h4>
          <p className="text-xs md:text-sm text-paper-600 dark:text-paper-300">
            Explore the live application, interactive architecture diagrams, and full project case study.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {projectSlug && (
            <Link
              to={`/projects/${projectSlug}`}
              onClick={() => trackEvent("project_case_study_clicked", { project_id: projectSlug, project_title: projectTitle, source: "blog_reference" })}
              className="px-5 py-2.5 rounded-full bg-pine-600 hover:bg-pine-700 text-white font-bold text-xs md:text-sm shadow-md transition-all flex items-center gap-2"
            >
              View Case Study <FaArrowRight className="text-xs" />
            </Link>
          )}

          {projectLink && (
            <a
              href={projectLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("project_live_demo_clicked", { project_id: projectSlug, project_title: projectTitle, source: "blog_reference" })}
              className="px-5 py-2.5 rounded-full bg-white dark:bg-white/10 text-paper-800 dark:text-white font-bold text-xs md:text-sm border border-paper-300 dark:border-white/10 hover:bg-paper-100 dark:hover:bg-white/20 transition-all flex items-center gap-2"
            >
              Live Demo <FaExternalLinkAlt className="text-xs" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectReference;
