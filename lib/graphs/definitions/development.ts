import {
  type GraphDefinition,
  horizontalLine,
  linePoints,
  num,
  round1,
  sampleCurve,
  str,
} from "../engine";
import { choices, curve, readouts, slider } from "./graph-helpers";

const jCurve: GraphDefinition = {
  id: "j-curve",
  title: "J-Curve",
  category: "International Trade",
  description:
    "Trace the trade balance after depreciation as prices change first and trade volumes adjust gradually.",
  controls: [
    slider("depreciation", "Depreciation", 5, 30, 15, 1, "%"),
    slider(
      "exportElasticity",
      "Export demand elasticity (absolute)",
      0,
      1.6,
      0.8,
      0.05,
    ),
    slider(
      "importElasticity",
      "Import demand elasticity (absolute)",
      0,
      1.6,
      0.65,
      0.05,
    ),
    slider("speed", "Volume adjustment time", 1, 10, 3, 1, " quarters"),
    slider("time", "Quarters since depreciation", 0, 36, 8),
  ],
  presets: [
    {
      id: "j",
      label: "J-curve recovery",
      values: { exportElasticity: 0.85, importElasticity: 0.75, speed: 3 },
    },
    {
      id: "weak",
      label: "Weak volume response",
      values: { exportElasticity: 0.3, importElasticity: 0.35, speed: 3 },
    },
  ],
  details: {
    interpretation:
      "With balanced trade at the start and full price pass-through, the approximate long-run Marshall–Lerner condition is that the two absolute demand elasticities sum to more than one.",
    mistake:
      "Even where the long-run condition holds, the initial increase in the domestic cost of imports can worsen the balance while quantities are slow to adjust.",
  },
  compute(values) {
    const depreciation = num(values, "depreciation");
    const elasticity =
      num(values, "exportElasticity") + num(values, "importElasticity");
    const speed = num(values, "speed");
    const time = num(values, "time");
    // First-order price and volume effects from initially balanced trade.
    const balance = (quarter: number) =>
      depreciation * (elasticity * (1 - Math.exp(-quarter / speed)) - 1);
    const projected = depreciation * (elasticity - 1);
    const threshold = elasticity - 1;
    const yMin = -depreciation * 1.25;
    const yMax = Math.max(5, projected * 1.2);
    return {
      scenes: [
        {
          xLabel: "Quarters since depreciation",
          yLabel: "Trade balance change (index points)",
          xMax: 39,
          yMin,
          yMax,
          curves: [
            curve(
              "long-run",
              "Long run",
              horizontalLine(projected, 36),
              "reference",
            ),
            curve(
              "trade-balance",
              "Trade balance",
              Array.from({ length: 73 }, (_, index) => ({
                x: index / 2,
                y: balance(index / 2),
              })),
            ),
          ],
          points: [
            { id: "current", label: "Current", x: time, y: balance(time) },
          ],
        },
      ],
      readouts: readouts([
        ["Immediate change", -depreciation],
        ["Current change", balance(time)],
        ["Long-run change", projected],
        ["Elasticity sum", elasticity.toFixed(2)],
      ]),
      explanation:
        threshold > 1e-8
          ? "Trade volumes eventually offset the initial damage from higher import prices. The long-run balance improves."
          : threshold < -1e-8
            ? "The volume response cushions the initial deterioration. Under these assumptions it falls short of restoring the starting balance."
            : "The price and volume effects cancel in the long run. The balance gradually returns toward its starting level.",
    };
  },
};

