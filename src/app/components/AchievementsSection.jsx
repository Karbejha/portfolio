const AchievementsSection = ({ content }) => {
  return (
    <section
      className="mt-6 flex justify-center sm:mt-8 sm:justify-start"
      aria-label={content.ariaLabel}
    >
      <ul role="list" className="grid max-w-full grid-cols-2 rounded-xl border border-white/10 bg-[#181818]/60">
        {content.items.map((achievement, index) => (
          <li
            key={achievement.metric}
            className="min-w-0 border-s border-white/10 px-3 py-2.5 text-center first:border-s-0 sm:px-6 sm:py-3"
          >
            <div className="portfolio-scroll-reveal" style={{ "--reveal-order": index }}>
              <p
                className="text-2xl font-semibold leading-none text-white sm:text-3xl"
                dir="ltr"
                data-metric-value={`${achievement.value}${achievement.postfix}`}
              >
                {achievement.value}
                {achievement.postfix}
              </p>
              <p className="mt-1 text-xs text-[#ADB7BE] sm:text-sm">{achievement.metric}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default AchievementsSection;
