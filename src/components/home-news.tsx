import Link from "next/link";

import { AdSlot } from "@/components/news/ad-slot";
import { api } from "@/lib/api";
import { articleHref, timeAgo } from "@/lib/news";

const COUNT = 3;

type Item = {
  key: string;
  label: string; // section, or the publisher for an outside story
  title: string;
  publishedAt: string;
  href: string;
  external: boolean;
};

/** Home page side column, under the rate trend: three top stories and a small ad banner.
 *  Our own articles come first; real headlines from other publishers fill the rest.
 *  Server component; the page streams it in its own Suspense so it never holds up rankings. */
export async function HomeNews() {
  const front = await api.newsFront().catch(() => null);
  if (!front) return null;

  const own: Item[] = [front.lead, ...front.top, ...front.latest]
    .filter((a) => a !== null)
    .filter((a, i, all) => all.findIndex((b) => b.slug === a.slug) === i)
    .map((a) => ({
      key: a.slug,
      label: a.section.label,
      title: a.title,
      publishedAt: a.published_at,
      href: articleHref(a.slug),
      external: false,
    }));
  const outside: Item[] = (front.headlines ?? []).map((h) => ({
    key: h.url,
    label: h.source_name,
    title: h.title,
    publishedAt: h.published_at,
    href: h.url,
    external: true,
  }));
  const stories = [...own, ...outside].slice(0, COUNT);

  return (
    <div className="flex flex-col gap-5">
      {stories.length > 0 && (
        <section
          aria-labelledby="home-news-heading"
          className="rounded-xl border border-line bg-surface p-4"
        >
          <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
            <h2
              id="home-news-heading"
              className="font-display text-base font-extrabold tracking-tight"
            >
              Top news
            </h2>
            <Link
              href="/insights"
              className="text-xs font-semibold text-accent-text hover:underline"
            >
              All news &amp; insights →
            </Link>
          </div>
          <ol>
            {stories.map((s) => (
              <li
                key={s.key}
                className="border-b border-line py-2.5 last:border-0 last:pb-0"
              >
                <p className="text-[0.65rem] font-bold tracking-[0.14em] text-muted uppercase">
                  {s.label} ·{" "}
                  <time dateTime={s.publishedAt}>
                    {timeAgo(s.publishedAt, front.as_of)}
                  </time>
                </p>
                {s.external ? (
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block font-display text-sm leading-snug font-semibold hover:underline"
                  >
                    {s.title}
                    <span aria-hidden className="ml-1 text-muted">
                      ↗
                    </span>
                    <span className="sr-only">
                      {" "}
                      (opens {s.label} in a new tab)
                    </span>
                  </a>
                ) : (
                  <Link
                    href={s.href}
                    className="mt-0.5 block font-display text-sm leading-snug font-semibold hover:underline"
                  >
                    {s.title}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
      <AdSlot placement="inline" ad={front.ads.inline} />
    </div>
  );
}
