"use client";

import { useState } from "react";
import Link from "next/link";
import TabButton from "./TabButton";

function AboutTabContent({ tab }) {
  if (tab.type === "skills") {
    return (
      <ul className="space-y-2 ps-2">
        {tab.groups.map((group, index) => (
          <li
            key={group.label}
            className="portfolio-scroll-reveal text-[#ADB7BE]"
            style={{ "--reveal-order": index }}
          >
            <strong className="me-1 font-semibold text-primary-400">{group.label}:</strong> {group.value}
          </li>
        ))}
      </ul>
    );
  }

  if (tab.type === "certificates") {
    return (
      <div className="space-y-4">
        {tab.groups.map((group, index) => (
          <div key={group.provider} className="portfolio-tab-enter" data-reveal="control" style={{ "--reveal-order": index }}>
            <h3 className="text-pink-500">{group.provider}</h3>
            <ul className="list-disc space-y-1 ps-5 text-[#ADB7BE]">
              {group.certificates.map((certificate) => (
                <li key={certificate.href}>
                  <Link
                    href={certificate.href}
                    className="underline underline-offset-4 hover:text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {certificate.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <ul className="list-disc space-y-2 ps-5 text-[#ADB7BE]">
      {tab.items.map((item, index) => (
        <li key={item} className="portfolio-tab-enter" style={{ "--reveal-order": index }}>{item}</li>
      ))}
    </ul>
  );
}

export default function AboutTabs({ tabs, label, direction }) {
  const [tab, setTab] = useState("skills");
  const selectedTab = tabs.find((item) => item.id === tab) ?? tabs[0];

  const handleTabKeyDown = (event, index) => {
    const isForward = event.key === (direction === "rtl" ? "ArrowLeft" : "ArrowRight");
    const isBackward = event.key === (direction === "rtl" ? "ArrowRight" : "ArrowLeft");
    let nextIndex;

    if (isForward || event.key === "ArrowDown") {
      nextIndex = (index + 1) % tabs.length;
    } else if (isBackward || event.key === "ArrowUp") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    setTab(nextTab.id);
    document.getElementById(`${nextTab.id}-tab`)?.focus();
  };

  return (
    <>
      <div className="portfolio-scroll-reveal mt-8 flex justify-start" data-reveal="control" role="tablist" aria-label={label}>
        {tabs.map((item, index) => (
          <TabButton
            key={item.id}
            id={`${item.id}-tab`}
            controls={`${item.id}-panel`}
            selectTab={() => setTab(item.id)}
            active={tab === item.id}
            tabIndex={tab === item.id ? 0 : -1}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
          >
            {item.title}
          </TabButton>
        ))}
      </div>
      <div
        key={selectedTab.id}
        id={`${selectedTab.id}-panel`}
        className="mt-8"
        role="tabpanel"
        aria-labelledby={`${selectedTab.id}-tab`}
      >
        <AboutTabContent tab={selectedTab} />
      </div>
    </>
  );
}
