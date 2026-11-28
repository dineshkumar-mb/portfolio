import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaBookOpen, FaArrowRight, FaCode, FaRobot, FaServer, FaCubes } from "react-icons/fa";
import { blogPosts } from "../data/blogPosts";
import { trackEvent } from "../services/analytics";

const categoryIcons = {
  "All": <FaBookOpen />,
  "AI Engineering": <FaRobot />,
  "Architecture": <FaServer />,
  "Full Stack": <FaCode />,
  "Developer Tools": <FaCubes />
};

const EngineeringJournal = () => {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", "Architecture", "AI Engineering", "Full Stack", "Developer Tools"];

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return blogPosts.slice(0, 4);
    return blogPosts.filter((post) => post.category === activeCategory).slice(0, 4);
  }, [activeCategory]);

  return (
    <section id="blog" className="py-24 bg-transparent text-paper-800 dark:text-white relative overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/3 left-1/3 w-[450px] h-[450px] bg-pine-600/5 dark:bg-pine-600/10 rounded-full blur-[150px] -z-10 pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-[350px] h-[350px] bg-clay-600/5 dark:bg-clay-600/10 rounded-full blur-[140px] -z-10 pointer-events-none" />

      <div className="container mx-auto px-6 md:px-20 relative z-10 max-w-6xl">
        
        {/* Section Header */}
        <div className="flex flex-col items-center mb-14 text-center">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pine-100 text-pine-800 dark:bg-pine-500/10 dark:text-pine-300 border border-pine-200 dark:border-pine-500/20 text-xs font-bold uppercase tracking-wider mb-4"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <FaBookOpen className="text-xs" /> System Design & Architecture
          </motion.div>

          <motion.h2
            className="text-4xl md:text-5xl font-black bg-gradient-to-r from-paper-900 via-pine-600 to-pine-600 dark:from-white dark:via-pine-400 dark:to-pine-300 text-transparent bg-clip-text mb-3"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            Engineering Journal
          </motion.h2>

          <motion.p
            className="text-paper-600 dark:text-paper-300 max-w-2xl text-base leading-relaxed"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            Real-world architecture breakdowns, AI integration pipelines, and engineering trade-offs from production platforms and systems I’ve engineered.
          </motion.p>

          <motion.div
            className="w-20 h-1.5 bg-gradient-to-r from-pine-600 to-clay-600 rounded-full mt-4"
            initial={{ width: 0 }}
            whileInView={{ width: 80 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
          />
        </div>

        {/* Category Filter Pills (Item 56: Architecture, AI Engineering, Full Stack, Developer Tools) */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-12" role="group" aria-label="Filter engineering journal articles by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                trackEvent("blog_filter_changed", { category: cat, source: "home_journal" });
              }}
              aria-pressed={activeCategory === cat}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none ${
                activeCategory === cat
                  ? "bg-pine-600 text-white shadow-md shadow-pine-500/20 scale-105"
                  : "bg-white/60 dark:bg-paper-900/40 text-paper-700 dark:text-paper-300 border border-paper-200/80 dark:border-white/10 hover:border-pine-500/40"
              }`}
            >
              <span aria-hidden="true">{categoryIcons[cat]}</span>
              <span>{cat}</span>
            </button>
          ))}
        </div>

        {/* Article Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <AnimatePresence mode="popLayout">
            {filteredPosts.map((post, idx) => (
              <motion.article
                key={post.slug}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="bg-white/70 dark:bg-paper-900/40 backdrop-blur-md border border-paper-200/80 dark:border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-pine-500/40 hover:shadow-xl transition-all duration-300 group"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-pine-100 text-pine-700 dark:bg-pine-500/20 dark:text-pine-300 border border-pine-200 dark:border-pine-500/30">
                      {post.category}
                    </span>
                    <span className="text-xs text-paper-500 dark:text-paper-400 font-medium">
                      {post.readTime}
                    </span>
                  </div>

                  <Link
                    to={`/blog/${post.slug}`}
                    onClick={() => trackEvent("blog_article_clicked", { slug: post.slug, title: post.title, category: post.category, source: "home_journal" })}
                    className="focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded-lg inline-block"
                  >
                    <h3 className="text-xl font-bold text-paper-900 dark:text-white group-hover:text-pine-600 dark:group-hover:text-pine-400 transition-colors leading-snug mb-2.5">
                      {post.title}
                    </h3>
                  </Link>

                  <p className="text-paper-600 dark:text-paper-300 text-sm leading-relaxed line-clamp-2 mb-4">
                    {post.description}
                  </p>
                </div>

                <div>
                  {/* Tech Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {post.tags.slice(0, 4).map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-paper-100 dark:bg-white/5 text-paper-600 dark:text-paper-300 border border-paper-200/60 dark:border-white/5"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-paper-200/60 dark:border-white/5 flex items-center justify-between">
                    <span className="text-xs text-paper-500 dark:text-paper-400">
                      {new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <Link
                      to={`/blog/${post.slug}`}
                      onClick={() => trackEvent("blog_article_clicked", { slug: post.slug, title: post.title, category: post.category, source: "home_journal_cta" })}
                      aria-label={`Read architectural breakdown: ${post.title}`}
                      className="text-xs font-bold text-pine-600 dark:text-pine-400 group-hover:translate-x-1 transition-transform flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:outline-none rounded px-1"
                    >
                      Read Breakdown <FaArrowRight aria-hidden="true" className="text-[10px]" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* View All Articles Action */}
        <div className="flex justify-center">
          <Link
            to="/blog"
            onClick={() => trackEvent("blog_explore_all_clicked", { source: "home_journal" })}
            className="px-8 py-3.5 rounded-full bg-paper-900 dark:bg-white text-white dark:text-paper-900 font-bold text-sm shadow-md hover:opacity-90 hover:scale-105 transition-all flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-pine-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-paper-900 focus-visible:outline-none"
          >
            Explore All Engineering Articles <FaArrowRight aria-hidden="true" className="text-xs" />
          </Link>
        </div>

      </div>
    </section>
  );
};

export default EngineeringJournal;
