import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  useLocale,
  useTheme,
  useMessages,
  useI18n,
  useSite,
  useText,
  Source,
} from '@marspro/space-lab/react';
import '../styles/docs.css';
import { documentCatalogs } from 'virtual:space-lab/document-catalogs';
import { config } from 'virtual:space-lab/site';
import { loadSnippetMessages } from './snippet-catalogs.js';
import { renderSnippet } from './snippet-template.js';
import { readingOrder } from './reading-order.js';

interface PageMessages {
  page: string;
  locale: string;
  values: Record<string, string>;
  snippetLocale: string;
  snippets: Record<string, string>;
}
const messagesContext = createContext<PageMessages | null>(null);
export const PageMessagesProvider = messagesContext.Provider;

export function Text({ k }: { k: string }) {
  const messages = useContext(messagesContext);
  const value = messages?.values[k];
  if (value === undefined) throw new Error(`Missing document message: ${k}`);
  return value
    .split(/(`[^`\n]+`)/g)
    .map((part, index) =>
      part.startsWith('`') && part.endsWith('`') ? (
        <code key={index}>{part.slice(1, -1)}</code>
      ) : (
        part
      ),
    );
}

export function Workflow({
  labelKey,
  children,
}: {
  labelKey: string;
  children: ReactNode;
}) {
  const messages = useContext(messagesContext);
  return (
    <div
      className="sl-workflow"
      role="group"
      aria-label={messages?.values[labelKey]}
    >
      {children}
    </div>
  );
}

export function Document({
  page,
  children,
  overview = false,
}: {
  page: string;
  children: ReactNode;
  overview?: boolean;
}) {
  const locale = useLocale();
  const { registry } = useI18n();
  const requestedLocale =
    typeof window === 'undefined'
      ? locale
      : (new URLSearchParams(window.location.hash.slice(1)).get('locale') ??
        locale);
  const snippetLocale = Object.hasOwn(registry.locales, requestedLocale)
    ? requestedLocale
    : locale;
  const supplied = useContext(messagesContext);
  const [loaded, setLoaded] = useState<PageMessages | null>(null);
  const [error, setError] = useState('');
  const { t } = useMessages('spaceLab');
  const ready =
    supplied?.page === page &&
    supplied.locale === locale &&
    supplied.snippetLocale === snippetLocale
      ? supplied
      : loaded?.page === page &&
          loaded.locale === locale &&
          loaded.snippetLocale === snippetLocale
        ? loaded
        : null;
  useEffect(() => {
    let active = true;
    if (
      supplied?.page === page &&
      supplied.locale === locale &&
      supplied.snippetLocale === snippetLocale
    )
      return;
    setError('');
    const load = documentCatalogs[page]?.[locale];
    if (!load) {
      setError('Missing document catalog');
      return;
    }
    void Promise.all([load(), loadSnippetMessages(snippetLocale)])
      .then(([values, snippets]) => {
        if (active)
          setLoaded({ page, locale, values, snippetLocale, snippets });
      })
      .catch(() => {
        if (active) setError('Cannot load document resources');
      });
    return () => {
      active = false;
    };
  }, [page, locale, supplied, snippetLocale]);
  if (error) throw new Error(error);
  if (!ready) return <p role="status">{t('loading')}</p>;
  return (
    <messagesContext.Provider value={ready}>
      <div className={overview ? 'sl-overview' : 'sl-docs'}>{children}</div>
    </messagesContext.Provider>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="sl-doc-header">
      <p className="lab-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="lab-lead">{lead}</p>
      {children}
    </header>
  );
}

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="sl-section">
      {title !== undefined && <h2>{title}</h2>}
      {children}
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <aside className="sl-note">{children}</aside>;
}

export function DocLink({
  page,
  anchor,
  example: requestedExample,
  children,
  className = '',
  direction,
}: {
  page: string;
  anchor?: string;
  example?: string;
  children: ReactNode;
  className?: string;
  direction?: 'previous' | 'next';
}) {
  const renderedLocale = useLocale();
  const locale =
    typeof window === 'undefined'
      ? renderedLocale
      : (new URLSearchParams(window.location.hash.slice(1)).get('locale') ??
        renderedLocale);
  const theme = useTheme();
  const id = /^(doc|examples):/.test(page) ? page : `doc:docs--guide--${page}`;
  const example =
    requestedExample ??
    (page === 'examples:examples--workbench'
      ? 'Interactive'
      : [
            'examples:examples--tutorial--request',
            'examples:examples--tutorial--requestreact',
          ].includes(page)
        ? 'Incomplete'
        : '');
  return (
    <a
      className={className}
      target="_top"
      href={
        'index.html#' +
        new URLSearchParams({
          page: id,
          locale,
          theme,
          ...(anchor ? { anchor } : {}),
          ...(example ? { example, panel: 'props' } : {}),
        }).toString()
      }
    >
      {direction ? (
        <>
          <Direction previous={direction === 'previous'} />
          <strong>{children}</strong>
        </>
      ) : (
        children
      )}
    </a>
  );
}

export function TOC({ children }: { children: ReactNode }) {
  const { t } = useMessages('docs');
  const navigation = useRef<HTMLElement>(null);
  const [active, setActive] = useState('');
  useEffect(() => {
    const links = Array.from(
      navigation.current?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') ??
        [],
    );
    const sections = links
      .map((link) => document.getElementById(link.hash.slice(1)))
      .filter((section): section is HTMLElement => section !== null);
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: HTMLElement | undefined = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= 100) current = section;
      }
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2
      )
        current = sections.at(-1);
      setActive(current?.id ?? '');
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [children]);
  useEffect(() => {
    for (const link of navigation.current?.querySelectorAll('a[href^="#"]') ??
      []) {
      if (link.getAttribute('href') === '#' + active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }, [active, children]);
  return (
    <nav
      ref={navigation}
      className="sl-toc"
      aria-label={t('onThisPage')}
      onClick={(event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const href = target.closest('a')?.getAttribute('href');
        if (!href?.startsWith('#')) return;
        event.preventDefault();
        setActive(href.slice(1));
        document.getElementById(href.slice(1))?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'auto'
            : 'smooth',
          block: 'start',
        });
      }}
    >
      <strong>{t('onThisPage')}</strong>
      {children}
    </nav>
  );
}

export function Continue() {
  const { t } = useMessages('docs');
  const messages = useContext(messagesContext);
  const { entries } = useSite();
  const { registry } = useI18n();
  const text = useText();
  if (!messages) return null;
  const documents = readingOrder(
    entries,
    config.sectionOrder ?? [],
    registry.sourceLocale,
  );
  const index = documents.findIndex(
    (entry) => entry.documentPath?.replace(/\.mdx?$/, '') === messages.page,
  );
  if (index < 0) return null;
  const title = (entry: (typeof documents)[number]) =>
    text(
      entry.versions?.[messages.snippetLocale]?.title ?? entry.title,
      messages.snippetLocale,
    )
      .split('/')
      .pop();
  const previous = documents[index - 1];
  const next = documents[index + 1];
  return (
    <nav className="sl-next" aria-label={t('continue')}>
      {previous && (
        <DocLink page={previous.id} direction="previous">
          {title(previous)}
        </DocLink>
      )}
      {next && (
        <DocLink page={next.id} direction="next">
          {title(next)}
        </DocLink>
      )}
    </nav>
  );
}

export function Direction({ previous = false }: { previous?: boolean }) {
  const { t } = useMessages('docs');
  return <small>{previous ? `← ${t('previous')}` : `${t('next')} →`}</small>;
}

export function Code({
  value,
  language,
  syntax = 'tsx',
  showLineNumbers = true,
  startingLineNumber = 1,
}: {
  value: string;
  language: ReactNode;
  syntax?: string;
  showLineNumbers?: boolean;
  startingLineNumber?: number;
}) {
  const { t } = useMessages('docs');
  const messages = useContext(messagesContext);
  const code = renderSnippet(value, messages?.snippets ?? {});
  const [status, setStatus] = useState('');
  return (
    <div className="sl-code">
      <div>
        <span>{language}</span>
        <button
          onClick={() => {
            void (async () => {
              try {
                await navigator.clipboard.writeText(code);
                setStatus(t('copied'));
              } catch {
                setStatus(t('copyFailed'));
              }
            })();
          }}
        >
          {t('copy')}
        </button>
        <span role="status">{status}</span>
      </div>
      <Source
        code={code}
        language={syntax}
        showLineNumbers={showLineNumbers}
        startingLineNumber={startingLineNumber}
      />
    </div>
  );
}
