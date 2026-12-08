import type { ReactNode } from 'react';

export interface FileTreeEntry {
  name: string;
  description?: ReactNode;
  children?: FileTreeEntry[];
}

export function FileTree({
  entries,
  label,
}: {
  entries: FileTreeEntry[];
  label: ReactNode;
}) {
  return (
    <figure className="sl-file-tree">
      <figcaption>{label}</figcaption>
      <FileTreeList entries={entries} />
    </figure>
  );
}

function FileTreeList({ entries }: { entries: FileTreeEntry[] }) {
  return (
    <ul>
      {entries.map((entry) => (
        <li key={entry.name}>
          <div className="sl-file-tree-row">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {entry.children ? (
                <path d="M3 7V5h6l2 2h10v13H3Z" />
              ) : (
                <>
                  <path d="M5 3h9l5 5v13H5Z M14 3v6h5" />
                  <path d="M8 13h8M8 17h6" />
                </>
              )}
            </svg>
            <code>{entry.name}</code>
            {entry.description && <span>{entry.description}</span>}
          </div>
          {entry.children && <FileTreeList entries={entry.children} />}
        </li>
      ))}
    </ul>
  );
}
