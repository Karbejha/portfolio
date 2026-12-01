import "./portfolio-motion.css";
import HeroSection from "./HeroSection";
import Navbar from "./Navbar";
import AboutSection from "./AboutSection";
import ProjectsSection from "./ProjectsSection";
import FeaturedProjects from "./FeaturedProjects";
import EmailSection from "./EmailSection";
import Footer from "./Footer";
import AchievementsSection from "./AchievementsSection";
import ExperienceSection from "./ExperienceSection";
import ReloadScrollPosition from "./ReloadScrollPosition";
import ScrollRevealFallback from "./ScrollRevealFallback";
import { getDictionary, getFeaturedProjects, getLocaleSettings } from "../../lib/i18n";

export default function PortfolioPage({ locale }) {
  const dictionary = getDictionary(locale);
  const settings = getLocaleSettings(locale);

  return (
    <>
      <ReloadScrollPosition />
      <ScrollRevealFallback />
      <a
        href="#main-content"
        className="absolute left-4 top-4 z-[100] -translate-y-20 rounded-md bg-white px-4 py-2 text-sm font-semibold text-black transition-transform focus-visible:translate-y-0"
      >
        {dictionary.nav.skipToContent}
      </a>
      <div
        aria-hidden="true"
        className="portfolio-scroll-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 bg-gradient-to-r from-primary-400 to-secondary-500"
      />
      <main
        id="main-content"
        className="portfolio flex min-h-screen flex-col overflow-x-clip bg-[#121212]"
      >
        <Navbar
          locale={locale}
          nav={dictionary.nav}
          direction={settings.direction}
        />
        <div className="container mt-24 mx-auto px-6 py-4 sm:px-12">
          <HeroSection
            locale={locale}
            content={dictionary.hero}
            direction={settings.direction}
          />
          <AchievementsSection content={dictionary.achievements} />
          <ExperienceSection
            content={dictionary.experience}
            direction={settings.direction}
          />
          <AboutSection content={dictionary.about} direction={settings.direction} />
          <ProjectsSection content={dictionary.projects}>
            <FeaturedProjects
              content={dictionary.projects.featured}
              projects={getFeaturedProjects(locale)}
              locale={locale}
            />
          </ProjectsSection>
          <EmailSection content={dictionary.contact} />
        </div>
        <Footer locale={locale} content={dictionary.footer} />
      </main>
    </>
  );
}
