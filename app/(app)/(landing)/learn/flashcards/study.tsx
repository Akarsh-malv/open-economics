"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { recordStudy } from "@/lib/flashcards/activity";
import {
  type Card,
  currentId,
  type DeckInfo,
  lastDeckKey,
  newSession,
  rate,
  restoreSession,
  type Session,
  sessionKey,
} from "@/lib/flashcards/session";
import styles from "./flashcards.module.css";

type Props = {
  catalogue: DeckInfo[];
  code: string;
  cards: Card[];
  selected?: string;
  include: "all" | "new" | "review";
  shuffle: boolean;
  quiz: boolean;
};

function randomize(ids: string[]) {
  const result = [...ids];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function Study(props: Props) {
  const { cards, include, code } = props;
  const [subset, setSubset] = useState<Card[] | null>(null);
  useEffect(() => {
    if (include === "all") return;
    const allowed = new Set<string>();
    try {
      for (const unit of code.split("-").slice(1)) {
        const prefix = `${unit}:`;
        const local = cards
          .filter((c) => c.id.startsWith(prefix))
          .map((c) => ({ id: c.id.slice(prefix.length) }));
        const saved = restoreSession(
          local,
          localStorage.getItem(sessionKey(unit)),
        );
        for (const id of include === "review"
          ? saved.review
          : [...saved.fresh, ...saved.review])
          allowed.add(prefix + id);
      }
      setSubset(cards.filter((c) => allowed.has(c.id)));
    } catch {
      setSubset([]);
    }
  }, [cards, include, code]);
  if (include !== "all" && !subset) return <p>Loading selected cards...</p>;
  if (include !== "all" && !subset?.length)
    return (
      <section>
        No matching cards.{" "}
        <Link href="/learn/flashcards?view=custom">Change selection</Link>
      </section>
    );
  return <SessionView {...props} cards={subset ?? cards} />;
}

function SessionView({
  catalogue,
  code,
  cards,
  selected,
  include,
  shuffle,
  quiz,
}: Props) {
  const router = useRouter();
  const deck = catalogue.find((item) => item.code === code)!;
  const courses = [...new Set(catalogue.map((item) => item.course))];
  const mixed = code.startsWith("mix-");
  const key =
    sessionKey(code) +
    (include === "all" ? "" : `:${include}`) +
    (quiz ? ":quiz" : "");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [exit, setExit] = useState<{
    card: Card;
    flipped: boolean;
    known: boolean;
    serial: number;
  } | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [target, setTarget] = useState(selected);
  const [flipped, setFlipped] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      const restored = restoreSession(cards, localStorage.getItem(key));
      if (shuffle) restored.fresh = randomize(restored.fresh);
      setSession(restored);
    } catch {
      setStorageError(true);
      setSession(newSession(cards));
    }
  }, [cards, key, shuffle]);

  const id = target ?? (session && currentId(session));
  const card = cards.find((item) => item.id === id);
  const save = useCallback(
    (next: Session) => {
      setSession(next);
      setAnswer("");
      setResult(null);
      setTarget(undefined);
      setFlipped(false);
      try {
        localStorage.setItem(key, JSON.stringify(next));
        localStorage.setItem(lastDeckKey(deck.course), code);
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    },
    [key, deck.course, code],
  );

  const grade = useCallback(
    (known: boolean) => {
      if (!session || !id || !card) return;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setExit((prev) => ({
          card,
          flipped,
          known,
          serial: (prev?.serial ?? 0) + 1,
        }));
      }
      save(rate(session, id, known));
      try {
        recordStudy(code.startsWith("mix-") ? id : `${code}:${id}`);
      } catch {
        setStorageError(true);
      }
      if (target)
        window.history.replaceState(null, "", `/learn/flashcards?deck=${code}`);
    },
    [session, id, save, target, code, card, flipped],
  );

  useLayoutEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (
        quiz ||
        !card ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.isComposing ||
        event.defaultPrevented
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest(
          "input, textarea, select, [contenteditable=true], form, [inert]",
        )
      )
        return;
      if (document.querySelector("main[inert], dialog[open]")) return;
      if (event.key !== " " && event.key !== "1" && event.key !== "2") return;
      event.preventDefault();
      if (event.repeat) return;
      if (event.key === " ") setFlipped((value) => !value);
      else grade(event.key === "1");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [card, grade, quiz]);

  const open = (nextCode: string) =>
    router.push(`/learn/flashcards?deck=${nextCode}`);
  return (
    <section aria-label="Study flashcards">
      <Link href="/learn/flashcards" className={styles.back}>
        &larr; All courses
      </Link>
      {mixed ? (
        <div className={styles.mixHeader}>
          <h2>Custom {quiz ? "Quiz" : "Study"}</h2>
          <Link href="/learn/flashcards?view=custom">Mix units</Link>
        </div>
      ) : (
        <div className={styles.selectors}>
          <label>
            Course
            <select
              aria-label="Course"
              value={deck.course}
              onChange={(event) =>
                open(
                  catalogue.find((item) => item.course === event.target.value)!
                    .code,
                )
              }
            >
              {courses.map((course) => (
                <option key={course}>{course}</option>
              ))}
            </select>
          </label>
          <label>
            Unit
            <select
              aria-label="Unit"
              value={code}
              onChange={(event) => open(event.target.value)}
            >
              {catalogue
                .filter((item) => item.course === deck.course)
                .map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.unit}. {item.title}
                  </option>
                ))}
            </select>
          </label>
        </div>
      )}
      {!session ? (
        <p role="status">Loading deck…</p>
      ) : (
        <>
          <div className={styles.line}>
            <span>
              {session.known.length} of {cards.length} known
            </span>
            <span>
              {session.fresh.length} new · {session.review.length} to study
            </span>
          </div>
          <progress
            className={styles.progress}
            aria-label="Cards known"
            value={session.known.length}
            max={cards.length}
          />
          <div className={styles.stage}>
            {card && quiz ? (
              <form
                className={styles.quiz}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (result !== null) {
                    grade(result);
                    return;
                  }
                  const clean = (value: string) =>
                    value.trim().toLowerCase().replace(/\s+/g, " ");
                  setResult(clean(answer) === clean(card.term));
                }}
              >
                <strong>Which term matches this definition?</strong>
                <p>{card.definition}</p>
                <input
                  aria-label="Your answer"
                  placeholder="Type the term"
                  value={answer}
                  readOnly={result !== null}
                  onChange={(e) => setAnswer(e.target.value)}
                />
                {result !== null && (
                  <div role="status">
                    {result ? "Correct" : `Answer: ${card.term}`}
                  </div>
                )}
                <button type="submit" disabled={!answer.trim()}>
                  {result === null ? "Check answer" : "Next question"}
                </button>
              </form>
            ) : card ? (
              <button
                type="button"
                className={styles.flip}
                aria-label="Flip flashcard"
                aria-pressed={flipped}
                aria-keyshortcuts="Space"
                onClick={() => setFlipped((value) => !value)}
              >
                <span key={card.id} className={styles.faces}>
                  {[false, true].map((back) => (
                    <span
                      key={String(back)}
                      aria-hidden={back !== flipped}
                      className={styles.card}
                    >
                      <span className={styles.side}>
                        {back ? "Definition" : "Term"}
                        {session.review.includes(card.id) && " \u00b7 Review"}
                      </span>
                      <span className={back ? styles.definition : styles.term}>
                        {back ? card.definition : card.term}
                      </span>
                      <span className={styles.flipHint}>
                        Click or press <kbd>Space</kbd> to flip
                      </span>
                    </span>
                  ))}
                </span>
              </button>
            ) : (
              <div className={styles.finished}>
                <h2>Deck complete</h2>
                <p>You marked all {cards.length} terms as known.</p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    const reset = newSession(cards);
                    if (shuffle) reset.fresh = randomize(reset.fresh);
                    save(reset);
                  }}
                >
                  Study again
                </button>
              </div>
            )}
            {exit && (
              <div
                key={exit.serial}
                aria-hidden
                className={styles.outgoing}
                data-known={exit.known}
                onAnimationEnd={() => setExit(null)}
              >
                <span
                  className={exit.flipped ? styles.definition : styles.term}
                >
                  {exit.flipped ? exit.card.definition : exit.card.term}
                </span>
              </div>
            )}
          </div>
          {card && !quiz && (
            <div className={styles.actions}>
              <button
                type="button"
                aria-keyshortcuts="1"
                onClick={() => grade(true)}
              >
                <kbd>1</kbd> I know this
              </button>
              <button
                type="button"
                aria-keyshortcuts="2"
                onClick={() => grade(false)}
              >
                <kbd>2</kbd> Need to study
              </button>
            </div>
          )}
          <p className={styles.note} role="status">
            {storageError
              ? "Browser storage is unavailable. Progress lasts for this session."
              : "Progress is saved in this browser. Missed cards return after three new cards or when the new cards run out."}
          </p>
        </>
      )}
    </section>
  );
}
