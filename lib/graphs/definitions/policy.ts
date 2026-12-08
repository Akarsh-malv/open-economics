import {
  type GraphDefinition,
  horizontalLine,
  linePoints,
  num,
  round1,
  sampleCurve,
  str,
  verticalLine,
} from "../engine";
import { choices, curve, readouts, segment, slider } from "./graph-helpers";

const bufferStock: GraphDefinition = {
  id: "buffer-stock-schemes",
  title: "Buffer Stock Schemes",
  category: "Government Intervention",
  description:
    "Use a government stockpile to keep a commodity price within an intervention band.",
  controls: [
    slider("shock", "Supply cost shock", -35, 45, -30),
    slider("floor", "Lower intervention price", 30, 50, 45),
    slider("ceiling", "Upper intervention price", 52, 72, 57),
    slider("inventory", "Opening stock", 0, 100, 30),
  ],
  presets: [
    {
      id: "surplus",
      label: "Bumper harvest",
      values: { shock: -35, floor: 45, inventory: 30 },
    },
    {
      id: "shortage",
      label: "Stock exhausted",
      values: { shock: 45, ceiling: 57, inventory: 5 },
    },
  ],
  details: {
    interpretation:
      "The agency buys at the lower price and releases stock at the upper price. Storage capacity is 100 units in this model.",
  },
  compute(values) {
    const shock = num(values, "shock");
    const floor = num(values, "floor");
    const ceiling = num(values, "ceiling");
    const inventory = num(values, "inventory");
    const supplyIntercept = 10 + shock;
    const freePrice = (90 + supplyIntercept) / 2;
    const target = Math.max(floor, Math.min(ceiling, freePrice));
    const required =
      Math.max(0, (target - supplyIntercept) / 0.6) - (90 - target) / 0.6;
    const change = Math.max(-inventory, Math.min(100 - inventory, required));
    const priceWithProduction = freePrice + 0.3 * change;
    const price =
      priceWithProduction >= supplyIntercept
        ? priceWithProduction
        : 90 + 0.6 * change;
    const consumed = (90 - price) / 0.6;
    const produced = Math.max(0, consumed + change);
    const xMax = 155;
    const yMax = 100;
    const constrained = Math.abs(change - required) > 1e-8;
    const action = required > 0 ? "buying" : "releasing";
    return {
      scenes: [
        {
          xLabel: "Commodity quantity",
          yLabel: "Price",
          xMax,
          yMax,
          curves: [
            curve("demand", "Demand", linePoints(90, -0.6, xMax, yMax)),
            curve(
              "supply",
              "Supply",
              linePoints(supplyIntercept, 0.6, xMax, yMax),
              "secondary",
            ),
            curve(
              "floor",
              "Lower price",
              horizontalLine(floor, xMax),
              "reference",
            ),
            curve(
              "ceiling",
              "Upper price",
              horizontalLine(ceiling, xMax),
              "reference",
            ),
          ],
          points: [
            {
              id: "used",
              label: change === 0 ? "Market" : "Consumed",
              x: consumed,
              y: price,
            },
            ...(change === 0
              ? []
              : [{ id: "made", label: "Produced", x: produced, y: price }]),
          ],
          guides: [
            {
              id: "price",
              x: Math.max(consumed, produced),
              y: price,
              yLabel: round1(price),
            },
          ],
        },
      ],
      readouts: readouts([
        ["Free market price", freePrice],
        ["Price after intervention", price],
        ["Government purchases", Math.max(0, change)],
        ["Government sales", Math.max(0, -change)],
        ["Closing stock", inventory + change],
      ]),
      explanation:
        required === 0
          ? "The free-market price is inside the band, so the agency holds its stock."
          : constrained
            ? `The agency runs out of ${required < 0 ? "stock" : "storage space"} while ${action}. The price remains outside the target band.`
            : `The agency reaches the target price by ${action} ${round1(Math.abs(change))} units.`,
    };
  },
};

