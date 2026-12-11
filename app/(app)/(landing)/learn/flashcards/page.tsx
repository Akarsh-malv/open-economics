import { Bookmark, BookOpen, Layers3, Pencil, Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import decks from "@/lib/flashcards/decks.json";
import { buildPublicMetadata } from "@/lib/seo";
import { Dashboard } from "./dashboard";
import styles from "./flashcards.module.css";
import { Study } from "./study";

export const metadata = buildPublicMetadata({
  title: "Flashcards · OEP Learn",
  description:
    "Study economics terms by course and unit and revisit the ones you need to practice.",
  path: "/learn/flashcards",
});

const catalogue = decks.map(({ code, course, title, unit }) => ({
  code,
  course,
  title,
  unit,
}));
type Params = {
  course?: string;
  include?: string;
  shuffle?: string;
  quiz?: string;
  deck?: string;
  term?: string;
  q?: string;
  view?: string;
  mix?: string;
};

function SearchResults({ query, code }: { query: string; code?: string }) {
  const words = query.toLowerCase().split(/\s+/);
  const results = decks.flatMap((deck) => {
    const unit =
      `${deck.course} Unit ${deck.unit} ${deck.title} ${deck.code}`.toLowerCase();
    const terms = deck.cards.filter((card) => {
      const text =
        `${unit} ${card.term} ${card.aliases} ${card.definition}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
    return terms.length ? [{ deck, terms }] : [];
  });
  return (
    <section aria-label="Search results" className={styles.results}>
      <div className={styles.line}>
        <h2>
          {results.length} matching {results.length === 1 ? "deck" : "decks"}
        </h2>
        <Link
          href={code ? `/learn/flashcards?deck=${code}` : "/learn/flashcards"}
        >
          {code ? "Back to study" : "All courses"}
        </Link>
      </div>
      {results.length === 0 && (
        <p>No matches for “{query}”. Try another term or unit.</p>
      )}
      {results.map(({ deck, terms }) => (
        <div key={deck.code} className={styles.result}>
          <Link href={`/learn/flashcards?deck=${deck.code}`} prefetch={false}>
            <small>
              {deck.course} · Unit {deck.unit}
            </small>
            <strong>{deck.title}</strong>
          </Link>
          <details>
            <summary>
              {terms.length} matching {terms.length === 1 ? "card" : "cards"}
            </summary>
            <ul>
              {terms.map((card) => (
                <li key={card.id}>
                  <Link
                    prefetch={false}
                    href={`/learn/flashcards?deck=${deck.code}&term=${card.id}`}
                  >
                    {card.term}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </div>
      ))}
    </section>
  );
}

export default async function FlashcardsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const selected = typeof params.mix === "string" ? params.mix.split(",") : [];
  const units = decks.filter((d) => selected.includes(d.code));
  if (params.mix && (!units.length || units.length !== selected.length))
    notFound();
  const mix = units.length
    ? {
        code: `mix-${units.map((d) => d.code).join("-")}`,
        course: "Custom Study",
        unit: 1,
        title: units.map((d) => d.code).join(" + "),
        cards: Array.from(
          { length: Math.max(...units.map((d) => d.cards.length)) },
          (_, i) =>
            units.flatMap((d) =>
              d.cards[i]
                ? [{ ...d.cards[i], id: `${d.code}:${d.cards[i].id}` }]
                : [],
            ),
        ).flat(),
      }
    : null;
  const deck = mix ?? decks.find((item) => item.code === params.deck);
  const focus = decks.find((d) => d.code === params.course);
  if (params.course && !focus) notFound();
  const view = focus ? "decks" : (params.view ?? "courses");
  const browsing =
    !query && !deck && ["custom", "decks", "bookmarks"].includes(view);
  const tabs = [
    ["courses", "Courses", BookOpen],
    ["decks", "Decks", Layers3],
    ["custom", "Custom Study", Pencil],
    ["bookmarks", "Bookmarks", Bookmark],
  ] as const;
  if (
    (params.deck !== undefined && !deck) ||
    (params.term && !deck?.cards.some((card) => card.id === params.term))
  )
    notFound();
  return (
    <div className={`academy-content ${styles.page}`}>
      <header className={styles.heading}>
        <nav aria-label="Flashcard tools" className={styles.tabs}>
          {tabs.map(([id, label, Icon]) => (
            <Link
              key={id}
              aria-current={
                !query && (mix ? "custom" : deck ? "decks" : view) === id
                  ? "page"
                  : undefined
              }
              href={
                id === "courses"
                  ? "/learn/flashcards"
                  : `/learn/flashcards?view=${id}`
              }
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </nav>
        {!browsing && (
          <form
            key={query}
            action="/learn/flashcards"
            className={styles.search}
          >
            {deck && !mix && (
              <input type="hidden" name="deck" value={deck.code} />
            )}
            <input
              type="search"
              name="q"
              aria-label="Search flashcards"
              placeholder="Search all terms and decks"
              defaultValue={query}
            />
            <button type="submit" aria-label="Search">
              <Search size={19} aria-hidden="true" />
            </button>
          </form>
        )}
      </header>
      {query ? (
        <SearchResults query={query} code={mix ? undefined : deck?.code} />
      ) : !deck ? (
        <Dashboard
          key={view + (focus?.code ?? "")}
          focus={focus?.course}
          view={view}
          decks={decks.map(({ code, course, unit, title, cards }) => ({
            code,
            course,
            unit,
            title,
            terms:
              browsing && view !== "custom"
                ? cards.map((c) => c.term).join(" ")
                : "",
            ids: cards.map((card) => card.id),
          }))}
        />
      ) : (
        <Study
          include={
            mix && (params.include === "review" || params.include === "new")
              ? params.include
              : "all"
          }
          shuffle={!!mix && params.shuffle === "1"}
          quiz={!!mix && params.quiz === "1"}
          key={JSON.stringify(params)}
          catalogue={
            mix
              ? [
                  ...catalogue,
                  {
                    code: mix.code,
                    course: mix.course,
                    title: mix.title,
                    unit: 1,
                  },
                ]
              : catalogue
          }
          code={deck.code}
          cards={deck.cards.map(({ id, term, definition }) => ({
            id,
            term,
            definition,
          }))}
          selected={params.term}
        />
      )}
    </div>
  );
}