const customsUnion: GraphDefinition = {
  id: "trade-creation-and-trade-diversion",
  title: "Trade Creation and Trade Diversion",
  category: "International Trade",
  description:
    "Compare suppliers, prices, import volumes, and national welfare when a country removes its tariff on a customs-union partner.",
  controls: [
    slider("outside", "Non-member production cost", 20, 44, 30),
    slider("partner", "Partner production cost", 24, 60, 39),
    slider("tariff", "Tariff on non-members", 0, 55, 20),
  ],
  presets: [
    {
      id: "creation",
      label: "Trade creation",
      values: { partner: 25, outside: 38, tariff: 30 },
    },
    {
      id: "diversion",
      label: "Trade diversion",
      values: { partner: 42, outside: 30, tariff: 20 },
    },
  ],
  details: {
    interpretation:
      "Trade creation replaces higher-cost home production with partner imports. Trade diversion replaces lower-cost non-member imports with higher-cost partner imports.",
    mistake:
      "A lower consumer price can coexist with a national welfare loss. Include forgone tariff revenue and compare suppliers’ production costs.",
  },
  compute(values) {
    const outside = num(values, "outside");
    const partner = num(values, "partner");
    const tariff = num(values, "tariff");
    const beforeSource = outside <= partner ? "Non-member" : "Partner";
    const afterSource = partner < outside + tariff ? "Partner" : "Non-member";
    const beforePrice = Math.min(65, Math.min(outside, partner) + tariff);
    const afterPrice = Math.min(65, partner, outside + tariff);
    const beforeImports = 130 - 2 * beforePrice;
    const afterImports = 130 - 2 * afterPrice;
    const beforeRevenue = beforeImports * tariff;
    const afterRevenue =
      afterSource === "Non-member" ? afterImports * tariff : 0;
    const surplus = (price: number) =>
      ((125 - price) ** 2 + (price - 5) ** 2) / 2;
    const welfare =
      surplus(afterPrice) - surplus(beforePrice) + afterRevenue - beforeRevenue;
    const created = beforePrice - afterPrice;
    const diverted =
      afterSource === "Partner" &&
      beforeSource === "Non-member" &&
      partner > outside
        ? beforeImports
        : 0;
    const xMax = 125;
    const yMax = 132;
    return {
      scenes: [
        {
          xLabel: "Domestic quantity",
          yLabel: "Price",
          xMax,
          yMax,
          curves: [
            curve("demand", "Domestic demand", linePoints(125, -1, xMax, yMax)),
            curve(
              "supply",
              "Domestic supply",
              linePoints(5, 1, xMax, yMax),
              "secondary",
            ),
            ...(beforePrice === afterPrice
              ? []
              : [
                  curve(
                    "before",
                    "Pre-union price",
                    horizontalLine(beforePrice, xMax),
                    "reference",
                  ),
                ]),
            curve(
              "after",
              "Post-union price",
              horizontalLine(afterPrice, xMax),
              "tertiary",
            ),
          ],
          points: [
            {
              id: "supply",
              label: "Home output",
              x: afterPrice - 5,
              y: afterPrice,
            },
            {
              id: "demand",
              label: "Consumption",
              x: 125 - afterPrice,
              y: afterPrice,
            },
          ],
          regions:
            created > 0
              ? [
                  {
                    id: "production",
                    fill: "benefit",
                    points: [
                      { x: afterPrice - 5, y: afterPrice },
                      { x: beforePrice - 5, y: beforePrice },
                      { x: beforePrice - 5, y: afterPrice },
                    ],
                  },
                  {
                    id: "consumption",
                    fill: "benefit",
                    points: [
                      { x: 125 - beforePrice, y: beforePrice },
                      { x: 125 - beforePrice, y: afterPrice },
                      { x: 125 - afterPrice, y: afterPrice },
                    ],
                  },
                  ...(diverted > 0
                    ? [
                        {
                          id: "diversion",
                          fill: "cost" as const,
                          points: [
                            { x: beforePrice - 5, y: outside },
                            { x: 125 - beforePrice, y: outside },
                            { x: 125 - beforePrice, y: partner },
                            { x: beforePrice - 5, y: partner },
                          ],
                        },
                      ]
                    : []),
                ]
              : [],
        },
      ],
      readouts: readouts([
        ["Supplier before", beforeImports > 0 ? beforeSource : "Domestic only"],
        ["Supplier after", afterSource],
        ["Price before", beforePrice],
        ["Price after", afterPrice],
        ["Domestic output displaced", created],
        ["Additional consumption", created],
        ["Imports diverted", diverted],
        ["Change in tariff revenue", afterRevenue - beforeRevenue],
        ["National welfare change", welfare],
      ]),
      explanation:
        diverted > 0
          ? "Imports switch to the partner even though it has a higher production cost. The welfare calculation combines the cost of diversion with the benefits of lower domestic prices."
          : created > 0
            ? "Lower-priced imports replace some home production and increase consumption. The readout includes the change in tariff revenue."
            : "Removing the tariff on the partner leaves the domestic price and welfare unchanged.",
    };
  },
};