const permits: GraphDefinition = {
  id: "tradable-pollution-permits",
  title: "Tradable Pollution Permits",
  category: "Market Failure",
  description:
    "Set an emissions cap and see how firms’ demand for permits determines their price.",
  controls: [
    slider("cap", "Permit cap", 20, 120, 55),
    slider("demand", "Uncontrolled emissions", 65, 110, 90),
    slider("cost", "Abatement cost", 0.5, 1.5, 1, 0.1),
  ],
  presets: [
    { id: "tight", label: "Tight cap", values: { cap: 30, demand: 90 } },
    { id: "loose", label: "Nonbinding cap", values: { cap: 115, demand: 90 } },
  ],
  details: {
    interpretation:
      "One permit authorizes one unit of emissions. Trading directs abatement toward firms that can reduce emissions at lower cost.",
  },
  compute(values) {
    const cap = num(values, "cap");
    const demand = num(values, "demand");
    const cost = num(values, "cost");
    const emissions = Math.min(cap, demand);
    const abatement = demand - emissions;
    const price = cost * abatement;
    const yMax = 175;
    return {
      scenes: [
        {
          xLabel: "Permits / emissions",
          yLabel: "Price per permit",
          xMax: 130,
          yMax,
          curves: [
            curve(
              "demand",
              "Permit demand",
              segment(0, demand * cost, demand, 0),
            ),
            curve("cap", "Permit cap", verticalLine(cap, yMax), "secondary"),
          ],
          points: [
            {
              id: "market",
              label: price > 0 ? "Equilibrium" : "Emissions",
              x: emissions,
              y: price,
            },
          ],
          guides:
            price > 0
              ? [
                  {
                    id: "market",
                    x: emissions,
                    y: price,
                    xLabel: round1(emissions),
                    yLabel: round1(price),
                  },
                ]
              : [],
        },
      ],
      readouts: readouts([
        ["Permit price", price],
        ["Emissions", emissions],
        ["Abatement", abatement],
        ["Unused permits", cap - emissions],
      ]),
      explanation:
        abatement > 0
          ? "The cap binds. The permit price equals the marginal cost of the last unit of abatement."
          : "The cap allows at least as much pollution as firms would emit without regulation. Permits have zero scarcity value.",
    };
  },
};

const rent: GraphDefinition = {
  id: "economic-rent-and-transfer-earnings",
  title: "Economic Rent and Transfer Earnings",
  category: "Factor Markets",
  description:
    "Split total factor income into the minimum needed to attract the factor and the surplus above it.",
  controls: [
    slider("demand", "Factor demand intercept", 55, 105, 85),
    slider("slope", "Factor supply slope", 0, 2, 0.75, 0.05),
  ],
  details: {
    interpretation:
      "Transfer earnings are the area under supply up to equilibrium employment. Economic rent is the remaining area below the market wage.",
  },
  compute(values) {
    const demand = num(values, "demand");
    const slope = num(values, "slope");
    const q = (demand - 15) / (1 + slope);
    const wage = 15 + slope * q;
    const transfer = ((15 + wage) * q) / 2;
    const economicRent = q * wage - transfer;
    return {
      scenes: [
        {
          xLabel: "Factor employment",
          yLabel: "Payment per unit",
          xMax: 105,
          yMax: 115,
          curves: [
            curve("demand", "Factor demand", linePoints(demand, -1, 105, 115)),
            curve(
              "supply",
              "Factor supply",
              slope === 0
                ? horizontalLine(15, 105)
                : linePoints(15, slope, 105, 115),
              "secondary",
            ),
          ],
          points: [{ id: "equilibrium", label: "E", x: q, y: wage }],
          guides: [
            {
              id: "equilibrium",
              x: q,
              y: wage,
              xLabel: round1(q),
              yLabel: round1(wage),
            },
          ],
          regions: [
            {
              id: "transfer",
              label: "Transfer earnings",
              fill: "cost",
              points: [
                { x: 0, y: 0 },
                { x: q, y: 0 },
                { x: q, y: wage },
                { x: 0, y: 15 },
              ],
            },
            ...(slope === 0
              ? []
              : [
                  {
                    id: "rent",
                    label: "Economic rent",
                    fill: "benefit" as const,
                    points: [
                      { x: 0, y: 15 },
                      { x: q, y: wage },
                      { x: 0, y: wage },
                    ],
                  },
                ]),
          ],
        },
      ],
      readouts: readouts([
        ["Total factor earnings", q * wage],
        ["Transfer earnings", transfer],
        ["Economic rent", economicRent],
      ]),
      explanation:
        slope === 0
          ? "Perfectly elastic supply fixes the wage at every unit’s reservation payment. All factor earnings are transfer earnings."
          : "The common market wage exceeds the reservation payment for earlier units. The gap is economic rent.",
    };
  },
};

