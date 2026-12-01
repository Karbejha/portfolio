const TabButton = ({
  active,
  selectTab,
  children,
  controls,
  id,
  onKeyDown,
  tabIndex,
}) => {
  const buttonClasses = active ? "text-white" : "text-[#ADB7BE]";

  return (
    <button
      id={id}
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={controls}
      tabIndex={tabIndex}
      onClick={selectTab}
      onKeyDown={onKeyDown}
    >
      <span className={`me-3 font-semibold hover:text-white ${buttonClasses}`}>
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`portfolio-tab-indicator me-3 mt-2 block h-1 bg-primary-500 motion-safe:transition-transform motion-safe:duration-300 ${active ? "scale-x-100" : "scale-x-0"}`}
      />
    </button>
  );
};

export default TabButton;