const povertyCycle: GraphDefinition = {
  id: "development-poverty-cycle",
  title: "Development Poverty Cycle",
  category: "Development",
  description:
    "Trace the feedback from low income to low saving, investment, and productivity. Test where policy can intervene.",
  hideStandardToggles: true,
  controls: [
    choices("policy", "Intervention", "none", [
      ["none", "None"],
      ["income", "Income support"],
      ["saving", "Savings access"],
      ["investment", "Investment grants"],
      ["productivity", "Education and health"],
    ]),
    slider("strength", "Policy strength", 0, 35, 20),
    slider("rounds", "Rounds of feedback", 1, 10, 4),
  ],
  presets: [
    { id: "baseline", label: "No intervention", values: { policy: "none" } },
    {
      id: "human-capital",
      label: "Build human capital",
      values: { policy: "productivity", strength: 25, rounds: 5 },
    },
  ],
  details: {
    interpretation:
      "The values are illustrative indices. At each round, income affects saving, saving affects investment, and investment affects productivity. Productivity feeds back into the following round’s income.",
  },
  compute(values) {
    const policy = str(values, "policy");
    const strength = num(values, "strength");
    const rounds = num(values, "rounds");
    const boost = (channel: string) => (policy === channel ? strength : 0);
    let productivity = 22;
    let income = 0;
    let saving = 0;
    let investment = 0;
    for (let round = 0; round < rounds; round++) {
      income = 16 + 0.72 * productivity + boost("income");
      saving = 4 + 0.6 * income + boost("saving");
      investment = 6 + 0.78 * saving + boost("investment");
      productivity = 8 + 0.82 * investment + boost("productivity");
    }
    const channel = {
      income: "household income",
      saving: "saving",
      investment: "investment",
      productivity: "productivity",
    }[policy];
    return {
      scenes: [
        {
          caption: "Poverty cycle feedback diagram",
          diagram: {
            legend: "Illustrative indices · 100 = benchmark",
            nodes: [
              {
                id: "income",
                label: `Income ${round1(income)}`,
                x: 145,
                y: 95,
              },
              {
                id: "saving",
                label: `Saving ${round1(saving)}`,
                x: 495,
                y: 95,
              },
              {
                id: "investment",
                label: `Investment ${round1(investment)}`,
                x: 495,
                y: 335,
              },
              {
                id: "productivity",
                label: `Productivity ${round1(productivity)}`,
                x: 145,
                y: 335,
              },
            ],
            edges: [
              {
                id: "income-saving",
                from: "income",
                to: "saving",
                label: "Funds saving",
                kind: "real",
                lane: 0,
              },
              {
                id: "saving-investment",
                from: "saving",
                to: "investment",
                label: "Funds investment",
                kind: "real",
                lane: -78,
              },
              {
                id: "investment-productivity",
                from: "investment",
                to: "productivity",
                label: "Builds capacity",
                kind: "real",
                lane: 0,
              },
              {
                id: "productivity-income",
                from: "productivity",
                to: "income",
                label: "Raises earnings",
                kind: "real",
                lane: 76,
              },
            ],
          },
          xLabel: "",
          yLabel: "",
          xMax: 1,
          yMax: 1,
          curves: [],
        },
      ],
      readouts: readouts([
        ["Income index", income],
        ["Saving index", saving],
        ["Investment index", investment],
        ["Productivity index", productivity],
      ]),
      explanation:
        channel && strength > 0
          ? `The intervention raises ${channel} directly. As you advance the rounds, the effect passes through the other links in the cycle.`
          : "Low income limits saving. This constrains investment and productivity, which keeps income low in later rounds.",
    };
  },
};