const mpcControl = slider(
  "mpc",
  "Marginal propensity to consume",
  0.2,
  0.85,
  0.6,
  0.05,
);

const consumption: GraphDefinition = {
  id: "consumption-and-saving-functions",
  title: "Consumption and Saving Functions",
  category: "National Income",
  description:
    "Change autonomous consumption and MPC to see when households save or dissave.",
  controls: [
    slider("autonomous", "Autonomous consumption", 5, 35, 20),
    mpcControl,
    slider("income", "Disposable income", 0, 250, 75),
  ],
  details: {
    interpretation:
      "Consumption is autonomous consumption plus MPC times disposable income. Saving is disposable income left after consumption.",
  },
  compute(values) {
    const autonomous = num(values, "autonomous");
    const mpc = num(values, "mpc");
    const mps = 1 - mpc;
    const income = num(values, "income");
    const xMax = 260;
    const spending = autonomous + mpc * income;
    const saving = income - spending;
    const breakEven = autonomous / mps;
    return {
      scenes: [
        {
          caption: "Consumption function",
          xLabel: "Disposable income",
          yLabel: "Consumption",
          xMax,
          yMax: 275,
          curves: [
            curve(
              "reference",
              "C = Yd",
              segment(0, 0, xMax, xMax),
              "reference",
            ),
            curve(
              "consumption",
              "Consumption",
              segment(0, autonomous, xMax, autonomous + mpc * xMax),
            ),
          ],
          points: [{ id: "current", label: "Current", x: income, y: spending }],
        },
        {
          caption: "Saving function",
          xLabel: "Disposable income",
          yLabel: "Saving",
          xMax,
          yMin: -45,
          yMax: 220,
          curves: [
            curve(
              "saving",
              "Saving",
              segment(0, -autonomous, xMax, mps * xMax - autonomous),
              "secondary",
            ),
          ],
          points: [
            {
              id: "break-even",
              label: "Break-even",
              x: breakEven,
              y: 0,
              muted: true,
            },
            { id: "current", label: "Current", x: income, y: saving },
          ],
        },
      ],
      readouts: readouts([
        ["Consumption", spending],
        ["Saving", saving],
        ["Break-even income", breakEven],
        ["MPC", mpc.toFixed(2)],
        ["MPS", mps.toFixed(2)],
      ]),
      explanation:
        saving < -1e-8
          ? "Consumption exceeds disposable income. Households dissave by drawing on assets or borrowing."
          : saving > 1e-8
            ? "Disposable income exceeds consumption. Households save the difference."
            : "Households are at break-even income. Saving is zero.",
    };
  },
};

