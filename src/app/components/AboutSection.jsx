"use client";
import React, { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import TabButton from "./TabButton";

const AboutTabContent = ({ tab }) => {
  if (tab.type === "skills") {
    return (
      <ul className="space-y-2 ps-2">
        {tab.groups.map((group) => (
          <li key={group.label} className="text-[#ADB7BE]">
            <strong className="text-primary-400 font-semibold me-1">{group.label}:</strong> {group.value}
          </li>
        ))}
      </ul>
    );
  }

  if (tab.type === "certificates") {
    return (
      <div className="space-y-4">
        {tab.groups.map((group) => (
          <div key={group.provider}>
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
      {tab.items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
};

const AboutSection = ({ content, direction }) => {
  const [tab, setTab] = useState("skills");
  const [, startTransition] = useTransition();
  const selectedTab =
    content.tabs.find((item) => item.id === tab) ?? content.tabs[0];
  const textAlignClass = direction === "rtl" ? "text-right" : "text-left";

  const handleTabChange = (id) => {
    startTransition(() => {
      setTab(id);
    });
  };

  const handleTabKeyDown = (event, index) => {
    const isForward = direction === "rtl"
      ? event.key === "ArrowLeft"
      : event.key === "ArrowRight";
    const isBackward = direction === "rtl"
      ? event.key === "ArrowRight"
      : event.key === "ArrowLeft";
    let nextIndex = null;

    if (isForward || event.key === "ArrowDown") {
      nextIndex = (index + 1) % content.tabs.length;
    } else if (isBackward || event.key === "ArrowUp") {
      nextIndex = (index - 1 + content.tabs.length) % content.tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = content.tabs.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = content.tabs[nextIndex];
    handleTabChange(nextTab.id);
    requestAnimationFrame(() => {
      document.getElementById(`${nextTab.id}-tab`)?.focus();
    });
  };

  return (
    <section className="text-white" id="about" aria-labelledby="about-heading">
      <div className="md:grid md:grid-cols-2 gap-8 items-center py-8 px-4 xl:gap-16 sm:py-16 xl:px-16">
        <Image
          src="/images/about-workspace.png"
          width={600}
          height={600}
          sizes="(min-width: 768px) 50vw, 100vw"
          alt={content.imageAlt}
          className="portfolio-scroll-reveal rounded-lg"
          loading="lazy"
        />
        <div className={`mt-4 md:mt-0 ${textAlignClass} flex flex-col h-full`}>
          <h2 id="about-heading" className="text-4xl font-bold text-white mb-4">
            {content.heading}
          </h2>
          <p className="text-base lg:text-lg mb-6 text-[#ADB7BE]">
            {content.paragraphs.map((paragraph) => (
              <React.Fragment key={paragraph}>
                {paragraph}
                <br />
                <br />
              </React.Fragment>
            ))}
          </p>
          <div
            className="flex flex-row justify-start mt-8"
            role="tablist"
            aria-label={content.detailsLabel}
          >
            {content.tabs.map((item, index) => (
              <TabButton
                key={item.id}
                id={`${item.id}-tab`}
                controls={`${item.id}-panel`}
                selectTab={() => handleTabChange(item.id)}
                active={tab === item.id}
                tabIndex={tab === item.id ? 0 : -1}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {item.title}
              </TabButton>
            ))}
          </div>
          <div
            id={`${selectedTab.id}-panel`}
            className="mt-8"
            role="tabpanel"
            aria-labelledby={`${selectedTab.id}-tab`}
          >
            <AboutTabContent tab={selectedTab} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
