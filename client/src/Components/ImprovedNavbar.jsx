import { useEffect, useId, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BiLogIn, BiLogOut, BiMenu, BiX, BiCog } from "react-icons/bi";
import { doLogout } from "../Api";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

// Site header: the mark, four places, the theme switch. Admin controls only
// show when logged in; the way in is a small icon, not a call to action.

const NAV = [
  { path: "/", label: "Home" },
  { path: "/blog", label: "Blog", also: ["/visualizer"] },
  { path: "/goals", label: "Goals" },
  { path: "/contacts", label: "Contacts" },
];

const isCurrent = (pathname, item) =>
  item.path === "/"
    ? pathname === "/"
    : [item.path, ...(item.also || [])].some((p) => pathname === p || pathname.startsWith(`${p}/`));

const NavLinks = ({ pathname, stacked = false }) => (
  <ul className={stacked ? "flex flex-col gap-2" : "flex items-center gap-1"}>
    {NAV.map((item) => {
      const current = isCurrent(pathname, item);
      return (
        <li key={item.path}>
          <Link
            to={item.path}
            aria-current={current ? "page" : undefined}
            className={`inline-flex items-center h-10 px-3 font-display font-bold no-underline rounded-block
              ${stacked ? "w-full text-lg" : ""}
              ${current ? "sb-block sb-block-sm sb-fill-ink" : "hover:underline underline-offset-4 decoration-2"}`}
          >
            {item.label}
          </Link>
        </li>
      );
    })}
  </ul>
);

const ImprovedNavbar = ({ authenticated, username, setAuthenticated, setUsername }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const panelId = useId();

  // Close the mobile menu on navigation and on Escape
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleLogout = async () => {
    try {
      await doLogout();
      setAuthenticated(false);
      setUsername("");
      navigate("/");
    } catch (err) {
      console.error("Error during logout:", err);
    }
  };

  const square = "sb-block sb-block-sm sb-press inline-flex items-center justify-center w-10 h-10";

  const adminControls = authenticated ? (
    <>
      <Link to="/manager" className={`${square} no-underline`} aria-label={`Manager (logged in as ${username})`} title="Manager">
        <BiCog aria-hidden="true" size={20} />
      </Link>
      <button type="button" onClick={handleLogout} className={square} aria-label="Log out" title="Log out">
        <BiLogOut aria-hidden="true" size={20} />
      </button>
    </>
  ) : (
    <Link
      to="/login"
      className="inline-flex items-center justify-center w-10 h-10 rounded-block"
      style={{ color: "var(--sb-muted)" }}
      aria-label="Admin login"
      title="Admin login"
    >
      <BiLogIn aria-hidden="true" size={20} />
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 bg-base-100 border-b-2" style={{ borderColor: "var(--sb-outline)" }}>
      <div className="mx-auto max-w-6xl px-5 md:px-8 h-[4.5rem] flex items-center gap-4">
        <Link to="/" className="no-underline mr-auto" aria-label="Spaghetti Bytes, home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <NavLinks pathname={pathname} />
        </nav>

        <div className="hidden md:flex items-center gap-3 ml-2">
          <ThemeToggle />
          {adminControls}
        </div>

        <button
          type="button"
          className={`${square} md:hidden`}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <BiX aria-hidden="true" size={22} /> : <BiMenu aria-hidden="true" size={22} />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>

      {/* Mobile menu: a panel under the bar, not a drawer */}
      <div
        id={panelId}
        hidden={!open}
        className="md:hidden border-t-2 bg-base-100 px-5 pt-4 pb-6"
        style={{ borderColor: "var(--sb-outline)" }}
      >
        <nav aria-label="Main">
          <NavLinks pathname={pathname} stacked />
        </nav>
        <div className="flex items-center gap-3 mt-6">
          <ThemeToggle />
          {adminControls}
        </div>
      </div>
    </header>
  );
};

export default ImprovedNavbar;
