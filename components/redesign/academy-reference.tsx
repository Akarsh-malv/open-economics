"use client";

import { ArrowRight, Bookmark, Info, LayoutGrid, Play } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useRef, useState } from "react";
import blueprint from "@/lib/redesign/academy-content.json";
import { courseArtwork } from "@/lib/redesign/course-art";
import { useCourseFamily } from "@/lib/redesign/course-family";
import type { HistoryRow } from "@/lib/redesign/history";

const pathways = [
  {
    id: "macro",
    title: "AP Macroeconomics",
    tag: "AP",
    family: "AP",
    learn: "/course/ap-macroeconomics",
    practice: "/practice/ap-macro",
  },
  {
    id: "micro",
    title: "AP Microeconomics",
    tag: "AP",
    family: "AP",
    learn: "/course/ap-microeconomics",
    practice: "/practice/ap-micro",
  },
  {
    id: "ib",
    title: "IB Economics",
    tag: "IB · SL & HL",
    family: "IB",
    learn: "/courses?family=IB",
    practice: "/practice/ib",
  },
  {
    id: "alevel",
    title: "Cambridge Economics",
    tag: "AS & A LEVEL",
    family: "A-level",
    learn: "/course/a-level-economics",
    practice: "/practice/a-level",
  },
  {
    id: "foundations",
    title: "Economics Foundations",
    tag: "OPEN LEARNING",
    family: "All",
    learn: "/learn/lessons",
    practice: "/practice/ap-micro",
  },
  {
    id: "olympiad",
    title: "Olympiad Preparation",
    tag: "COMPETITION",
    family: "All",
    learn: "/learn/olympiad",
    practice: "/learn/olympiad",
  },
] as const;

