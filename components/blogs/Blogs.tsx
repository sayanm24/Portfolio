import { ArrowUpRight, Clock, PenLine } from "@/components/ui/icons";
import { blogPosts } from "@/data/about";
import { SectionHeading } from "@/components/ui/SectionHeading";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

export function Blogs() {
  const hasPublished = blogPosts.some((p) => p.published);
  return (
    <section id="blogs" aria-labelledby="blogs-title" className="relative border-t border-line py-24 surface-glass sm:py-32">
      <div className="container-x">
        <SectionHeading
          id="blogs-title"
          index="08"
          label="Blogs & learning"
          title="Notes from the build"
          intro={
            hasPublished
              ? "Development experiments, project journeys, technical learnings and UI/UX discoveries."
              : "Writing is on the way: build journeys, technical learnings and UI/UX discoveries. These are planned topics, not published yet."
          }
        />
        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {blogPosts.map((post) => {
            const body = (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="label rounded-full border border-line px-3 py-1 text-[0.6rem] text-beige">{post.category}</span>
                  {post.published ? (
                    <ArrowUpRight className="h-5 w-5 text-muted transition-all duration-300 group-hover:rotate-45 group-hover:text-cream" aria-hidden="true" />
                  ) : (
                    <span className="label inline-flex items-center gap-1.5 text-[0.6rem] text-accent-ink">
                      <PenLine className="h-3 w-3" aria-hidden="true" /> Planned
                    </span>
                  )}
                </div>
                <h3 className="mt-8 font-serif text-[1.65rem] font-semibold leading-tight text-cream">{post.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                <p className="label mt-auto flex items-center gap-3 pt-8 text-[0.62rem] text-muted">
                  {post.published && post.date ? <time dateTime={post.date}>{formatDate(post.date)}</time> : <span>Not yet published</span>}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {post.readingTime ?? "Reading time TBA"}
                  </span>
                </p>
              </>
            );
            const cls =
              "group flex h-full flex-col rounded-[1.5rem] border border-line bg-ink p-6 transition-[border-color,transform] duration-500 sm:p-7";
            return (
              <li key={post.title} data-reveal>
                {post.published && post.url ? (
                  <a href={post.url} className={`${cls} hover:-translate-y-1 hover:border-line-strong`}>
                    {body}
                  </a>
                ) : (
                  <article className={`${cls} border-dashed`}>{body}</article>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
