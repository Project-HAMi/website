import React, { useEffect, useRef, useState } from "react";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { prefersReducedMotion } from "@docusaurus/theme-common";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import styles from "./HeroCarousel.module.css";

// Keep the homepage buildable when the manifest or the entire yearbook is removed.
const manifests = require.context("../../static", true, /^\.\/2026\/banner\.json$/);
const [manifest] = manifests.keys();
const banners = manifest ? manifests(manifest) : null;

const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isSitePath = (value) => typeof value === "string" && /^\/(?!\/)[^\s\\]+$/.test(value);

function isValidBanner(banner) {
  const { href, image, photos = [], title, name, eyebrow, cta } = banner ?? {};
  return (
    [title, name, eyebrow, cta].every(isText) &&
    isSitePath(href) &&
    isSitePath(image) &&
    Array.isArray(photos) &&
    photos.length <= 2 &&
    photos.every(isSitePath)
  );
}

export default function HeroCarousel({ className, children }) {
  const { i18n } = useDocusaurusContext();
  const banner = banners?.[i18n.currentLocale];
  if (!isValidBanner(banner)) return <div className={className}>{children}</div>;
  return (
    <RotatingHero className={className} banner={banner}>
      {children}
    </RotatingHero>
  );
}

function RotatingHero({ className, banner, children }) {
  const art = useRef(null);
  const [ready, setReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    // decode() also handles images already loaded before hydration.
    const images = Array.from(art.current.querySelectorAll("img"));
    Promise.all(images.map((image) => image.decode()))
      .then(() => setReady(true))
      .catch(() => setReady(false));
  }, []);

  useEffect(() => {
    if (!ready || hovered || focused) return;
    // Give a manually selected slide a full interval before switching again.
    const timer = window.setInterval(() => {
      if (!prefersReducedMotion()) setActiveIndex(1 - activeIndex);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [ready, hovered, focused, activeIndex]);

  return (
    <div
      className={styles.carousel}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
    >
      <div className={`${className} ${styles.slide}`} inert={activeIndex !== 0}>
        {children}
      </div>
      {ready && (
        <div className={styles.controls}>
          {["HAMi", banner.name].map((label, index) => (
            <button
              key={index}
              type="button"
              aria-label={label}
              aria-current={index === activeIndex}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      )}
      <a
        className={styles.banner}
        href={banner.href}
        inert={activeIndex !== 1}
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
      >
        <div className={styles.copy}>
          <div className={styles.eyebrow}>{banner.eyebrow}</div>
          <h2>
            <span>{banner.title}</span> {banner.name}
          </h2>
          <span className="button button--primary">
            {banner.cta} <FontAwesomeIcon icon={faArrowRight} />
          </span>
        </div>
        <div className={styles.art} ref={art}>
          {banner.photos?.map((src, index) => (
            <img key={index} className={styles.photo} src={src} alt="" fetchPriority="low" />
          ))}
          <img className={styles.mascot} src={banner.image} alt="" fetchPriority="low" />
        </div>
      </a>
    </div>
  );
}