const kuznets: GraphDefinition = {
  id: "kuznets-curve",
  title: "Kuznets Curve",
  category: "Development",
  description:
    "Explore the hypothesis that inequality first rises and then falls as an economy develops.",
  controls: [
    slider("development", "Development index", 0, 100, 45),
    slider("peak", "Turning point", 35, 70, 55),
    slider("height", "Rise to peak", 0.05, 0.35, 0.25, 0.05),
  ],
  details: {
    mistake:
      "The original Kuznets curve relates development to income inequality. The inverted U is a hypothesis, and actual countries can follow different paths.",
  },
  compute(values) {
    const development = num(values, "development");
    const peak = num(values, "peak");
    const height = num(values, "height");
    const gini = (x: number) => {
      const distance = (x - peak) / (x < peak ? peak : 100 - peak);
      return 0.25 + height * (1 - distance ** 2);
    };
    return {
      scenes: [
        {
          xLabel: "Economic development index",
          yLabel: "Income inequality (Gini)",
          xMax: 105,
          yMax: 0.72,
          curves: [
            curve(
              "hypothesis",
              "Kuznets curve",
              sampleCurve(gini, 0, 100, 0.72),
            ),
          ],
          points: [
            {
              id: "peak",
              label: "Turning point",
              x: peak,
              y: gini(peak),
              muted: true,
            },
            {
              id: "current",
              label: "Current",
              x: development,
              y: gini(development),
            },
          ],
        },
      ],
      readouts: readouts([
        ["Illustrative Gini", gini(development).toFixed(3)],
        ["Peak Gini", gini(peak).toFixed(3)],
        ["Turning point", peak],
      ]),
      explanation:
        development === peak
          ? "Inequality reaches the turning point in this hypothetical development path."
          : development < peak
            ? "Inequality rises along this part of the hypothetical path, as income growth is concentrated in emerging sectors."
            : "Inequality falls along this part of the hypothetical path, as access to new opportunities and institutions broadens.",
    };
  },
};

const population: GraphDefinition = {
  id: "optimum-population",
  title: "Optimum Population",
  category: "Development",
  description:
    "Find the population that maximizes output per person for a given resource base and technology.",
  controls: [
    slider("population", "Population", 1, 120, 45),
    slider("resources", "Resource base", 25, 90, 50),
    slider("technology", "Technology index", 50, 150, 100, 5),
  ],
  details: {
    interpretation:
      "In this illustrative model, a larger market initially supports specialization. Resource pressure eventually outweighs those gains.",
    mistake:
      "The optimum maximizes output per person under the model’s assumptions. Maximizing total output is a different objective.",
  },
  compute(values) {
    const population = num(values, "population");
    const optimum = num(values, "resources");
    const technology = num(values, "technology");
    const outputPerPerson = (count: number) => {
      const scale = count / optimum;
      return technology * scale * Math.exp(1 - scale);
    };
    const yMax = 170;
    return {
      scenes: [
        {
          xLabel: "Population",
          yLabel: "Output per person",
          xMax: 125,
          yMax,
          curves: [
            curve(
              "output",
              "Output per person",
              sampleCurve(outputPerPerson, 1, 120, yMax),
            ),
          ],
          points: [
            {
              id: "optimum",
              label: "Optimum",
              x: optimum,
              y: technology,
              muted: true,
            },
            {
              id: "current",
              label: "Current",
              x: population,
              y: outputPerPerson(population),
            },
          ],
          guides: [
            {
              id: "optimum",
              x: optimum,
              y: technology,
              xLabel: round1(optimum),
              yLabel: round1(technology),
            },
          ],
        },
      ],
      readouts: readouts([
        ["Output per person", outputPerPerson(population)],
        ["Population at the optimum", optimum],
        ["Maximum output per person", technology],
        ["Total output", population * outputPerPerson(population)],
      ]),
      explanation:
        population === optimum
          ? "Output per person is at its maximum for the selected resources and technology."
          : `Population is ${population < optimum ? "below" : "above"} the optimum. In this model, a ${population < optimum ? "larger" : "smaller"} population would raise output per person.`,
    };
  },
};

export const developmentGraphDefinitions = [
  jCurve,
  customsUnion,
  povertyCycle,
  kuznets,
  population,
];
