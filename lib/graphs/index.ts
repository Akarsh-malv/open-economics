import { consumerGraphDefinitions } from "./definitions/consumer";
import { developmentGraphDefinitions } from "./definitions/development";
import { macroGraphDefinitions } from "./definitions/macro";
import { microGraphDefinitions } from "./definitions/micro";
import { policyGraphDefinitions } from "./definitions/policy";
import type { GraphDefinition } from "./engine";

export const allGraphDefinitions: GraphDefinition[] = [
  ...microGraphDefinitions,
  ...macroGraphDefinitions,
  ...consumerGraphDefinitions,
  ...policyGraphDefinitions,
  ...developmentGraphDefinitions,
];

export function getGraphDefinition(id: string): GraphDefinition | null {
  return allGraphDefinitions.find((graph) => graph.id === id) ?? null;
}

export function matchesGraphSearch(
  graph: GraphDefinition,
  search: string,
): boolean {
  const query = search.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const text = `${graph.title} ${graph.category} ${graph.id}`.toLowerCase();
  return query.every((word) => text.includes(word));
}
