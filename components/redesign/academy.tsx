"use client";
import {
  ArrowRight,
  ArrowUpRight,
  ChartLine,
  Globe,
  Search,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { practiceCourses } from "@/lib/practice/courses";
import { getCoursePracticeTopics } from "@/lib/practice/topics";
import { artworkForSlug, courseArtwork } from "@/lib/redesign/course-art";
import { useCourseFamily } from "@/lib/redesign/course-family";
import { type HistoryRow, readPracticeHistory } from "@/lib/redesign/history";
import {
  AcademyNotice,
  FilmTile,
  OlympiadArtwork,
  OlympiadCase,
  OlympiadStudio,
  PathwayCards,
  SavedHistoryPanels,
  SpecialismCards,
} from "./academy-reference";
export type CatalogCourse = {
  slug: string;
  title: string;
  description: string;
  lessonCount: number;
  firstLessonSlug?: string | null;
};
export function CourseCatalog({ courses }: { courses: CatalogCourse[] }) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useCourseFamily();
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("family");
    if (requested === "IB" || requested === "AP" || requested === "A-level")
      setFamily(requested);
  }, [setFamily]);
  const list = courses.filter(
    (c) =>
      (family === "All" ||
        (family === "IB"
          ? /\b(HL|SL|IB)\b/.test(c.title)
          : family === "A-level"
            ? c.slug === "a-level-economics"
            : c.title.startsWith("AP "))) &&
      (c.title + " " + c.description)
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="oe-catalog-tools">
        <fieldset className="tabs min-w-0" aria-label="Course family">
          {["All", "AP", "IB", "A-level"].map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={family === f}
              className={family === f ? "active" : ""}
              onClick={() => setFamily(f as "All" | "AP" | "IB" | "A-level")}
            >
              {f === "A-level" ? "A-Level" : f}
            </button>
          ))}
        </fieldset>
        <label className="oe-search">
          <Search size={17} />
          <span className="sr-only">Search courses</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find your next course"
          />
        </label>
      </div>
      <div className="oe-course-grid">
        {list.map((c, i) => {
          const art = courseArtwork(artworkForSlug(c.slug));
          return (
            <Link
              className="oe-course-tile"
              href={"/course/" + c.slug}
              key={c.slug}
            >
              <div
                className="oe-course-art"
                style={{ backgroundImage: `url(${art.wallpaper})` }}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <img src={art.icon} alt="" loading="lazy" />
                <small>OPEN ECONOMICS / ACADEMY</small>
              </div>
              <div className="oe-course-copy">
                <span className="eyebrow">{c.lessonCount} lessons</span>
                <h3>{c.title}</h3>
                <p>{c.description}</p>
                <span className="text-link">
                  View course <ArrowUpRight size={16} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      {!list.length && (
        <div className="panel">
          <h3>No matching courses</h3>
          <p>Try another search or choose All.</p>
        </div>
      )}
    </>
  );
}
export function PracticeHistory({
  mode = "summary",
}: {
  mode?: "summary" | "saved" | "analytics";
}) {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      setRows(readPracticeHistory(localStorage));
    } catch {
      setError(true);
    }
    setReady(true);
  }, []);
  if (!ready) return <p role="status">Loading your practice history…</p>;
  if (error)
    return (
      <div role="status" className="panel">
        Browser storage is unavailable. You can still{" "}
        <Link href="/practice">practice questions</Link>.
      </div>
    );
  const attempts = rows.flatMap((r) => Object.values(r.attempts));
  const correct = attempts.filter((a) => a.correct).length;
  if (mode === "saved") return <SavedHistoryPanels rows={rows} />;
  return (
    <>
      {
        <div className="oe-summary-grid">
          <div className="quick-stat">
            <label>Questions answered</label>
            <strong>{attempts.length}</strong>
          </div>
          <div className="quick-stat">
            <label>Correct answers</label>
            <strong>{correct}</strong>
          </div>
          <div className="quick-stat">
            <label>Accuracy</label>
            <strong>
              {attempts.length
                ? Math.round((correct / attempts.length) * 100) + "%"
                : "—"}
            </strong>
          </div>
          <div className="quick-stat">
            <label>Saved questions</label>
            <strong>{rows.reduce((n, r) => n + r.bookmarks.length, 0)}</strong>
          </div>
        </div>
      }
      <p className="tiny oe-history-note">
        Actual practice history saved in this browser. It is not synced to an
        account, and clearing browser data removes it. No score prediction is
        calculated.
      </p>
      {mode === "analytics" && (
        <div className="panel oe-topic-results">
          <h2>By topic</h2>
          {rows
            .filter((r) => Object.keys(r.attempts).length)
            .map((r) => (
              <Link
                className="lesson-row"
                key={r.course + r.topic}
                href={`/practice/${r.course}/${r.topic}`}
              >
                <span>
                  {r.title}
                  <small>{r.courseName}</small>
                </span>
                <span>
                  {Object.values(r.attempts).filter((a) => a.correct).length} /{" "}
                  {Object.keys(r.attempts).length} correct
                </span>
              </Link>
            ))}
          {!attempts.length && (
            <p>
              No practice results yet. Answer a question to begin building your
              history.
            </p>
          )}
        </div>
      )}
    </>
  );
}
export function Dashboard({ courses }: { courses: CatalogCourse[] }) {
  const [targetOpen, setTargetOpen] = useState(false);
  const [target, setTarget] = useState("");
  useEffect(() => {
    try {
      setTarget(localStorage.getItem("oe-learning-target") ?? "");
    } catch {}
  }, []);
  const first = courses.find((c) => c.firstLessonSlug);
  return (
    <div className="academy-content oe-reference-dashboard">
      <section className="learn-welcome">
        <div className="learn-welcome-copy">
          <div className="eyebrow">A WORLD WORTH UNDERSTANDING</div>
          <h1>Make sense of more.</h1>
          <p>One concept. One connection. One clearer view of the world.</p>
          <div className="actions">
            <Link
              className="btn small"
              href={
                first
                  ? `/course/${first.slug}/${first.firstLessonSlug}`
                  : "/courses"
              }
            >
              Continue learning <ArrowRight size={17} />
            </Link>
            <button
              className="btn light small"
              type="button"
              onClick={() => setTargetOpen(true)}
            >
              <Target size={17} /> Set a learning target
            </button>
          </div>
          <div className="welcome-proof">
            <span>OPEN ACCESS</span>
            <span>8.3K learners</span>
            <span>Built for curious minds</span>
          </div>
        </div>
        <div className="welcome-sculpture" aria-hidden="true">
          <div className="sculpture-circle" />
          <div className="sculpture-step one" />
          <div className="sculpture-step two" />
          <div className="sculpture-step three" />
        </div>
      </section>
      {targetOpen && (
        <div className="oe-target-backdrop">
          <button
            type="button"
            className="absolute inset-0 border-0 bg-transparent"
            aria-label="Dismiss learning target"
            onClick={() => setTargetOpen(false)}
          />
          <div
            className="oe-target-dialog relative"
            role="dialog"
            aria-modal="true"
            aria-label="Set a learning target"
          >
            <h2>Set a learning target</h2>
            <p>Choose a goal for this browser. You can change it any time.</p>
            <label htmlFor="oe-target-input">Your target</label>
            <input
              id="oe-target-input"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="For example, practice twice a week"
              maxLength={120}
            />
            <div className="actions">
              <button
                type="button"
                className="btn light"
                onClick={() => setTargetOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  try {
                    localStorage.setItem("oe-learning-target", target.trim());
                  } catch {}
                  setTargetOpen(false);
                }}
              >
                Save target
              </button>
            </div>
          </div>
        </div>
      )}
      <nav className="learn-path-strip" aria-label="Explore learning tools">
        <Link href="/learn/olympiad">
          <Target size={20} />
          Olympiad studio
          <ArrowRight size={18} />
        </Link>
        <Link href="/learn/explore">
          <Globe size={20} />
          Explore specialisms
          <ArrowRight size={18} />
        </Link>
        <Link href="/graphs">
          <ChartLine size={20} />
          Interactive graph lab
          <ArrowRight size={18} />
        </Link>
      </nav>
      <PathwayCards heading />
      <div className="oe-dashboard-lower">
        <section className="panel">
          <div className="section-head">
            <h2>Pick up an idea.</h2>
            <span className="pill">Your courses</span>
          </div>
          <p>Continue with a lesson from your course catalog.</p>
          <Link
            className="text-link"
            href={
              first
                ? `/course/${first.slug}/${first.firstLessonSlug}`
                : "/courses"
            }
          >
            Open a lesson →
          </Link>
        </section>
        <section className="panel">
          <div className="section-head">
            <h2>A little, often.</h2>
            <span className="pill">Your history</span>
          </div>
          <p>
            Your practice activity appears here as you work through questions.
          </p>
          <Link className="text-link" href="/learn/analytics">
            View analytics →
          </Link>
        </section>
      </div>
      <section className="a-section">
        <div className="section-head">
          <div>
            <div className="eyebrow">YOUR PRACTICE</div>
            <h2>Know what to work on next.</h2>
          </div>
          <Link className="text-link" href="/learn/analytics">
            View history →
          </Link>
        </div>
        <PracticeHistory />
      </section>
      <Discovery />
      <VideoPlacements />
    </div>
  );
}
export function Discovery() {
  return (
    <>
      <section className="a-section">
        <div className="section-head">
          <div>
            <div className="eyebrow">GO BEYOND THE SYLLABUS</div>
            <h2>Follow a question somewhere new.</h2>
          </div>
          <Link className="text-link" href="/learn/explore">
            Explore all →
          </Link>
        </div>
        <SpecialismCards />
      </section>
      <section className="olympiad-banner a-section">
        <div>
          <div className="eyebrow">THE OLYMPIAD STUDIO</div>
          <h2>
            Beyond knowing.
            <br />
            Start reasoning.
          </h2>
          <p>
            Economic reasoning, financial literacy and case analysis in one
            preparation space.
          </p>
          <Link className="btn light small" href="/learn/olympiad">
            Explore the studio
            <ArrowRight size={17} />
          </Link>
        </div>
        <OlympiadArtwork />
      </section>
    </>
  );
}
export function LearningTools({ section }: { section: string }) {
  const [flipped, setFlipped] = useState(false);
  const [card, setCard] = useState(0);
  const cards = [
    [
      "Opportunity cost",
      "The value of the next-best alternative forgone when a choice is made.",
    ],
    [
      "Demand",
      "The quantities consumers are willing and able to buy at different prices, other things equal.",
    ],
    [
      "Equilibrium",
      "A price at which quantity demanded equals quantity supplied.",
    ],
  ];
  if (section === "olympiad") return <OlympiadStudio />;
  if (section === "olympiad-case") return <OlympiadCase />;
  if (section === "guides")
    return (
      <div className="academy-content">
        <div className="eyebrow">OEP LEARN</div>
        <h1>Study guides</h1>
        <div className="panel a-section">
          <h2>Coming soon</h2>
        </div>
      </div>
    );
  if (section === "flashcards")
    return (
      <div className="academy-content">
        <div className="eyebrow">FOUNDATIONAL CONCEPTS</div>
        <h1>A quick idea. A stronger connection.</h1>
        <p>
          Introductory concept cards. Question-bank explanations remain
          available after grading.
        </p>
        <button
          type="button"
          className="oe-flashcard panel a-section"
          aria-label="Flip flashcard"
          aria-pressed={flipped}
          onClick={() => setFlipped(!flipped)}
        >
          <span className="eyebrow">
            {flipped ? "EXPLANATION" : "CONCEPT"} · {card + 1} / {cards.length}
          </span>
          <h2>{cards[card][flipped ? 1 : 0]}</h2>
          <small>Click or press Enter to flip</small>
        </button>
        <div className="actions">
          <button
            type="button"
            className="btn light"
            onClick={() => {
              setCard((card + 2) % 3);
              setFlipped(false);
            }}
          >
            ← Previous
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setCard((card + 1) % 3);
              setFlipped(false);
            }}
          >
            Next →
          </button>
        </div>
      </div>
    );
  return (
    <div className="academy-content">
      <div className="eyebrow">
        {section === "tests" ? "PRACTICE & REVIEW" : "STUDY WITH PURPOSE"}
      </div>
      <h1>
        {section === "tests"
          ? "Make practice part of your process."
          : "Bring the ideas together."}
      </h1>
      <p>
        {section === "tests"
          ? "Use the complete topic banks, server-graded answers and explanations. Timed exam simulation is not available in this source copy."
          : "Build a review sequence from the existing lesson catalog and topic banks. Downloadable specialist guides are not available yet."}
      </p>
      <div className="oe-course-grid a-section">
        {practiceCourses
          .filter((c) => c.available)
          .map((c) => (
            <article className="panel" key={c.slug}>
              <h2>{c.fullName}</h2>
              <p>
                {getCoursePracticeTopics(c.slug).length} topics ·{" "}
                {getCoursePracticeTopics(c.slug)
                  .reduce((n, t) => n + t.count, 0)
                  .toLocaleString()}{" "}
                questions
              </p>
              <Link className="btn small" href={"/practice/" + c.slug}>
                Choose a topic →
              </Link>
            </article>
          ))}
      </div>
    </div>
  );
}
export function VideoPlacements() {
  return (
    <section className="a-section oe-dashboard-films">
      <div className="section-head">
        <div>
          <div className="eyebrow">IDEAS IN MOTION</div>
          <h2>A different way to see it.</h2>
        </div>
        <span className="pill">Video placements</span>
      </div>
      <div className="learning-films">
        <FilmTile
          title="One idea, clearly explained."
          subtitle="An economics explainer · Recording to follow"
        />
        <FilmTile
          title="A conversation worth having."
          subtitle="An educator perspective · Recording to follow"
          kind="workshop"
        />
      </div>
    </section>
  );
}
