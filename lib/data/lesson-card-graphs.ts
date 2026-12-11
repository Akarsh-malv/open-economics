import "server-only";

// Each entry places a model on card 1 or on the specific card that teaches
// the mechanism. Source numbers keep placements consistent across courses.
type Placement = string | readonly [source: string, card: number];

const placements: Record<string, Placement[]> = {
  "comparative-advantage": ["269", "270", "271"],
  "supply-and-demand": ["013", "015", "016"],
  "change-in-demand": [["011", 4]],
  "change-in-supply": [["012", 3]],
  "simultaneous-shifts": [["013", 4]],
  "price-elasticity-of-demand": ["018", "019", "020", "025"],
  "price-elasticity-of-supply": ["021", "022", ["025", 2]],
  "income-elasticity-and-engel-curves": [
    ["023", 3],
    ["025", 3],
  ],
  "cross-elasticity-of-demand": [["014", 2], "024", ["025", 4]],
  "utility-and-consumer-choice": [
    ["010", 3],
    ["026", 3],
  ],
  "indifference-curves-and-budget-lines": [["027", 3]],
  "consumer-producer-surplus": [["032", 4], ["033", 2], "034", "035"],
  "per-unit-tax": [
    ["036", 2],
    ["037", 3],
  ],
  subsidy: [["038", 2]],
  "price-ceiling": [["042", 2]],
  "price-floor": [["043", 2]],
  "buffer-stock-schemes": ["045"],
  "negative-production-externality": [
    ["047", 3],
    "049",
    ["051", 2],
    ["052", 2],
  ],
  "negative-consumption-externality": [["049", 2]],
  "positive-production-externality": ["050", ["051", 3], ["053", 2]],
  "positive-consumption-externality": [
    ["050", 2],
    ["053", 3],
  ],
  "tradable-pollution-permits": [["054", 2]],
  "common-resources": ["056", "057"],
  "public-goods": ["058", "059", "060"],
  "lorenz-curve-and-gini-coefficient": ["071", "072", ["125", 3], "335"],
  "income-tax-structures": [
    ["073", 2],
    ["125", 5],
  ],
  "production-function": ["074", "076", "077"],
  "total-cost-curves": ["078", "079"],
  "per-unit-cost-curves": ["080"],
  "long-run-average-total-cost": ["081", "082", "083"],
  "perfect-competition-firm": ["086", "087"],
  "perfect-competition-market-and-firm": ["089", "090", "092"],
  "perfect-competition-long-run": ["091"],
  monopoly: ["067", "093", "096", "097"],
  "natural-monopoly": ["095", "098"],
  "price-discrimination": ["099"],
  "monopolistic-competition": ["100", "101"],
  "oligopoly-game-theory": ["106", "107", "108"],
  "marginal-revenue-product": ["112", "113", "114"],
  "labor-market": ["115", "116", "119"],
  monopsony: ["120"],
  "economic-rent-and-transfer-earnings": ["122"],
  "circular-flow": ["136"],
  "injections-and-leakages": ["139", ["140", 3]],
  "keynesian-cross": ["140", ["140", 4]],
  "business-cycle": ["159", "160", "161", "162"],
  "demand-pull-inflation": ["166"],
  "cost-push-inflation": [["166", 2]],
  "ad-as-model": [
    "168",
    "169",
    "174",
    "175",
    "177",
    "178",
    "180",
    "181",
    "182",
    "186",
    "187",
    "188",
  ],
  "inflationary-gap": ["184"],
  "recessionary-gap": ["185"],
  "expansionary-fiscal-policy": ["196", "197"],
  "contractionary-fiscal-policy": ["198"],
  "spending-multiplier": ["207", "209"],
  "consumption-and-saving-functions": ["170", "208"],
  "expansionary-monetary-policy": ["211"],
  "contractionary-monetary-policy": ["212"],
  "monetary-policy-transmission": ["210", "213"],
  "long-run-adjustment": ["218"],
  "money-creation": ["230", "231", "232"],
  "reserve-market": ["235", "237", "238", "239"],
  "money-market": ["236", "242", "243"],
  "bond-prices-and-interest-rates": [["240", 2]],
  "loanable-funds-market": ["244", "245"],
  "ppc-and-economic-growth": ["246", "247"],
  "aggregate-production-function": ["248", "251", "252", "253"],
  "lras-growth": ["214", "259"],
  "phillips-curve": ["261", "262", "263", "264", "265"],
  "crowding-out": ["268"],
  "world-price-imports": [["273", 3]],
  "import-tariff": ["275", "276", ["282", 2]],
  "import-quota": ["277", ["282", 4]],
  "trade-creation-and-trade-diversion": ["286", "290", "291"],
  "foreign-exchange-market": ["296", "297", "298", "301"],
  "appreciation-and-depreciation": ["299", "300"],
  "balance-of-payments": ["305", "306", "307", "308", "309"],
  "j-curve": ["313", "314"],
  "development-poverty-cycle": [["334", 2]],
};

const graphsByCard = new Map<string, string[]>();
for (const [graphId, entries] of Object.entries(placements)) {
  for (const entry of entries) {
    const [source, card] = typeof entry === "string" ? [entry, 1] : entry;
    const key = `${source}/${card}`;
    const graphIds = graphsByCard.get(key) ?? [];
    graphIds.push(graphId);
    graphsByCard.set(key, graphIds);
  }
}

export function getLessonCardGraphs(source: string, card: number) {
  return graphsByCard.get(`${source}/${card}`) ?? [];
}