export function PathwayCards({
  mode = "learn",
  heading = false,
}: {
  mode?: "learn" | "practice";
  heading?: boolean;
}) {
  const [family] = useCourseFamily();
  const visible = pathways.filter(
    (course) => family === "All" || course.family === family,
  );
  return (
    <section
      className="oe-pathways"
      aria-label={mode === "learn" ? "Your courses" : "Practice courses"}
    >
      {heading && (
        <div className="section-head">
          <h2>
            <LayoutGrid size={21} />
            Your courses
          </h2>
          <span className="pill">{visible.length} pathways</span>
        </div>
      )}
      <div className="oe-pathway-grid">
        {visible.map(({ id, title, tag, ...course }) => (
          <Link
            className={`oe-pathway-card tone-${id}`}
            key={id}
            href={course[mode]}
          >
            <small>{tag}</small>
            <h3>{title}</h3>
            <span className="oe-pathway-open">
              {id === "olympiad" ? "Explore" : "Open"}
              <ArrowRight size={13} />
            </span>
            <span className="oe-pathway-art" aria-hidden="true">
              <img src={courseArtwork(id).icon} alt="" loading="lazy" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function AcademyNotice({ children }: { children: ReactNode }) {
  return (
    <div className="oe-academy-notice">
      <Info size={18} />
      <p>{children}</p>
    </div>
  );
}

export function SavedHistoryPanels({ rows }: { rows: HistoryRow[] }) {
  const saved = rows.flatMap((row) => row.bookmarks.map((id) => ({ row, id })));
  const mistakes = rows.flatMap((row) =>
    Object.entries(row.attempts)
      .filter(([, answer]) => !answer.correct)
      .map(([id]) => ({ row, id: Number(id) })),
  );
  return (
    <>
      <div className="oe-saved-columns">
        {[
          {
            id: "saved",
            title: "Saved questions",
            count: `${saved.length} saved`,
            items: saved,
            empty: "Nothing saved yet.",
            description:
              "Save a question in the practice bank to come back to it here.",
          },
          {
            id: "mistakes",
            title: "Review mistakes",
            count: `${mistakes.length} to revisit`,
            items: mistakes,
            empty: "A fresh start.",
            description:
              "Questions you get wrong will appear here so you can try them again.",
          },
        ].map((group) => (
          <section
            className="oe-review-panel"
            key={group.id}
            aria-label={group.title}
          >
            <div className="section-head">
              <h2>{group.title}</h2>
              <span className="pill">{group.count}</span>
            </div>
            {group.items.length ? (
              <div className="oe-review-entries">
                {group.items.map(({ row, id }) => (
                  <Link
                    className="lesson-row"
                    key={`${row.course}-${row.topic}-${id}`}
                    href={`/practice/${row.course}/${row.topic}?q=${id}`}
                  >
                    <span>
                      <strong>{row.title}</strong>
                      <small>
                        {row.courseName} · Question {id}
                      </small>
                    </span>
                    <ArrowRight size={18} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="oe-review-empty">
                <Bookmark size={31} strokeWidth={1.6} />
                <h3>{group.empty}</h3>
                <p>{group.description}</p>
                <Link className="btn" href="/practice">
                  Open practice
                  <ArrowRight size={22} />
                </Link>
              </div>
            )}
          </section>
        ))}
      </div>
      <AcademyNotice>
        Saved questions and mistakes reflect your actual practice history on
        this device. Clearing browser data removes these records.
      </AcademyNotice>
    </>
  );
}

export function SpecialismCards({ full = false }: { full?: boolean }) {
  return (
    <div
      className={"specialism-grid oe-specialism-cards" + (full ? " full" : "")}
    >
      {blueprint.specialisms.map((course) => (
        <Link
          className="specialism-card"
          href={"/learn/specialism/" + course.id}
          key={course.id}
        >
          <div className={"subject-art " + course.art} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div>
            <small>
              {full ? course.tag.toUpperCase() : "SPECIALIST COURSE"}
            </small>
            <h3>{course.name}</h3>
            <p>{course.desc}</p>
            {full && (
              <span className="text-link">
                Explore the course
                <ArrowRight size={16} />
              </span>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}

export function SpecialismsPage() {
  return (
    <div className="academy-content oe-reference-page oe-specialisms-page">
      <header className="oe-page-heading">
        <div className="eyebrow">ECONOMICS HAS MANY LENSES</div>
        <h1>Follow your curiosity.</h1>
        <p>
          Four specialist courses, each beginning with a question about the
          world.
        </p>
      </header>
      <SpecialismCards full />
      <AcademyNotice>
        Explore a question, connect the ideas and deepen your understanding.
      </AcademyNotice>
    </div>
  );
}

export function OlympiadArtwork({ studio = false }: { studio?: boolean }) {
  if (studio)
    return (
      <div className="olympiad-art oe-studio-artwork" aria-hidden="true">
        <div className="oe-studio-rings">
          <span className="medal-ring" />
          <span className="medal-ring second" />
        </div>
        <strong className="oe-studio-motto">
          REASON.
          <br />
          APPLY.
          <br />
          DEFEND.
        </strong>
      </div>
    );
  return (
    <div className="olympiad-art" aria-hidden="true">
      <div className="oe-olympiad-rings">
        <span className="medal-ring" />
        <span className="medal-ring second" />
      </div>
      <span className="oe-olympiad-words">
        THINK.
        <br />
        CONNECT.
        <br />
        EXPLAIN.
      </span>
    </div>
  );
}

export function FilmTile({
  title,
  subtitle,
  kind = "concept",
}: {
  title: string;
  subtitle: string;
  kind?: "concept" | "workshop";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={"film-tile " + kind}
        onClick={() => dialog.current?.showModal()}
        aria-label={`View video: ${title}`}
      >
        <span className="film-shade" />
        <span className="play-disc">
          <Play size={21} />
        </span>
        <span className="film-meta">
          <small>{kind === "workshop" ? "OEP FILM" : "OEP FILM"}</small>
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </span>
      </button>
      <dialog ref={dialog} className="oe-dialog" aria-label={title}>
        <h2>{title}</h2>
        <p>
          The recording is being prepared. Captions and a transcript will
          accompany the video.
        </p>
        <button
          type="button"
          className="btn small"
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
      </dialog>
    </>
  );
}

export function OlympiadStudio() {
  return (
    <div className="academy-content oe-reference-page oe-olympiad-development">
      <div className="oe-olympiad-status">
        <span>OEP LEARN / OLYMPIAD STUDIO</span>
        <span className="oe-development-badge">Under development</span>
      </div>
      <section
        className="oe-olympiad-development-hero"
        aria-labelledby="olympiad-development-title"
      >
        <div className="oe-olympiad-development-copy">
          <h1 id="olympiad-development-title">
            Building the future
            <br />
            of Olympiad Studio.
          </h1>
          <p className="oe-development-lead">
            We’re working with our international partners to bring Olympiad
            Studio to life.
          </p>
          <p>
            We’re developing a preparation space for ambitious economics
            learners, bringing together economic reasoning, financial literacy
            and case analysis. Through original problems, interactive tools and
            opportunities to explain your thinking, the studio will help you
            reason, apply and defend.
          </p>
          <div className="actions">
            <a
              className="btn small"
              href="https://www.instagram.com/open_economics/?hl=en"
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow OEP for updates <ArrowRight size={17} />
            </a>
            <Link className="text-link" href="/work">
              Explore our work <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <OlympiadArtwork studio />
      </section>
      <div className="oe-olympiad-development-footer">
        The Open Economics Project · Open knowledge. Shared opportunity.
      </div>
    </div>
  );
}

export function OlympiadCase() {
  return (
    <div className="academy-content oe-reference-page">
      <header className="oe-page-heading">
        <div className="eyebrow">CASE ANALYSIS</div>
        <h1>A library. A budget. A choice.</h1>
        <p>
          A community library has a hypothetical $1,200 learning budget. It can
          run six $200 workshops for 15 students each, or provide 40 individual
          $30 learning packs. Workshop attendance may overlap.
        </p>
      </header>
      <div className="oe-studio-columns">
        <section className="panel">
          <h2>Make a recommendation.</h2>
          <ol className="case-prompts">
            <li>What outcome should the library prioritize?</li>
            <li>Which costs and benefits are missing?</li>
            <li>Can 90 workshop places be treated as 90 unique learners?</li>
            <li>What evidence would change your decision?</li>
          </ol>
        </section>
        <section className="panel">
          <div className="eyebrow">THINK BEFORE REVEALING</div>
          <details>
            <summary>Compare the costs</summary>
            <p>
              Workshops cost $1,200 / 90 = $13.33 per attendance place. Learning
              packs cost $30 each. Attendance places may repeat, while packs do
              not guarantee use or learning.
            </p>
          </details>
          <details>
            <summary>What makes a strong recommendation?</summary>
            <p>
              Define the intended outcome, consider accessibility and repeat
              attendance, state uncertainty, and propose a small pilot with
              evidence collection. A lower cost per place alone does not
              establish greater impact.
            </p>
          </details>
        </section>
      </div>
      <Link className="text-link a-section" href="/learn/olympiad">
        Back to the studio
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
