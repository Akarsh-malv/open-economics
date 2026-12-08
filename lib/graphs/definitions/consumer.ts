import {
  type GraphDefinition,
  linePoints,
  num,
  round1,
  sampleCurve,
  str,
} from "../engine";
import { choices, curve, readouts, segment, slider } from "./graph-helpers";

const utility: GraphDefinition = {
  id: "utility-and-consumer-choice",
  title: "Utility and Consumer Choice",
  category: "Consumer Theory",
  description:
    "Link total utility to marginal utility and allocate a budget across two goods.",
  controls: [
    slider("budget", "Budget", 30, 100, 60, 1, " dollars"),
    slider("priceA", "Price of A", 2, 8, 4),
    slider("priceB", "Price of B", 2, 8, 5),
    slider("spendA", "Budget spent on A", 0, 100, 50, 1, "%"),
  ],
  presets: [
    {
      id: "equal",
      label: "Identical prices",
      values: { priceA: 4, priceB: 4, spendA: 50 },
    },
    {
      id: "cheap-b",
      label: "Cheaper good B",
      values: { priceA: 6, priceB: 2 },
    },
  ],
  details: {
    interpretation:
      "Total utility rises at a diminishing rate. Marginal utility is its slope, and marginal utility per dollar measures the return on the next dollar spent.",
    mistake:
      "Compare marginal utilities per dollar when prices differ. At a corner, all spending can go to one good.",
  },
  compute(values) {
    const budget = num(values, "budget");
    const priceA = num(values, "priceA");
    const priceB = num(values, "priceB");
    const spendA = (budget * num(values, "spendA")) / 100;
    const quantityA = spendA / priceA;
    const quantityB = (budget - spendA) / priceB;
    const decay = 0.12;
    const total = (q: number) => (30 / decay) * (1 - Math.exp(-decay * q));
    const marginal = (q: number) => 30 * Math.exp(-decay * q);
    const marginalA = marginal(quantityA) / priceA;
    const marginalB = marginal(quantityB) / priceB;
    const interiorA =
      (budget / priceB + Math.log(priceB / priceA) / decay) /
      (1 + priceA / priceB);
    const optimalA = Math.max(0, Math.min(budget / priceA, interiorA));
    const xMax = Math.ceil(budget / Math.min(priceA, priceB)) + 2;
    const optimalShare = (100 * optimalA * priceA) / budget;
    const adjustment = optimalShare - num(values, "spendA");
    return {
      scenes: [
        {
          caption: "Total utility for either good",
          xLabel: "Quantity",
          yLabel: "Total utility",
          xMax,
          yMax: 265,
          curves: [curve("total", "TU", sampleCurve(total, 0, xMax, 265))],
          points: [
            { id: "a", label: "A", x: quantityA, y: total(quantityA) },
            { id: "b", label: "B", x: quantityB, y: total(quantityB) },
          ],
        },
        {
          caption: "Marginal utility and spending returns",
          xLabel: "Quantity",
          yLabel: "Marginal utility",
          xMax,
          yMax: 34,
          curves: [
            curve("mu", "MU", sampleCurve(marginal, 0, xMax, 34)),
            curve(
              "mu-a",
              "MU / price A",
              sampleCurve((q) => marginal(q) / priceA, 0, xMax, 34),
              "secondary",
            ),
            ...(priceA === priceB
              ? []
              : [
                  curve(
                    "mu-b",
                    "MU / price B",
                    sampleCurve((q) => marginal(q) / priceB, 0, xMax, 34),
                    "tertiary",
                  ),
                ]),
          ],
          points: [
            { id: "a", label: "A", x: quantityA, y: marginalA },
            { id: "b", label: "B", x: quantityB, y: marginalB },
          ],
        },
      ],
      readouts: readouts([
        ["Units of A", quantityA],
        ["Units of B", quantityB],
        ["Combined utility", total(quantityA) + total(quantityB)],
        ["MU per dollar A", marginalA],
        ["MU per dollar B", marginalB],
        ["Optimal budget share for A", `${round1(optimalShare)}%`],
      ]),
      explanation:
        Math.abs(adjustment) < 0.5
          ? "The current allocation is at or very close to maximum total utility."
          : `Move spending toward good ${adjustment > 0 ? "A" : "B"} to increase total utility. Each extra unit reduces that good's marginal utility.`,
    };
  },
};

