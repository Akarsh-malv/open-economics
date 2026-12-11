export const impactFigures = {
  learnersServed: 18_300,
  countries: 103,
  redistributedValue: 34_000,
  activePartnerships: 53,
  lifetimeViews: 5_200_000,
} as const;

export const learnerCount = `${impactFigures.learnersServed / 1000}K`;
export const viewCount = `${impactFigures.lifetimeViews / 1_000_000}M`;

export const impactMetrics = [
  {
    value: learnerCount,
    label: "Learners",
  },
  {
    value: `$${impactFigures.redistributedValue.toLocaleString("en-US")}+`,
    label: "Economic value redistributed",
  },
  {
    value: String(impactFigures.activePartnerships),
    label: "NGO and institutional partnerships",
  },
  {
    value: viewCount,
    label: "Website views",
  },
] as const;
