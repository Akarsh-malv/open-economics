"use client";
import {
  ArrowRight,
  Award,
  Bookmark,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChartPie,
  ChartSpline,
  ChevronDown,
  Coins,
  Factory,
  Globe,
  Landmark,
  Scale,
  Search,
  Shuffle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Course } from "./dashboard";
import s from "./library.module.css";

type Props = {
  courses: Course[];
  focus?: string;
  custom: boolean;
  bookmarks: boolean;
  saved: string[];
  onBookmark: (code: string) => void;
};
const icons = [
  ChartNoAxesCombined,
  ChartSpline,
  BriefcaseBusiness,
  Award,
  Factory,
  Scale,
  Globe,
  Landmark,
  Coins,
];
const family = (name: string) => name.split(" ")[0];
const options = {
  all: "All cards",
  new: "Unlearned only",
  review: "Review due",
};
const base = "/learn/flashcards";
export function DeckLibrary({
  courses,
  focus,
  custom,
  bookmarks,
  saved,
  onBookmark,
}: Props) {
  const [search, setSearch] = useState("");
  const [progress, setProgress] = useState(true);
  const [picked, setPicked] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [include, setInclude] = useState<keyof typeof options>("all");
  const [shuffle, setShuffle] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const selection = courses.flatMap((c) =>
    c.units.filter((u) => picked.includes(u.code)),
  );
  const count = selection.reduce(
    (n, u) =>
      n +
      (include === "review"
        ? u.review
        : include === "new"
          ? u.ids.length - u.known
          : u.ids.length),
    0,
  );
  const visible = courses
    .filter((c) => !focus || family(c.course) === family(focus))
    .sort((a, b) => Number(b.course === focus) - Number(a.course === focus))
    .map((c) => ({
      ...c,
      units: c.units.filter(
        (u) =>
          (!bookmarks || saved.includes(u.code)) &&
          `${c.course} Unit ${u.unit} ${u.title} ${u.terms}`
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    }))
    .filter((c) => c.units.length);
  const heading = custom
    ? "Mix Units to Study"
    : bookmarks
      ? "Bookmarks"
      : focus
        ? `${family(focus)} Economics Decks`
        : "Unit Decks";
  const start = count ? (
    <Link
      className={s.primary}
      prefetch={false}
      href={`${base}?mix=${picked.join(",")}&include=${include}&shuffle=${Number(shuffle)}&quiz=${Number(quiz)}`}
    >
      <Shuffle size={15} />
      Mix &amp; Study {count} {count === 1 ? "Card" : "Cards"}
      <ArrowRight size={15} />
    </Link>
  ) : (
    <button type="button" className={s.primary} disabled>
      {picked.length ? "No matching cards" : "Select units to study"}
    </button>
  );
  const select = (codes: string[], checked: boolean) =>
    setPicked((prev) =>
      checked
        ? [...new Set([...prev, ...codes])]
        : prev.filter((code) => !codes.includes(code)),
    );
  return (
    <div className={s.library}>
      <div className={s.top}>
        <div>
          <h2>{heading}</h2>
          {custom && (
            <p>Choose units across courses to build a practice session.</p>
          )}
        </div>
        {custom ? (
          <div className={s.controls}>
            <button
              type="button"
              className={s.outline}
              disabled={!picked.length}
              onClick={() => setPicked([])}
            >
              Clear Selection
            </button>
            {start}
          </div>
        ) : (
          <div className={s.controls}>
            <label className={s.search}>
              <Search size={16} />
              <input
                type="search"
                aria-label="Search units"
                placeholder="Search units, topics, or terms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label className={s.switch}>
              <input
                type="checkbox"
                checked={progress}
                onChange={() => setProgress(!progress)}
              />
              View Progress
            </label>
          </div>
        )}
      </div>
      {custom && (
        <div className={s.banner}>
          <span aria-live="polite">
            Selected{" "}
            <b>
              {picked.length} {picked.length === 1 ? "unit" : "units"} &middot;{" "}
              {count} {count === 1 ? "card" : "cards"}
            </b>
          </span>
          <div className={s.group}>
            {(Object.keys(options) as (keyof typeof options)[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={include === key}
                onClick={() => setInclude(key)}
              >
                {options[key]}
              </button>
            ))}
          </div>
        </div>
      )}
      {!visible.length && (
        <p>
          {bookmarks && !saved.length
            ? "Use the bookmark icon in Decks to save a unit here."
            : "No matching units. Try a different term."}
        </p>
      )}
      <div className={custom ? s.columns : s.stack}>
        {visible.map((c) => {
          const codes = c.units.map((u) => u.code);
          const all = codes.every((code) => picked.includes(code));
          const closed = collapsed.includes(c.course) && !search;
          return (
            <section className={s.panel} key={c.course} aria-label={c.course}>
              <header>
                <div className={s.identity}>
                  <ChartPie size={20} />
                  <div>
                    <h3>{c.course}</h3>
                    <small>
                      {c.total.toLocaleString("en-US")} cards &middot; {c.count}{" "}
                      units
                    </small>
                  </div>
                </div>
                {custom ? (
                  <label className={s.outline}>
                    <input
                      type="checkbox"
                      checked={all}
                      onChange={(e) => select(codes, e.target.checked)}
                    />
                    Select All
                  </label>
                ) : (
                  <>
                    {progress && (
                      <div className={s.total}>
                        {c.known} / {c.total} cards known
                        <progress
                          aria-label={c.course}
                          value={c.known}
                          max={c.total}
                        />
                      </div>
                    )}
                    {!bookmarks && !search && (
                      <Link
                        className={s.primary}
                        href={`${base}?deck=${c.next.code}`}
                      >
                        {c.complete === c.count
                          ? "Review Course"
                          : c.known + c.review
                            ? "Resume Studying"
                            : "Start Studying"}
                        <ArrowRight size={14} />
                      </Link>
                    )}
                    {!search && (
                      <button
                        type="button"
                        aria-label={`Toggle ${c.course}`}
                        aria-expanded={!closed}
                        onClick={() =>
                          setCollapsed(
                            closed
                              ? collapsed.filter((name) => name !== c.course)
                              : [...collapsed, c.course],
                          )
                        }
                      >
                        <ChevronDown size={16} />
                      </button>
                    )}
                  </>
                )}
              </header>
              {!closed &&
                c.units.map((u) => {
                  const Icon = icons[(u.unit - 1) % icons.length];
                  const checked = picked.includes(u.code);
                  const active = u.review + u.known > 0;
                  const title = (
                    <span key={u.code} className={s.title}>
                      <Icon size={16} />
                      <span>
                        {u.unit}. {u.title}
                      </span>
                    </span>
                  );
                  const href = `${base}?deck=${u.code}`;
                  return custom ? (
                    <label
                      className={s.pick}
                      key={u.code}
                      data-checked={checked}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => select([u.code], e.target.checked)}
                      />
                      {title}
                      <small>
                        {u.ids.length} cards &middot; {u.known} known
                      </small>
                    </label>
                  ) : (
                    <div
                      key={u.code}
                      className={s.unit}
                      data-progress={progress}
                    >
                      <Link href={href} prefetch={false}>
                        {title}
                      </Link>
                      {progress && (
                        <>
                          <small>
                            {u.known} / {u.ids.length} cards known
                          </small>
                          <span className={s.status} data-active={active}>
                            {u.complete
                              ? "Complete"
                              : active
                                ? "In Progress"
                                : "Not Started"}
                          </span>
                          <div className={s.bar}>
                            <progress
                              aria-label={u.title}
                              value={u.known}
                              max={u.ids.length}
                            />
                            {Math.round((100 * u.known) / u.ids.length)}%
                          </div>
                        </>
                      )}
                      <div className={s.actions}>
                        <Link
                          prefetch={false}
                          className={active ? s.primary : s.outline}
                          href={href}
                        >
                          {u.complete
                            ? "Review"
                            : active
                              ? "Resume"
                              : "Start Unit"}
                          <ArrowRight size={13} />
                        </Link>
                        <button
                          type="button"
                          aria-label={`Bookmark ${u.code}`}
                          aria-pressed={saved.includes(u.code)}
                          onClick={() => onBookmark(u.code)}
                        >
                          <Bookmark
                            size={16}
                            fill={
                              saved.includes(u.code) ? "currentColor" : "none"
                            }
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </section>
          );
        })}
      </div>
      {custom && (
        <div className={s.dock}>
          <div>
            <b>
              Mixing {picked.length} {picked.length === 1 ? "unit" : "units"}
            </b>
            <small>
              {count} {count === 1 ? "card" : "cards"} &middot; Progress saved
              separately
            </small>
          </div>
          <label className={s.switch}>
            Shuffle Order
            <input
              type="checkbox"
              checked={shuffle}
              onChange={() => setShuffle(!shuffle)}
            />
          </label>
          <div className={s.group}>
            <button
              type="button"
              aria-pressed={!quiz}
              onClick={() => setQuiz(false)}
            >
              Learn (Flashcards)
            </button>
            <button
              type="button"
              aria-pressed={quiz}
              onClick={() => setQuiz(true)}
            >
              Quiz
            </button>
          </div>
          {start}
        </div>
      )}
    </div>
  );
}
