import "server-only";

import { stripBasicMarkdown } from "@/lib/markdown/strip-markdown";
import { getCurriculumLessonContent } from "./curriculum-content";

export function getLessonCards(source: string) {
  const content = getCurriculumLessonContent(source);
  const headings = [...content.matchAll(/^##[ \t]+([^\r\n]+)$/gm)];

  if (headings.length === 0) return [{ number: 1, title: null, content }];

  const introduction = content.slice(0, headings[0].index).trim();
  return headings.map((heading, index) => {
    const start = heading.index + heading[0].length;
    const end = headings[index + 1]?.index ?? content.length;
    const section = content.slice(start, end).trim();
    const title = stripBasicMarkdown(heading[1])
      .replace(/^Card \d+ of \d+ [—–-] /i, "")
      .replace(/\\([\\`$*_[\]<>|~])/g, "$1");

    return {
      number: index + 1,
      title,
      content:
        index === 0 && introduction ? `${introduction}\n\n${section}` : section,
    };
  });
}
