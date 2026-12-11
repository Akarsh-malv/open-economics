"use client";
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  ChartLine,
  ChartNoAxesColumn,
  ChevronRight,
  Clock3,
  Ellipsis,
  FileText,
  Globe,
  Home,
  Layers3,
  Menu,
  MessageCircle,
  PanelLeft,
  Search,
  Target,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type ComponentType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { courseFamilies, useCourseFamily } from "@/lib/redesign/course-family";
import { PublicFooter } from "./public-page";

function activePath(path: string, href: string) {
  return (
    path === href ||
    (!["/", "/learn"].includes(href) && path.startsWith(`${href}/`))
  );
}
const publicLinks = [
  ["Home", "/"],
  ["Our work", "/work"],
  ["Our people", "/people"],
  ["Impact", "/impact"],
  ["Get involved", "/involved"],
  ["Stories", "/stories"],
];
type SideLink = readonly [
  ComponentType<{ size?: number; strokeWidth?: number }>,
  string,
  string,
];
const primary: SideLink[] = [
  [Home, "Dashboard", "/learn"],
  [BookOpen, "Courses", "/courses"],
  [Layers3, "Flashcards", "/learn/flashcards"],
  [ChartLine, "Graph Lab", "/graphs"],
  [Target, "Question bank", "/practice"],
  [ChartNoAxesColumn, "Analytics", "/learn/analytics"],
];
const extra: SideLink[] = [
  [Bookmark, "Saved & mistakes", "/learn/saved"],
  [Clock3, "Practice tests", "/learn/tests"],
  [Target, "Olympiad studio", "/learn/olympiad"],
  [Globe, "Specialisms", "/learn/explore"],
  [BookOpen, "Lessons", "/learn/lessons"],
  [FileText, "Study guides", "/learn/guides"],
  [MessageCircle, "Give feedback", "/contact"],
  [ArrowUpRight, "OpenEconomics", "/"],
];
const crumbName = (path: string) =>
  [...primary, ...extra].find(([, , href]) => activePath(path, href))?.[1] ??
  "Courses";
export function DesignBrand({ learn = false }: { learn?: boolean }) {
  return (
    <Link
      className={`brand ${learn ? "learn-brand" : ""}`}
      href={learn ? "/learn" : "/"}
      aria-label={learn ? "OEP Learn home" : "OpenEconomics home"}
    >
      <img
        className="brand-logo"
        src={learn ? "/brand/stacked-white.svg" : "/brand/lockup-white.svg"}
        width={learn ? 643 : 910}
        height={learn ? 183 : 118}
        alt="The Open Economics Project"
      />
      {learn && <span className="learn-word">LEARN</span>}
    </Link>
  );
}
export function SiteShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => setHydrated(true), []);
  const [mobile, setMobile] = useState(false);
  const compact = collapsed && !mobile;
  const [family, setFamily] = useCourseFamily();
  const menuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const mq = matchMedia("(max-width:960px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: Close navigation on route changes, including browser history.
  useEffect(() => setOpen(false), [path]);
  const navLink = ([Icon, label, href]: SideLink) => {
    const active =
      activePath(path, href) ||
      (href === "/courses" && path.startsWith("/course/"));
    return (
      <Link
        key={href}
        href={href}
        title={label}
        aria-label={label}
        className={active ? "active" : ""}
        aria-current={active ? "page" : undefined}
        onClick={() => setOpen(false)}
      >
        <Icon size={18} strokeWidth={1.7} />
        {!compact && label}
      </Link>
    );
  };
  const learn = /^\/(learn|course|courses|practice|graphs)(\/|$)/.test(path);
  return (
    <div
      data-ready={hydrated}
      className={`oe-design ${learn ? "oe-academy" : "oe-public"}`}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      {learn ? (
        <div
          className="oe-academy-layout simple-nav"
          data-compact={compact}
          data-flash={path === "/learn/flashcards"}
        >
          <aside
            id="learning-nav"
            inert={mobile && !open}
            className={`sidebar ${open ? "open" : ""}`}
            aria-label="Academy navigation"
          >
            <div className="learn-mark">
              <Link href="/learn" aria-label="OEP Learn home">
                <img
                  src="/brand/symbol-white.svg"
                  width="28"
                  height="28"
                  alt=""
                />
                {!compact && "OEP Learn"}
              </Link>
              <button
                type="button"
                aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => setCollapsed(!collapsed)}
              >
                <PanelLeft size={17} />
              </button>
            </div>
            <nav aria-label="Learning navigation">
              {primary.map(navLink)}
              <details
                onToggle={(e) => {
                  if (e.currentTarget.open) setCollapsed(false);
                }}
              >
                <summary aria-label="More tools" title="More tools">
                  <Ellipsis size={18} />
                  {!compact && "More"}
                </summary>
                {extra.map(navLink)}
                <label>
                  Course family
                  <select
                    value={family}
                    onChange={(event) =>
                      setFamily(
                        courseFamilies.find((f) => f === event.target.value) ??
                          "All",
                      )
                    }
                  >
                    {courseFamilies.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </details>
            </nav>
          </aside>
          {mobile && open && (
            <button
              type="button"
              className="oe-nav-backdrop"
              aria-label="Close learning navigation"
              onClick={() => {
                setOpen(false);
                menuRef.current?.focus();
              }}
            />
          )}
          <div className="oe-academy-main">
            <header className="oe-academy-topbar">
              <div className="oe-topbar-crumb">
                <button
                  type="button"
                  ref={menuRef}
                  className="menu-toggle"
                  aria-label="Toggle learning navigation"
                  aria-controls="learning-nav"
                  aria-expanded={open}
                  onClick={() => setOpen(!open)}
                >
                  <Menu size={20} />
                </button>
                {path === "/learn/flashcards" ? (
                  <div className="flash-title">
                    <h1>Flashcards</h1>
                    <Link href="/learn">Home</Link>
                    <span> / Flashcards</span>
                  </div>
                ) : (
                  <>
                    <Link href="/learn">OEP Learn</Link>
                    <ChevronRight size={17} />
                    <span>{crumbName(path)}</span>
                  </>
                )}
              </div>
              <div className="oe-topbar-actions">
                <Link
                  className="oe-icon-button"
                  href="/courses"
                  aria-label="Search courses"
                >
                  <Search size={20} />
                </Link>
              </div>
            </header>
            <main
              inert={mobile && open}
              id="main"
              className="oe-learning-content"
            >
              {children}
            </main>
            <div inert={mobile && open} className="oe-learning-footer">
              Open knowledge. Your next possibility.{" "}
              <Link href="/accessibility">Accessibility</Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="nav-wrap">
            <header className="topnav wrap">
              <DesignBrand />
              <button
                type="button"
                ref={menuRef}
                className="menu-toggle"
                aria-label="Toggle navigation"
                aria-expanded={open}
                aria-controls="main-nav"
                onClick={() => setOpen(!open)}
              >
                ☰
              </button>
              <nav
                className={`navlinks ${open ? "open" : ""}`}
                id="main-nav"
                aria-label="Main navigation"
              >
                {publicLinks.map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    className={activePath(path, href) ? "active" : ""}
                    aria-current={activePath(path, href) ? "page" : undefined}
                  >
                    {label}
                  </Link>
                ))}
                <Link className="btn" href="/learn">
                  Learn ↗
                </Link>
              </nav>
            </header>
          </div>
          <main id="main">{children}</main>
          <PublicFooter />
        </>
      )}
    </div>
  );
}
