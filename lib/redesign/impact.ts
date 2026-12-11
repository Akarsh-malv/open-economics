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
    caption: `Learners across ${impactFigures.countries} countries`,
    description: `Across ${impactFigures.countries} countries`,
  },
  {
    value: `$${impactFigures.redistributedValue.toLocaleString("en-US")}+`,
    label: "Economic value redistributed",
    caption: "Economic value redistributed to student learners worldwide",
    description: "To student learners worldwide",
  },
  {
    value: String(impactFigures.activePartnerships),
    label: "NGO and institutional partnerships",
    caption: "NGO and institutional partnerships worldwide",
    description: "Worldwide",
  },
  {
    value: viewCount,
    label: "Website views",
    caption: "Lifetime website views",
    description: "Lifetime total",
  },
] as const;
