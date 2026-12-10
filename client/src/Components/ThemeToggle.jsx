import { useEffect, useState } from 'react';
import { BiSun, BiMoon } from 'react-icons/bi';

// Light/dark switch. index.html applies the theme before first paint (saved
// choice, else the system preference); this reads that and persists changes.
const ThemeToggle = ({ className = '' }) => {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Several toggles can be mounted (header bar and mobile menu): follow the
  // attribute so they all show the same state.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() =>
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'));
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    setTheme(next);
  };

  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className={`sb-block sb-block-sm sb-press inline-flex items-center justify-center w-10 h-10 ${className}`}
    >
      {isDark ? <BiSun aria-hidden="true" size={20} /> : <BiMoon aria-hidden="true" size={20} />}
    </button>
  );
};

export default ThemeToggle;