const keynesianCross: GraphDefinition = {
  id: "keynesian-cross",
  title: "Keynesian Cross",
  category: "National Income",
  description:
    "Find equilibrium income where planned aggregate expenditure equals output.",
  controls: [
    slider("autonomous", "Autonomous expenditure", 10, 45, 30),
    mpcControl,
    slider("change", "Expenditure shift", -10, 25, 10),
    slider("potential", "Full-employment output", 50, 210, 125),
  ],
  presets: [
    {
      id: "recessionary",
      label: "Recessionary gap",
      values: { autonomous: 30, change: 0, mpc: 0.6, potential: 125 },
    },
    {
      id: "inflationary",
      label: "Inflationary gap",
      values: { autonomous: 30, change: 25, mpc: 0.6, potential: 100 },
    },
  ],
  details: {
    mistake:
      "The expenditure gap is the vertical shortfall or excess of planned spending at full employment. The output gap is magnified by the multiplier.",
  },
  compute(values) {
    const autonomous = num(values, "autonomous");
    const mpc = num(values, "mpc");
    const change = num(values, "change");
    const potential = num(values, "potential");
    const intercept = autonomous + change;
    const multiplier = 1 / (1 - mpc);
    const equilibrium = intercept * multiplier;
    const gap = intercept + mpc * potential - potential;
    const xMax =
      Math.max(potential, equilibrium, autonomous * multiplier) * 1.18;
    const yMax = xMax * 1.08;
    return {
      scenes: [
        {
          xLabel: "Real output / income",
          yLabel: "Planned expenditure",
          xMax,
          yMax,
          curves: [
            curve("diagonal", "45° line", segment(0, 0, xMax, xMax), "muted"),
            ...(change === 0
              ? []
              : [
                  curve(
                    "previous",
                    "Original AE",
                    segment(0, autonomous, xMax, autonomous + mpc * xMax),
                    "reference",
                  ),
                ]),
            curve(
              "expenditure",
              "Planned AE",
              segment(0, intercept, xMax, intercept + mpc * xMax),
              "secondary",
            ),
            curve(
              "potential",
              "Full employment",
              verticalLine(potential, yMax),
              "reference",
            ),
          ],
          points: [
            { id: "equilibrium", label: "E", x: equilibrium, y: equilibrium },
          ],
          guides: [
            {
              id: "equilibrium",
              x: equilibrium,
              y: equilibrium,
              xLabel: round1(equilibrium),
              yLabel: round1(equilibrium),
            },
          ],
          regions:
            Math.abs(gap) < 1e-8
              ? []
              : [
                  {
                    id: "gap",
                    fill: gap < 0 ? "cost" : "benefit",
                    points: [
                      { x: equilibrium, y: equilibrium },
                      { x: potential, y: potential },
                      { x: potential, y: potential + gap },
                    ],
                  },
                ],
        },
      ],
      readouts: readouts([
        ["Equilibrium output", equilibrium],
        ["Spending multiplier", multiplier],
        ["Change in output", change * multiplier],
        ["Expenditure gap", gap],
        ["Output gap", equilibrium - potential],
      ]),
      explanation:
        Math.abs(gap) < 1e-8
          ? "Planned expenditure equals full-employment output."
          : `At full employment, planned expenditure is ${round1(Math.abs(gap))} ${gap < 0 ? "below" : "above"} output. The resulting equilibrium has a ${gap < 0 ? "recessionary" : "inflationary"} gap.`,
    };
  },
};

const injections: GraphDefinition = {
  id: "injections-and-leakages",
  title: "Injections and Leakages",
  category: "National Income",
  description:
    "Explore the open-economy equilibrium where planned injections equal planned leakages.",
  controls: [
    slider("investment", "Investment", 0, 30, 15),
    slider("government", "Government spending", 0, 30, 15),
    slider("exports", "Exports", 0, 30, 10),
    slider("saving", "Marginal propensity to save", 0.05, 0.4, 0.2, 0.05),
    slider("tax", "Marginal tax rate", 0, 0.3, 0.1, 0.05),
    slider("imports", "Marginal propensity to import", 0, 0.25, 0.1, 0.05),
    slider("income", "Current national income", 0, 250, 75),
  ],
  details: {
    interpretation:
      "Saving is modeled as a share of after-tax income. Taxes and imports are modeled as shares of gross income.",
  },
  compute(values) {
    const total =
      num(values, "investment") +
      num(values, "government") +
      num(values, "exports");
    const tax = num(values, "tax");
    const propensity =
      num(values, "saving") * (1 - tax) + tax + num(values, "imports");
    const income = num(values, "income");
    const equilibrium = total / propensity;
    const net = total - propensity * income;
    const xMax = Math.max(100, income, equilibrium) * 1.16;
    const yMax = Math.max(20, propensity * xMax, total) * 1.1;
    return {
      scenes: [
        {
          xLabel: "National income",
          yLabel: "Planned flows",
          xMax,
          yMax,
          curves: [
            curve(
              "injections",
              "I + G + X",
              horizontalLine(total, xMax),
              "secondary",
            ),
            curve(
              "leakages",
              "S + T + M",
              segment(0, 0, xMax, propensity * xMax),
            ),
            ...(income === 0
              ? []
              : [
                  curve(
                    "current",
                    "Current income",
                    verticalLine(income, yMax),
                    "reference",
                  ),
                ]),
          ],
          points: [{ id: "equilibrium", label: "E", x: equilibrium, y: total }],
          guides: [
            {
              id: "equilibrium",
              x: equilibrium,
              y: total,
              xLabel: round1(equilibrium),
              yLabel: round1(total),
            },
          ],
        },
      ],
      readouts: readouts([
        ["Planned injections", total],
        ["Leakages at current income", propensity * income],
        ["Equilibrium income", equilibrium],
        ["Injections less leakages", net],
      ]),
      explanation:
        Math.abs(net) < 1e-8
          ? "Planned injections equal leakages at current income."
          : `At current income, ${net > 0 ? "injections exceed leakages and income tends to rise" : "leakages exceed injections and income tends to fall"}.`,
    };
  },
};