const indifference: GraphDefinition = {
  id: "indifference-curves-and-budget-lines",
  title: "Indifference Curves and Budget Lines",
  category: "Consumer Theory",
  description:
    "Change income or prices and find the utility-maximizing bundle on a two-good budget line.",
  controls: [
    slider("income", "Income", 40, 150, 90),
    slider("priceX", "Price of X", 1, 5, 2, 0.25),
    slider("priceY", "Price of Y", 1, 5, 2, 0.25),
    slider("share", "Preference for X", 25, 75, 50, 5, "%"),
  ],
  presets: [
    {
      id: "income",
      label: "Higher income",
      values: { income: 125, priceX: 2, priceY: 2 },
    },
    {
      id: "price",
      label: "Price of X falls",
      values: { income: 90, priceX: 1.25, priceY: 2 },
    },
  ],
  details: {
    interpretation:
      "This Cobb–Douglas example has an interior optimum where the marginal rate of substitution equals the price ratio.",
    mistake:
      "An income change shifts both intercepts. A change in the price of X pivots the budget line around its Y-intercept.",
  },
  compute(values) {
    const income = num(values, "income");
    const priceX = num(values, "priceX");
    const priceY = num(values, "priceY");
    const share = num(values, "share") / 100;
    const x = (share * income) / priceX;
    const y = ((1 - share) * income) / priceY;
    const baselineY = 90 / 2;
    const xMax = Math.max(income / priceX, baselineY) * 1.14;
    const yMax = Math.max(income / priceY, baselineY) * 1.16;
    const contour = (scale: number) => {
      const power = share / (1 - share);
      const start = x * ((scale * y) / yMax) ** (1 / power);
      return sampleCurve(
        (q) => scale * y * (x / q) ** power,
        start,
        xMax * 0.84,
        yMax,
      );
    };
    const changed = income !== 90 || priceX !== 2 || priceY !== 2;
    return {
      scenes: [
        {
          xLabel: "Quantity of X",
          yLabel: "Quantity of Y",
          xMax,
          yMax,
          curves: [
            ...(changed
              ? [
                  curve(
                    "original",
                    "Original budget",
                    segment(0, baselineY, baselineY, 0),
                    "reference",
                  ),
                ]
              : []),
            curve(
              "budget",
              "Budget",
              segment(0, income / priceY, income / priceX, 0),
            ),
            curve("lower", "IC₁", contour(0.65), "muted"),
            curve("chosen", "IC₂", contour(1), "secondary"),
            curve("upper", "IC₃", contour(1.35), "tertiary"),
          ],
          points: [{ id: "optimum", label: "Optimum", x, y }],
          guides: [
            { id: "bundle", x, y, xLabel: round1(x), yLabel: round1(y) },
          ],
        },
      ],
      readouts: readouts([
        ["Quantity of X", x],
        ["Quantity of Y", y],
        ["MRS = price ratio", priceX / priceY],
      ]),
      explanation: `The budget buys up to ${round1(income / priceX)} units of X or ${round1(income / priceY)} of Y. The chosen bundle reaches the highest affordable indifference curve.`,
    };
  },
};

const substitution: GraphDefinition = {
  id: "income-and-substitution-effects",
  title: "Income and Substitution Effects",
  category: "Consumer Theory",
  description:
    "Decompose an increase in the price of X using a compensated budget line.",
  controls: [
    choices("good", "Type of good X", "normal", [
      ["normal", "Normal"],
      ["inferior", "Inferior"],
      ["giffen", "Giffen"],
    ]),
    slider("price", "New price of X", 1.1, 2, 1.5, 0.05),
  ],
  details: {
    interpretation:
      "The Hicks-compensated bundle keeps starting utility constant at the new prices. Its move to the final bundle isolates the income effect.",
    mistake:
      "A Giffen good is inferior, with an income effect strong enough to reverse the substitution effect.",
  },
  compute(values) {
    const good = str(values, "good");
    const price = num(values, "price");
    // Each indifference curve is (X - a(u))(Y - b(u)) = u².
    // The coefficients produce normal, inferior, and Giffen demand over the control range.
    const k = good === "giffen" ? -5 : good === "inferior" ? -2 : 0;
    const a = (u: number) => 10 + k * (u - 20);
    const b = (u: number) => 30 + 13 * (u - 20);
    const rootPrice = Math.sqrt(price);
    const compensatedIncome = 10 * price + 30 + 40 * rootPrice;
    const finalUtility =
      20 + (80 - compensatedIncome) / (k * price + 13 + 2 * rootPrice);
    const xComp = a(20) + 20 / rootPrice;
    const yComp = b(20) + 20 * rootPrice;
    const xFinal = a(finalUtility) + finalUtility / rootPrice;
    const yFinal = b(finalUtility) + finalUtility * rootPrice;
    const yMax = 104;
    const xMax = 90;
    const contour = (u: number) =>
      sampleCurve(
        (q) => b(u) + u ** 2 / (q - a(u)),
        a(u) + u ** 2 / (yMax - b(u)),
        73,
        yMax,
      );
    return {
      scenes: [
        {
          xLabel: "Quantity of X",
          yLabel: "Quantity of Y",
          xMax,
          yMax,
          curves: [
            curve(
              "original",
              "Original budget",
              segment(0, 80, 80, 0),
              "muted",
            ),
            curve(
              "compensated",
              "Compensated",
              linePoints(compensatedIncome, -price, xMax, yMax),
              "reference",
            ),
            curve("new", "New budget", segment(0, 80, 80 / price, 0)),
            curve("original-ic", "Original IC", contour(20), "secondary"),
            curve("final-ic", "Final IC", contour(finalUtility), "tertiary"),
          ],
          points: [
            { id: "a", label: "A", x: 30, y: 50 },
            { id: "b", label: "B", x: xComp, y: yComp },
            { id: "c", label: "C", x: xFinal, y: yFinal },
          ],
        },
      ],
      readouts: readouts([
        ["Substitution effect on X (A to B)", xComp - 30],
        ["Income effect on X (B to C)", xFinal - xComp],
        ["Total change in X (A to C)", xFinal - 30],
      ]),
      explanation:
        good === "giffen"
          ? "X becomes relatively more expensive, so substitution reduces its quantity. The loss of purchasing power raises demand for X enough to increase its final quantity."
          : `Substitution reduces the quantity of X. The loss of purchasing power ${good === "inferior" ? "partly offsets" : "reinforces"} that decrease.`,
    };
  },
};

