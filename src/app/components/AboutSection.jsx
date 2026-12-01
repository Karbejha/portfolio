import Image from "next/image";
import AboutTabs from "./AboutTabs";

const AboutSection = ({ content, direction }) => {
  const textAlignClass = direction === "rtl" ? "text-right" : "text-left";

  return (
    <section className="portfolio-about scroll-mt-24 text-white" id="about" aria-labelledby="about-heading">
      <div className="items-center gap-8 px-4 py-8 sm:py-16 md:grid md:grid-cols-2 xl:gap-16 xl:px-16">
        <div className="portfolio-about-media overflow-clip rounded-lg">
          <Image
            src="/images/about-workspace.png"
            width={600}
            height={600}
            sizes="(min-width: 768px) 50vw, 100vw"
            alt={content.imageAlt}
            className="portfolio-scroll-reveal rounded-lg"
            data-reveal="media"
            loading="lazy"
          />
        </div>
        <div className={`mt-4 flex h-full flex-col md:mt-0 ${textAlignClass}`}>
          <h2 id="about-heading" data-reveal="text" className="portfolio-scroll-reveal mb-4 text-4xl font-bold text-white">
            {content.heading}
          </h2>
          <div className="mb-6 space-y-5 text-base text-[#ADB7BE] lg:text-lg">
            {content.paragraphs.map((paragraph, index) => (
              <p
                key={paragraph}
                className="portfolio-scroll-reveal"
                data-reveal="end"
                style={{ "--reveal-order": index + 1 }}
              >
                {paragraph}
              </p>
            ))}
          </div>
          <AboutTabs tabs={content.tabs} label={content.detailsLabel} direction={direction} />
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
