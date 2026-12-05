import type { ExternalHeadline } from "@/lib/api";
import { timeAgo } from "@/lib/news";

/** Other publishers' stories: headline, source and time, linking out. Nothing is
 *  republished; the story stays on the publisher's site.
 *  `featured`: the page's main news (no articles of our own yet), so the short summary
 *  each publisher provides is shown too. */
export function AroundTheWeb({
  headlines,
  asOf,
  featured = false,
}: {
  headlines: ExternalHeadline[];
  asOf: string;
  featured?: boolean;
}) {
  if (headlines.length === 0) return null;
  const shown = featured ? headlines : headlines.slice(0, 8);
  return (
    <section
      aria-labelledby="around-heading"
      className="flex flex-col gap-4"
      data-reveal
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b-2 border-ink pb-2">
        <h2
          id="around-heading"
          className="font-display text-xl font-extrabold tracking-tight"
        >
          {featured ? "Latest news" : "Around the web"}
        </h2>
        <p className="text-xs text-muted">
          Stories from other publishers. Headlines via{" "}
          <a
            href="https://newsapi.org"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-ink"
          >
            NewsAPI.org
          </a>
        </p>
      </div>
      <ul
        className={`grid gap-x-8 sm:grid-cols-2 ${featured ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
      >
        {shown.map((h) => (
          <li
            key={h.url}
            className={`border-b border-line ${featured ? "py-4" : "py-3"}`}
          >
            <a
              href={h.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-1.5"
            >
              <span className="text-[0.68rem] font-bold tracking-[0.14em] text-muted uppercase">
                {h.source_name} ·{" "}
                <time dateTime={h.published_at}>
                  {timeAgo(h.published_at, asOf)}
                </time>
              </span>
              <span
                className={`font-display leading-snug font-semibold group-hover:underline ${featured ? "text-lg" : ""}`}
              >
                {h.title}
                <span aria-hidden className="ml-1 text-muted">
                  ↗
                </span>
                <span className="sr-only">
                  {" "}
                  (opens {h.source_name} in a new tab)
                </span>
              </span>
              {featured && h.description && (
                <span className="line-clamp-3 text-sm text-muted">
                  {h.description}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
