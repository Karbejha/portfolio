import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "../../lib/seo-config";
import { getLocalizedHref } from "../../lib/i18n";

const HeroSection = ({ locale, content, direction }) => {
  const textAlignClass = direction === "rtl" ? "lg:text-right" : "lg:text-left";

  return (
    <section className="portfolio-hero lg:pt-16" id="hero" aria-label={content.ariaLabel}>
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10">
        <div className={`portfolio-hero-copy text-center ${textAlignClass}`}>
          <h1 className="text-white mb-4 text-2xl sm:text-4xl md:text-5xl xl:text-6xl xl:leading-normal font-extrabold">
            <span className="portfolio-hero-enter inline-block max-w-full text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-600">
              {content.greeting}
            </span>
            <br />
            <span className="portfolio-hero-enter inline-block text-white text-2xl sm:text-3xl lg:text-4xl" style={{ "--hero-delay": "60ms" }}>
              {content.role}
            </span>
          </h1>
          <p className="portfolio-hero-enter text-[#ADB7BE] text-base sm:text-lg mb-6 lg:text-xl" style={{ "--hero-delay": "110ms" }}>
            {content.intro}
            <br />
            {content.stack}
          </p>
          <div
            className="flex flex-wrap justify-center gap-2 mb-6 lg:justify-start"
            aria-label={content.skillsLabel}
          >
            {content.keySkills.map((skill, index) => (
              <span
                key={skill}
                className="portfolio-hero-enter bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-3 py-1 rounded-full text-sm"
                style={{ "--hero-delay": `${155 + index * 35}ms` }}
              >
                {skill}
              </span>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href={getLocalizedHref(locale, "#contact")}
              data-reveal="control"
              className="portfolio-hero-enter px-6 inline-block py-3 w-full sm:w-fit rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 hover:bg-slate-200 text-white"
              style={{ "--hero-delay": "250ms" }}
              aria-label={content.hireMeLabel}
            >
              {content.hireMe}
            </Link>
            <Link
              href={siteConfig.links.cv}
              data-reveal="control"
              target="_blank"
              rel="noopener noreferrer"
              className="portfolio-hero-enter px-1 inline-block py-1 w-full sm:w-fit rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 hover:bg-slate-800 text-white"
              style={{ "--hero-delay": "290ms" }}
              aria-label={content.cvLabel}
            >
              <span className="block bg-[#121212] hover:bg-slate-800 rounded-full px-5 py-2">
                {content.cv}
              </span>
            </Link>
          </div>
        </div>
        <div className="portfolio-hero-portrait order-first aspect-square w-40 justify-self-center rounded-full bg-[#181818] sm:w-[200px] lg:order-none lg:w-[280px] xl:w-[350px]">
          <Image
            src="/images/hero-image.png"
            alt={content.imageAlt}
            className="portfolio-hero-enter h-full w-full rounded-full object-cover"
            width={350}
            height={350}
            sizes="(min-width: 1280px) 350px, (min-width: 1024px) 280px, (min-width: 640px) 200px, 160px"
            preload
            placeholder="blur"
            blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
          />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
