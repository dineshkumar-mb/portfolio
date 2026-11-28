import { useState } from "react";
import { FaLinkedin, FaTwitter, FaLink, FaCheck } from "react-icons/fa";
import { trackEvent } from "../../services/analytics";

const ShareButtons = ({ title, url }) => {
  const [copied, setCopied] = useState(false);

  const articleUrl = url || window.location.href;
  const encodedUrl = encodeURIComponent(articleUrl);
  const encodedTitle = encodeURIComponent(title);

  const linkedinShare = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  const twitterShare = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      trackEvent("article_shared", { platform: "copy_link", title, url: articleUrl });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link: ", err);
    }
  };

  return (
    <div className="flex items-center gap-3 py-6 my-8 border-y border-paper-200/70 dark:border-white/10">
      <span className="text-xs font-bold uppercase tracking-wider text-paper-500 dark:text-paper-400 mr-2">
        Share Article:
      </span>

      <a
        href={linkedinShare}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("article_shared", { platform: "linkedin", title, url: articleUrl })}
        className="p-2.5 rounded-full bg-paper-100 dark:bg-white/5 text-paper-700 dark:text-paper-300 hover:text-pine-600 dark:hover:text-pine-400 hover:bg-paper-200 dark:hover:bg-white/10 transition-colors"
        title="Share on LinkedIn"
      >
        <FaLinkedin size={16} />
      </a>

      <a
        href={twitterShare}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("article_shared", { platform: "twitter", title, url: articleUrl })}
        className="p-2.5 rounded-full bg-paper-100 dark:bg-white/5 text-paper-700 dark:text-paper-300 hover:text-pine-500 dark:hover:text-pine-400 hover:bg-paper-200 dark:hover:bg-white/10 transition-colors"
        title="Share on X (Twitter)"
      >
        <FaTwitter size={16} />
      </a>

      <button
        onClick={handleCopyLink}
        className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-paper-100 dark:bg-white/5 text-paper-700 dark:text-paper-300 hover:text-clay-600 dark:hover:text-clay-400 hover:bg-paper-200 dark:hover:bg-white/10 transition-colors text-xs font-semibold cursor-pointer"
        title="Copy article link"
      >
        {copied ? (
          <>
            <FaCheck className="text-green-500" />
            <span className="text-green-500 font-bold">Link Copied</span>
          </>
        ) : (
          <>
            <FaLink />
            <span>Copy Link</span>
          </>
        )}
      </button>
    </div>
  );
};

export default ShareButtons;
