export type Card = { id: string; term: string; definition: string };
export type DeckInfo = {
  code: string;
  course: string;
  title: string;
  unit: number;
};
export type Session = {
  fresh: string[];
  review: string[];
  known: string[];
  untilReview: number;
};

const interval = 3;

export function newSession(cards: Pick<Card, "id">[]): Session {
  return {
    fresh: cards.map((card) => card.id),
    review: [],
    known: [],
    untilReview: interval,
  };
}

export function restoreSession(
  cards: Pick<Card, "id">[],
  saved: string | null,
): Session {
  if (!saved) return newSession(cards);
  try {
    const state = JSON.parse(saved);
    const remaining = new Set(cards.map((card) => card.id));
    // Consume each valid ID once and append newly imported terms in deck order.
    const readPile = (ids: unknown): string[] =>
      Array.isArray(ids)
        ? ids.filter((id) => typeof id === "string" && remaining.delete(id))
        : [];
    const known = readPile(state.known);
    const review = readPile(state.review);
    const fresh = readPile(state.fresh);
    const delay = state.untilReview;
    return {
      fresh: [...fresh, ...remaining],
      review,
      known,
      untilReview:
        Number.isInteger(delay) && delay >= 0 && delay <= interval
          ? delay
          : interval,
    };
  } catch {
    return newSession(cards);
  }
}

export function currentId(state: Session) {
  if (state.review.length && (!state.fresh.length || state.untilReview === 0))
    return state.review[0];
  return state.fresh[0];
}

export function rate(state: Session, id: string, known: boolean): Session {
  const review = state.review.filter((item) => item !== id);
  const mastered = state.known.filter((item) => item !== id);
  const isReview = state.review.includes(id);
  if (known) mastered.push(id);
  else review.push(id);
  // Allow fresh cards through even if every review is missed.
  const untilReview =
    isReview || !state.review.length
      ? interval
      : Math.max(0, state.untilReview - 1);
  return {
    fresh: state.fresh.filter((item) => item !== id),
    review,
    known: mastered,
    untilReview,
  };
}

export const sessionKey = (code: string) => `oe-flashcards-v1:${code}`;
export const lastDeckKey = (course: string) => `oe-flashcards-last:${course}`;
