import React, { useEffect, useRef, useState } from "react";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import {
  faArrowRight,
  faArrowUpRightFromSquare,
  faChevronLeft,
  faChevronRight,
  faPause,
  faPlay,
} from "@fortawesome/free-solid-svg-icons";
import styles from "./HeroCarousel.module.css";

const SLIDE_MS = 4000;

// Keep the homepage buildable when the manifest or the entire yearbook is removed.
const manifests = require.context("../../static", true, /^\.\/2026\/banner\.json$/);
const [manifest] = manifests.keys();
const banners = manifest ? manifests(manifest) : null;

const isText = (value) => typeof value === "string" && value.trim().length > 0;
const isSitePath = (value) => typeof value === "string" && /^\/(?!\/)[^\s\\]+$/.test(value);
const isBannerHref = (value) =>
  isSitePath(value) ||
  (typeof value === "string" && /^https:\/\/yearbook\.project-hami\.io\/[^\s\\]*$/.test(value));

function isValidBanner(banner) {
  const { href, image, title, name, eyebrow, cta, description, wrapped } = banner ?? {};
  return (
    [title, name, eyebrow, cta, description, wrapped].every(isText) &&
    isBannerHref(href) &&
    isSitePath(image)
  );
}

export default function HeroCarousel({ className, children }) {
  const { i18n } = useDocusaurusContext();
  const banner = banners?.[i18n.currentLocale];
  if (!isValidBanner(banner)) return <section className={className}>{children}</section>;
  return (
    <RotatingHero
      key={banner.href}
      className={className}
      banner={banner}
      zh={i18n.currentLocale === "zh"}
    >
      {children}
    </RotatingHero>
  );
}

function RotatingHero({ className, banner, zh, children }) {
  const art = useRef(null);
  const touch = useRef(null);
  const [failed, setFailed] = useState(false);
  const [yearbook, setYearbook] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const flip = () => setYearbook((current) => !current);

  useEffect(() => {
    // An image can finish loading (or fail) before hydration.
    if (art.current.complete && !art.current.naturalWidth) setFailed(true);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (failed || paused || hovered || focused) return;
    const timer = window.setTimeout(flip, SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [failed, paused, hovered, focused, yearbook]);

  if (failed) return <section className={className}>{children}</section>;

  function onTouchEnd(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = Math.abs(end.clientX - start.clientX);
    const dy = Math.abs(end.clientY - start.clientY);
    if (dx > 42 && dx > dy * 1.35) flip();
  }

  const pauseLabel = zh ? "暂停播放" : "Pause";
  const playLabel = zh ? "播放" : "Play";

  return (
    <section
      className={styles.carousel}
      aria-label="HAMi"
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      onTouchStart={(event) => {
        touch.current = event.touches.length === 1 ? event.touches[0] : null;
      }}
      onTouchEnd={onTouchEnd}
    >
      <div className={styles.banner} inert={!yearbook}>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <div className={styles.eyebrow}>{banner.eyebrow}</div>
            <h2>
              <span>{banner.title}</span> {banner.name}
            </h2>
            <p>{banner.description}</p>
            <div className={styles.links}>
              <a href={banner.href}>
                {banner.cta} <FontAwesomeIcon icon={faArrowRight} />
              </a>
              <a href={banner.href + "#wrapped"}>
                <FontAwesomeIcon icon={faGithub} />
                {banner.wrapped} <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </a>
            </div>
          </div>
          <img
            ref={art}
            className={styles.art}
            src={banner.image}
            alt=""
            width="1302"
            height="1300"
            onError={() => setFailed(true)}
          />
        </div>
      </div>
      <div className={className + " " + styles.product} inert={yearbook}>
        {children}
      </div>
      <div
        className={styles.controls}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            flip();
          }
        }}
      >
        <button type="button" aria-label={zh ? "上一页" : "Previous page"} onClick={flip}>
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        {[banner.name, "HAMi"].map((label, index) => (
          <button
            key={index}
            type="button"
            className={styles.indicator}
            aria-label={label}
            aria-current={yearbook === (index === 0)}
            onClick={() => setYearbook(index === 0)}
          />
        ))}
        <button
          type="button"
          aria-label={paused ? playLabel : pauseLabel}
          onClick={() => setPaused(!paused)}
        >
          <FontAwesomeIcon icon={paused ? faPlay : faPause} />
        </button>
        <button type="button" aria-label={zh ? "下一页" : "Next page"} onClick={flip}>
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
      </div>
    </section>
  );
}
