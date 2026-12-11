const key = "oe-flashcard-activity";
function day(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
}
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      Array.isArray(data?.cards) &&
      Number.isInteger(data.streak) &&
      typeof data.date === "string"
    )
      return data as { date: string; cards: string[]; streak: number };
  } catch {}
  return { date: "", cards: [], streak: 0 };
}
export function activity() {
  const data = read();
  const now = new Date();
  if (data.date === day(now)) return data;
  const today = day(now);
  now.setDate(now.getDate() - 1);
  return {
    date: today,
    cards: [] as string[],
    streak: data.date === day(now) ? data.streak : 0,
  };
}
export function recordStudy(id: string) {
  const data = activity();
  if (!data.cards.length) data.streak++;
  if (!data.cards.includes(id)) data.cards.push(id);
  localStorage.setItem(key, JSON.stringify(data));
}
