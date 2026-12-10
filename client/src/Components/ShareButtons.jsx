import { useState } from 'react';
import { FaLinkedinIn, FaXTwitter, FaLink, FaCheck } from 'react-icons/fa6';

// Three ways to pass a post on: the two networks developers actually use for
// it, and the link itself. Real links (new tab), not popup windows.
const ShareButtons = ({ url, title }) => {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: leave the button as is, the URL bar still works
    }
  };

  const square = 'sb-block sb-block-sm sb-press inline-flex items-center justify-center w-10 h-10';

  return (
    <div className="flex items-center gap-3">
      <span className="font-display font-bold mr-1">Share</span>
      <a
        className={square}
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
      >
        <FaLinkedinIn aria-hidden="true" className="sb-brand-linkedin" />
      </a>
      <a
        className={square}
        href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
      >
        <FaXTwitter aria-hidden="true" />
      </a>
      <button type="button" className={square} onClick={copyLink} aria-label="Copy link to this post">
        {copied ? <FaCheck aria-hidden="true" /> : <FaLink aria-hidden="true" />}
      </button>
      <span role="status" className="text-sm font-bold" style={{ color: 'var(--sb-muted)' }}>
        {copied ? 'Link copied' : ''}
      </span>
    </div>
  );
};

export default ShareButtons;