const lorenz: GraphDefinition = {
  id: "lorenz-curve-and-gini-coefficient",
  title: "Lorenz Curve and Gini Coefficient",
  category: "Income Distribution",
  description:
    "Edit the income shares of five equal population groups and compare inequality before and after redistribution.",
  controls: [
    ...[5, 10, 15, 25, 45].map((weight, index) =>
      slider(
        `quintile${index}`,
        `Quintile ${index + 1} income weight`,
        0,
        60,
        weight,
      ),
    ),
    slider("redistribution", "Redistribute equally", 0, 100, 0, 1, "%"),
  ],
  presets: [
    {
      id: "equal",
      label: "Equal shares",
      values: {
        quintile0: 20,
        quintile1: 20,
        quintile2: 20,
        quintile3: 20,
        quintile4: 20,
        redistribution: 0,
      },
    },
    {
      id: "unequal",
      label: "Unequal shares",
      values: {
        quintile0: 2,
        quintile1: 4,
        quintile2: 8,
        quintile3: 26,
        quintile4: 60,
        redistribution: 0,
      },
    },
  ],
  details: {
    interpretation:
      "Weights are sorted from lowest to highest and normalized to 100%. Redistribution transfers the selected fraction of income into a pool shared equally. All-zero weights use equal shares.",
    mistake:
      "The Gini is estimated from the five grouped shares. It does not capture income differences within a quintile.",
  },
  compute(values) {
    const weights = [0, 1, 2, 3, 4]
      .map((index) => num(values, `quintile${index}`))
      .sort((a, b) => a - b);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const shares = weights.map((weight) =>
      total > 0 ? (100 * weight) / total : 20,
    );
    const redistribution = num(values, "redistribution") / 100;
    const after = shares.map(
      (share) => share * (1 - redistribution) + 20 * redistribution,
    );
    const lorenzPoints = (distribution: number[]) => [
      { x: 0, y: 0 },
      ...distribution.map((_, index) => ({
        x: 20 * (index + 1),
        y:
          index === 4
            ? 100
            : distribution
                .slice(0, index + 1)
                .reduce((sum, share) => sum + share, 0),
      })),
    ];
    const original = lorenzPoints(shares);
    const current = lorenzPoints(after);
    const gini = (points: typeof original) =>
      Math.max(
        0,
        1 -
          points
            .slice(1)
            .reduce(
              (sum, point, index) => sum + (point.y + points[index].y) / 500,
              0,
            ),
      );
    return {
      scenes: [
        {
          xLabel: "Cumulative population (%)",
          yLabel: "Cumulative income (%)",
          xMax: 106,
          yMax: 110,
          curves: [
            curve("equal", "Equality", segment(0, 0, 100, 100), "muted"),
            ...(redistribution > 0
              ? [curve("before", "Before", original, "reference")]
              : []),
            curve("lorenz", "Lorenz curve", current, "secondary"),
          ],
          regions: [{ id: "inequality", fill: "dwl", points: current }],
        },
      ],
      readouts: readouts([
        ["Gini before", gini(original).toFixed(3)],
        ["Gini after", gini(current).toFixed(3)],
        ["Poorest fifth’s share", `${round1(after[0])}%`],
        ["Richest fifth’s share", `${round1(after[4])}%`],
      ]),
      explanation:
        redistribution > 0
          ? "The equal transfer moves the Lorenz curve toward the line of equality and reduces inequality whenever the original shares differ."
          : "The gap between the Lorenz curve and the equality line measures inequality. A larger gap means a larger Gini coefficient.",
    };
  },
};