const engel: GraphDefinition = {
  id: "income-elasticity-and-engel-curves",
  title: "Income Elasticity and Engel Curves",
  category: "Supply, Demand, and Elasticity",
  description:
    "Compare necessities, luxuries, and inferior goods as consumer income changes.",
  controls: [
    choices("good", "Type of good", "necessity", [
      ["necessity", "Necessity"],
      ["luxury", "Luxury"],
      ["inferior", "Inferior"],
    ]),
    slider("income", "Income", 20, 120, 60),
  ],
  details: {
    interpretation:
      "Income elasticity measures the percentage change in quantity demanded per one percent change in income at constant prices.",
  },
  compute(values) {
    const good = str(values, "good");
    const income = num(values, "income");
    const elasticity =
      good === "luxury" ? 1.6 : good === "inferior" ? -0.5 : 0.5;
    const quantity = (amount: number) => 30 * (amount / 60) ** elasticity;
    const q = quantity(income);
    const yMax = 100;
    return {
      scenes: [
        {
          xLabel: "Income",
          yLabel: "Quantity demanded",
          xMax: 125,
          yMax,
          curves: [
            curve("engel", "Engel curve", sampleCurve(quantity, 20, 120, yMax)),
          ],
          points: [{ id: "chosen", label: "Current", x: income, y: q }],
          guides: [
            {
              id: "current",
              x: income,
              y: q,
              xLabel: round1(income),
              yLabel: round1(q),
            },
          ],
        },
      ],
      readouts: readouts([
        ["Quantity demanded", q],
        ["Income elasticity (YED)", elasticity],
      ]),
      explanation:
        good === "inferior"
          ? "As income rises, quantity demanded falls. The curve has negative income elasticity."
          : `Quantity rises ${good === "luxury" ? "more" : "less"} than proportionally with income in this example.`,
    };
  },
};

const crossElasticity: GraphDefinition = {
  id: "cross-elasticity-of-demand",
  title: "Cross Elasticity of Demand",
  category: "Supply, Demand, and Elasticity",
  description:
    "Change the price of good B and observe how demand for good A responds at a fixed own price.",
  controls: [
    choices("relation", "Relationship", "substitutes", [
      ["substitutes", "Substitutes"],
      ["complements", "Complements"],
      ["unrelated", "Unrelated"],
    ]),
    slider("price", "Price of good B", 5, 20, 14, 0.5),
  ],
  details: {
    mistake:
      "The price change belongs to B. For A, this is a change in demand at a fixed own price.",
  },
  compute(values) {
    const relation = str(values, "relation");
    const price = num(values, "price");
    const elasticity =
      relation === "substitutes" ? 0.8 : relation === "complements" ? -0.8 : 0;
    const quantity = (p: number) => 50 * (p / 10) ** elasticity;
    const q = quantity(price);
    return {
      scenes: [
        {
          xLabel: "Price of good B",
          yLabel: "Quantity demanded of A",
          xMax: 22,
          yMax: 100,
          curves: [
            curve(
              "response",
              "Demand response",
              sampleCurve(quantity, 5, 20, 100),
            ),
          ],
          points: [
            { id: "before", label: "Baseline", x: 10, y: 50, muted: true },
            { id: "now", label: "Current", x: price, y: q },
          ],
        },
      ],
      readouts: readouts([
        ["Quantity demanded of A", q],
        ["Change from baseline", q - 50],
        ["Cross elasticity (XED)", elasticity],
      ]),
      explanation:
        elasticity === 0
          ? "The price of B leaves demand for A unchanged."
          : `A higher price for B ${elasticity > 0 ? "raises" : "reduces"} demand for A. The goods are ${relation}.`,
    };
  },
};

export const consumerGraphDefinitions = [
  utility,
  indifference,
  substitution,
  engel,
  crossElasticity,
];
