import Image from "next/image";
import Link from "next/link";
import { getLocaleSettings, getLocalizedHref } from "../../lib/i18n";
import { getProjectStory } from "../../lib/project-stories";

export default function FeaturedProjects({ content, projects, locale }) {
  if (!content || projects.length === 0) return null;

  const { direction } = getLocaleSettings(locale);

  return (
    <section
      data-featured-projects
      className="mb-12 rounded-2xl border border-primary-500/20 bg-gradient-to-br from-primary-950/40 via-[#181818] to-secondary-950/30 p-4 sm:p-8"
      aria-labelledby="featured-projects-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="portfolio-scroll-reveal mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary-300">
            {content.eyebrow}
          </p>
          <h3 id="featured-projects-heading" data-reveal="text" className="portfolio-scroll-reveal text-2xl font-bold text-white sm:text-3xl">
            {content.heading}
          </h3>
          <p className="portfolio-scroll-reveal mt-3 leading-7 text-[#ADB7BE]" style={{ "--reveal-order": 1 }}>
            {content.description}
          </p>
        </div>
        <a
          href="#all-projects"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-primary-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
        >
          {content.browseAll}
          <span aria-hidden="true">↓</span>
        </a>
      </div>
      <ul className="mt-8 space-y-6 sm:space-y-8">
        {projects.map((project) => {
          const steps = getProjectStory(project.slug, locale);
          const canPin = steps.length > 1;

          return (
            <li
              key={project.id}
              className={canPin ? "project-story project-story--pinned" : "project-story"}
              style={{ "--story-transitions": steps.length - 1 }}
            >
              <div className="project-story-stage rounded-xl border border-white/10 bg-[#121212]/90 p-3 sm:p-6 lg:p-8">
                <header className="flex flex-wrap items-start justify-between gap-4">
                  <div className="portfolio-scroll-reveal min-w-0 lg:max-w-[75%]" data-reveal="text">
                    <h4 className="text-xl font-semibold leading-tight text-white sm:text-2xl">
                      {project.title}
                    </h4>
                    <p className="mt-2 text-sm font-medium leading-6 text-primary-300">
                      {project.tagline}
                    </p>
                  </div>
                  <Link
                    href={getLocalizedHref(locale, `projects/${project.slug}/`)}
                    className="self-center rounded-sm text-sm font-medium text-primary-300 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
                  >
                    {content.viewDetails}
                  </Link>
                </header>

                {steps.length > 0 && (
                  <div className="project-story-viewport mt-6">
                    <ol className="project-story-track" role="list">
                      {steps.map(({ image, imageAlt, title, description }, index) => (
                        <li
                          key={image}
                          className="project-story-slide"
                          dir={direction}
                          style={{ "--story-chapter": index }}
                        >
                          <figure className="project-story-frame relative aspect-video overflow-hidden rounded-lg border border-white/10 bg-[#101018]">
                            <Image
                              src={image}
                              alt={imageAlt}
                              fill
                              sizes="(min-width: 1536px) 750px, (min-width: 1024px) 46vw, 90vw"
                              className="object-contain"
                            />
                          </figure>
                          <div className="project-story-step border-s-2 border-primary-500/50 ps-4">
                            <h5 className="text-lg font-semibold text-white sm:text-xl">{title}</h5>
                            <p className="mt-2 text-sm leading-6 text-[#ADB7BE] sm:text-base sm:leading-7">
                              {description}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="mt-6">
                  {canPin && (
                    <div className="project-story-progress" aria-hidden="true" />
                  )}
                  <ul role="list" className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {project.techStack.slice(0, 3).map((tech, index) => (
                      <li
                        key={tech}
                        style={{ "--reveal-order": index }}
                        className="portfolio-scroll-reveal rounded-full border border-[#33353F] px-2.5 py-1 text-xs text-slate-300"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