const incomeTax: GraphDefinition = {
  id: "income-tax-structures",
  title: "Income Tax Structures",
  category: "Fiscal Policy",
  description:
    "Compare average and marginal tax rates under progressive, proportional, and regressive schedules.",
  controls: [
    choices("type", "Tax schedule", "progressive", [
      ["progressive", "Progressive"],
      ["proportional", "Proportional"],
      ["regressive", "Regressive"],
    ]),
    slider("rate", "Base rate", 5, 35, 20, 1, "%"),
    slider("income", "Taxable income", 1, 120, 65),
  ],
  details: {
    interpretation:
      "The marginal rate applies to the next unit of taxable income. The average rate divides total tax by total taxable income.",
  },
  compute(values) {
    const type = str(values, "type");
    const rate = num(values, "rate");
    const income = num(values, "income");
    const rates =
      type === "progressive"
        ? [rate - 5, rate, rate + 10]
        : type === "regressive"
          ? [rate + 10, rate, rate - 5]
          : [rate, rate, rate];
    const tax = (y: number) =>
      (rates[0] * Math.min(y, 30) +
        rates[1] * Math.min(Math.max(0, y - 30), 40) +
        rates[2] * Math.max(0, y - 70)) /
      100;
    const average = (y: number) => (y === 0 ? rates[0] : (100 * tax(y)) / y);
    const marginal = income < 30 ? rates[0] : income < 70 ? rates[1] : rates[2];
    return {
      scenes: [
        {
          xLabel: "Taxable income",
          yLabel: "Tax rate (%)",
          xMax: 125,
          yMax: 50,
          curves: [
            curve(
              "marginal",
              "Marginal rate",
              [
                { x: 0, y: rates[0] },
                { x: 30, y: rates[0] },
                { x: 30, y: rates[1] },
                { x: 70, y: rates[1] },
                { x: 70, y: rates[2] },
                { x: 120, y: rates[2] },
              ],
              "secondary",
            ),
            curve(
              "average",
              "Average rate",
              sampleCurve(average, 0, 120, 50),
              "primary",
            ),
          ],
          points: [
            {
              id: "current",
              label: "Current average",
              x: income,
              y: average(income),
            },
          ],
        },
      ],
      readouts: readouts([
        ["Tax owed", tax(income)],
        ["After-tax income", income - tax(income)],
        ["Average rate", `${round1(average(income))}%`],
        ["Marginal rate", `${round1(marginal)}%`],
      ]),
      explanation:
        type === "proportional"
          ? "Every unit of income faces the same rate, so the average and marginal rates coincide."
          : `Only income above each threshold faces the new rate. Across the brackets, the average rate ${type === "progressive" ? "rises" : "falls"} as income increases.`,
    };
  },
};

const laffer: GraphDefinition = {
  id: "laffer-curve",
  title: "Laffer Curve",
  category: "Fiscal Policy",
  description:
    "Explore how an assumed behavioral response to tax rates changes the tax base and revenue.",
  controls: [
    slider("rate", "Tax rate", 0, 100, 35, 1, "%"),
    slider("response", "Tax base sensitivity", 0.5, 4, 1.5, 0.25),
    slider("base", "Untaxed tax base", 50, 160, 100, 5),
  ],
  details: {
    mistake:
      "The shape and peak follow the assumed behavior. The graph alone cannot identify the revenue-maximizing rate of a real tax.",
  },
  compute(values) {
    const rate = num(values, "rate");
    const response = num(values, "response");
    const base = num(values, "base");
    const taxable = (taxRate: number) => base * (1 - taxRate / 100) ** response;
    const revenue = (taxRate: number) => (taxRate / 100) * taxable(taxRate);
    const peak = 100 / (1 + response);
    const yMax = revenue(peak) * 1.23;
    return {
      scenes: [
        {
          xLabel: "Tax rate (%)",
          yLabel: "Tax revenue",
          xMax: 105,
          yMax,
          curves: [
            curve("revenue", "Revenue", sampleCurve(revenue, 0, 100, yMax)),
          ],
          points: [
            {
              id: "peak",
              label: "Peak",
              x: peak,
              y: revenue(peak),
              muted: true,
            },
            { id: "current", label: "Current", x: rate, y: revenue(rate) },
          ],
        },
      ],
      readouts: readouts([
        ["Tax base", taxable(rate)],
        ["Revenue", revenue(rate)],
        ["Revenue-maximizing rate", `${round1(peak)}%`],
      ]),
      explanation:
        Math.abs(rate - peak) < 0.1
          ? "The tax rate is at the model’s revenue peak."
          : `At the selected rate, a small tax increase would ${rate < peak ? "raise" : "lower"} revenue under the assumed response.`,
    };
  },
};

