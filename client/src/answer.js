// Splits one line of an AI answer into text, bold and link parts. Never produces HTML.
export function parseLine(line) {
  const parts = [];
  const pattern = /\[([^\]]+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)|\*\*([^*]+)\*\*|(https?:\/\/[^\s<>]*[^\s<>.,;:!?)])/g;
  let end = 0;
  for (const match of line.matchAll(pattern)) {
    if (match.index > end) parts.push({ text: line.slice(end, match.index) });
    if (match[3]) parts.push({ text: match[3], bold: true });
    else parts.push({ text: match[1] ?? match[4], url: match[2] ?? match[4] });
    end = match.index + match[0].length;
  }
  if (end < line.length) parts.push({ text: line.slice(end) });
  return parts;
}
