"use client";

import {
  ArrowRight,
  BookOpen,
  ChartLine,
  CheckCircle2,
  Copy,
  Flame,
  LayoutGrid,
  Lightbulb,
  List,
  Plus,
  RotateCcw,
  TrendingUp,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { activity } from "@/lib/flashcards/activity";
import {
  lastDeckKey,
  restoreSession,
  sessionKey,
} from "@/lib/flashcards/session";
import { DeckLibrary } from "./deck-library";
import styles from "./flashcards.module.css";

type Deck = {
  terms: string;
  title: string;
  code: string;
  course: string;
  unit: number;
  ids: string[];
};

function summarize(decks: Deck[], storage?: Storage) {
  return [...new Set(decks.map((deck) => deck.course))].map((course) => {
    const units = decks
      .filter((deck) => deck.course === course)
      .map((deck) => {
        const session = restoreSession(
          deck.ids.map((id) => ({ id })),
          storage?.getItem(sessionKey(deck.code)) ?? null,
        );
        return {
          ...deck,
          known: session.known.length,
          review: session.review.length,
          complete: session.known.length === deck.ids.length,
        };
      });
    const last = storage?.getItem(lastDeckKey(course));
    const next =
      units.find((unit) => unit.code === last && !unit.complete) ??
      units.find((unit) => !unit.complete && (unit.known || unit.review)) ??
      units.find((unit) => !unit.complete) ??
      units[0];
    return {
      course,
      next,
      units,
      count: units.length,
      total: units.reduce((sum, u) => sum + u.ids.length, 0),
      known: units.reduce((sum, u) => sum + u.known, 0),
      review: units.reduce((sum, u) => sum + u.review, 0),
      complete: units.filter((u) => u.complete).length,
    };
  });
}

export type Course = ReturnType<typeof summarize>[number];
export function Dashboard({
  decks,
  view,
  focus,
}: {
  decks: Deck[];
  view: string;
  focus?: string;
}) {
  const [courses, setCourses] = useState(() => summarize(decks));
  const [filter, setFilter] = useState("All Courses");
  const [list, setList] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  const [daily, setDaily] = useState({ streak: 0, today: 0 });
  const [error, setError] = useState(false);
  useEffect(() => {
    const refresh = () => {
      try {
        setCourses(summarize(decks, window.localStorage));
        const data = activity();
        setDaily({ streak: data.streak, today: data.cards.length });
        setSaved(
          decks
            .filter(
              (d) => localStorage.getItem(`oe-bookmark:${d.code}`) === "1",
            )
            .map((d) => d.code),
        );
        setError(false);
      } catch {
        setError(true);
      }
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [decks]);
  const known = courses.reduce((sum, c) => sum + c.known, 0);
  const review = courses.reduce((sum, c) => sum + c.review, 0);
  const studied = known + review;
  const mastery = studied ? Math.round((known / studied) * 100) : 0;
  const stats = [
    {
      label: "Cards studied",
      value: studied,
      Icon: TrendingUp,
      detail: `+${daily.today} today`,
    },
    {
      label: "Known cards",
      value: known,
      Icon: CheckCircle2,
      detail: `${mastery}% mastery`,
    },
    {
      label: "Need to study",
      value: review,
      Icon: RotateCcw,
      detail: review ? "Queued for review" : "No reviews due",
    },
    {
      label: "Units complete",
      value: courses.reduce((sum, c) => sum + c.complete, 0),
      Icon: Trophy,
      detail: `Across ${decks.length} units`,
    },
  ];
  const custom = view === "custom";
  const bookmarks = view === "bookmarks";
  const library = custom || bookmarks || view === "decks";
  const visible = courses.filter(
    (c) =>
      filter === "All Courses" ||
      (filter === "In Progress"
        ? c.known + c.review > 0 && c.known < c.total
        : filter === "Completed"
          ? c.known === c.total
          : !c.known && !c.review),
  );
  const toggle = (arr: string[], code: string) =>
    arr.includes(code) ? arr.filter((item) => item !== code) : [...arr, code];
  return (
    <section className={styles.home} aria-label="Flashcard overview">
      {error && (
        <p role="alert">
          Browser storage unavailable. Some progress may be missing.
        </p>
      )}
      {!library && (
        <>
          <section aria-label="Your Stats" className={styles.stats}>
            <div className={styles.row}>
              <div>
                <small>Your Learning Overview</small>
                <h2>Your Stats</h2>
              </div>
              <span className={styles.streak}>
                <Flame size={15} />
                {daily.streak} Day Streak
              </span>
            </div>
            <dl>
              {stats.map(({ label, value, Icon, detail }, index) => (
                <div key={label}>
                  <dt>
                    <Icon size={17} />
                    {label}
                    <small>{detail}</small>
                  </dt>
                  <dd>{value.toLocaleString("en-US")}</dd>
                  {index === 0 && (
                    <span
                      className={styles.ring}
                      style={{
                        background: `conic-gradient(#4085ff ${mastery}%,#ffffff18 0)`,
                      }}
                    />
                  )}
                </div>
              ))}
            </dl>
          </section>
          <div className={styles.toolbar}>
            <h2>Choose a course</h2>
            <div className={styles.filters}>
              {["All Courses", "In Progress", "Not Started", "Completed"].map(
                (f) => (
                  <button
                    type="button"
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ),
              )}
              <div>
                <button
                  type="button"
                  aria-pressed={!list}
                  onClick={() => setList(false)}
                >
                  <LayoutGrid size={14} />
                  Grid
                </button>
                <button
                  type="button"
                  aria-pressed={list}
                  onClick={() => setList(true)}
                >
                  <List size={14} />
                  List
                </button>
              </div>
            </div>
          </div>
          <div className={styles.grid} data-list={list}>
            {visible.map((c) => {
              const { course, next, count, total, known } = c;
              const Icon = next.code.startsWith("MA") ? ChartLine : BookOpen;
              return (
                <Link
                  key={course}
                  href={`/learn/flashcards?course=${c.units[0].code}`}
                  className={styles.course}
                  data-family={next.code.replace(/\d/g, "")}
                >
                  <div className={styles.identity}>
                    <Icon size={18} />
                    <div>
                      <small>
                        {count} units &middot; {total.toLocaleString("en-US")}{" "}
                        cards
                      </small>
                      <strong>{course}</strong>
                    </div>
                  </div>
                  <div className={styles.meter}>
                    {known} known
                    <progress
                      className={styles.progress}
                      aria-label={course}
                      max={total}
                      value={known}
                    />
                  </div>
                  <span className={styles.cta}>
                    View Units <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
            {filter === "All Courses" && (
              <Link
                href="/learn/flashcards?view=custom"
                className={styles.course}
                data-custom
              >
                <div className={styles.identity}>
                  <Copy size={17} />
                  <div>
                    <small>Custom deck</small>
                    <strong>Custom Study</strong>
                  </div>
                </div>
                <div className={styles.meter}>Mix cards across any course</div>
                <span className={styles.cta}>
                  <Plus size={15} />
                  Create Deck
                </span>
              </Link>
            )}
          </div>
          {!visible.length && <p>No courses match this filter yet.</p>}
          <p className={styles.note}>
            <Lightbulb size={16} />
            Course progress is saved in this browser. Each card counts once per
            unit, even when reviewed.
          </p>
        </>
      )}
      {library && (
        <DeckLibrary
          courses={courses}
          focus={focus}
          custom={custom}
          bookmarks={bookmarks}
          saved={saved}
          onBookmark={(code) => {
            try {
              localStorage.setItem(
                `oe-bookmark:${code}`,
                saved.includes(code) ? "0" : "1",
              );
              setSaved(toggle(saved, code));
            } catch {
              setError(true);
            }
          }}
        />
      )}
    </section>
  );
}