const benefits: GraphDefinition = {
  id: "benefits-withdrawal-and-poverty-trap",
  title: "Benefits Withdrawal and Poverty Trap",
  category: "Income Distribution",
  description:
    "Follow disposable income as taxes rise and means-tested benefits are withdrawn.",
  controls: [
    slider("benefit", "Maximum benefit", 5, 35, 20),
    slider("withdrawal", "Benefit withdrawal rate", 10, 100, 70, 1, "%"),
    slider("tax", "Marginal tax rate", 0, 50, 25, 1, "%"),
    slider("earnings", "Gross earnings", 0, 120, 25),
  ],
  presets: [
    {
      id: "trap",
      label: "High effective tax",
      values: { withdrawal: 80, tax: 30, earnings: 25 },
    },
    {
      id: "taper",
      label: "Slower withdrawal",
      values: { withdrawal: 40, tax: 20, earnings: 25 },
    },
  ],
  details: {
    interpretation:
      "Benefits start to taper once gross earnings exceed 10. Income tax applies above a separate allowance of 15. The effective marginal tax rate includes benefit withdrawal.",
  },
  compute(values) {
    const benefit = num(values, "benefit");
    const withdrawal = num(values, "withdrawal") / 100;
    const tax = num(values, "tax") / 100;
    const earnings = num(values, "earnings");
    const cutoff = 10 + benefit / withdrawal;
    const benefitAt = (gross: number) =>
      Math.max(0, benefit - withdrawal * Math.max(0, gross - 10));
    const taxAt = (gross: number) => tax * Math.max(0, gross - 15);
    const disposable = (gross: number) =>
      gross + benefitAt(gross) - taxAt(gross);
    const effective =
      (earnings >= 15 ? tax : 0) +
      (earnings >= 10 && earnings < cutoff ? withdrawal : 0);
    const xMax = 128;
    const breakpoints = [0, 10, 15, cutoff, 120]
      .filter((point) => point <= 120)
      .sort((a, b) => a - b);
    return {
      scenes: [
        {
          xLabel: "Gross earnings",
          yLabel: "Income",
          xMax,
          yMax: 165,
          curves: [
            curve(
              "gross",
              "Gross earnings",
              segment(0, 0, 120, 120),
              "reference",
            ),
            curve(
              "net",
              "Disposable income",
              breakpoints.map((x) => ({ x, y: disposable(x) })),
            ),
            curve(
              "benefits",
              "Benefits",
              breakpoints.map((x) => ({ x, y: benefitAt(x) })),
              "secondary",
            ),
          ],
          points: [
            {
              id: "current",
              label: "Current",
              x: earnings,
              y: disposable(earnings),
            },
          ],
        },
      ],
      readouts: readouts([
        ["Disposable income", disposable(earnings)],
        ["Benefits received", benefitAt(earnings)],
        ["Income tax", taxAt(earnings)],
        ["Effective marginal tax", `${round1(100 * effective)}%`],
      ]),
      explanation:
        effective > 1
          ? "Taxes and withdrawal together take more than the next dollar of earnings. Earning more locally reduces disposable income."
          : `The household keeps ${round1(100 * (1 - effective))} cents from the next dollar of earnings at the selected point.`,
    };
  },
};

export const policyGraphDefinitions = [
  bufferStock,
  permits,
  rent,
  consumption,
  keynesianCross,
  injections,
  lorenz,
  incomeTax,
  laffer,
  benefits,
];
