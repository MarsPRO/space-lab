import type { useSite } from '@marspro/space-lab/react';

type Entry = ReturnType<typeof useSite>['entries'][number];

export function readingOrder(
  entries: readonly Entry[],
  sectionOrder: readonly string[],
  sourceLocale: string,
) {
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    if (entry.kind !== 'document') continue;
    const title =
      typeof entry.title === 'string'
        ? entry.title
        : (entry.title[sourceLocale] ?? '');
    const group = entry.group ?? title.split('/')[0];
    groups.set(group, [...(groups.get(group) ?? []), entry]);
  }
  const rank = (group: string) => {
    const index = sectionOrder.indexOf(group);
    return index < 0 ? sectionOrder.length : index;
  };
  return [...groups]
    .sort(([first], [second]) => rank(first) - rank(second))
    .flatMap(([, items]) => items);
}
