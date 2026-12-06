"use client";

import { ArrowDown, ArrowUp, ArrowUpRight, Pause, Play } from "lucide-react";
import { useState } from "react";
import styles from "./landing.module.css";
import { BrandIcon, Glint, MascotArt } from "./mascot-art";

const mascots = [
  { kind: "bulb", name: "Sparky", role: "The idea maker", color: "#ffe68d" },
  {
    kind: "rocket",
    name: "Zip",
    role: "The little explorer",
    color: "#f8cbbb",
  },
  { kind: "sprout", name: "Sprout", role: "The growing one", color: "#d8e8b7" },
  {
    kind: "screen",
    name: "Pixel",
    role: "The digital buddy",
    color: "#ded4f4",
  },
];

function Wordmark() {
  return (
    <a className={styles.wordmark} href="#top" aria-label="Mascot AI home">
      <BrandIcon />
      <span>
        mascot<span className={styles.wordmarkSuffix}>.ai</span>
      </span>
    </a>
  );
}

export function MascotLanding() {
  const [paused, setPaused] = useState(false);
  const [activeMascot, setActiveMascot] = useState(null);

  return (
    <div
      id="top"
      className={styles.page}
      data-motion={paused ? "paused" : "playing"}
    >
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Wordmark />
          <div className={styles.headerActions}>
            <a href="#mascots" className={styles.navLink}>
              The mascots
            </a>
            <button
              className={styles.motionButton}
              type="button"
              onClick={() => setPaused((current) => !current)}
            >
              {paused ? (
                <Play aria-hidden="true" />
              ) : (
                <Pause aria-hidden="true" />
              )}
              <span>{paused ? "Play motion" : "Pause motion"}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <h1 id="hero-title">
                Small mascots.
                <br />
                Big personality.
              </h1>
              <p>
                Hand-drawn characters that blink, bounce, and bring your brand
                to life.
              </p>
              <a className={styles.primaryButton} href="#mascots">
                Meet the mascots <ArrowDown aria-hidden="true" />
              </a>
            </div>

            <div className={styles.scene} aria-hidden="true">
              <svg
                aria-hidden="true"
                className={styles.trail}
                viewBox="0 0 590 430"
                fill="none"
              >
                <path d="M76 299c-41-35-30-88 24-122C160 139 281 137 366 90c39-22 70-30 101-19 45 16 49 51 15 85-27 27-13 55 14 76 37 28 40 76-4 101-22 12-44 15-60 16" />
              </svg>
              <div className={styles.heroCloud}>
                <MascotArt kind="cloud" />
              </div>
              <div className={styles.heroRocket}>
                <MascotArt kind="rocket" />
              </div>
              <div className={styles.heroSprout}>
                <MascotArt kind="sprout" />
              </div>
              <Glint className={styles.glintTop} />
              <Glint className={styles.glintBottom} />
              <span className={styles.sceneDot} />
            </div>
          </div>
        </section>

        <section
          className={styles.gallery}
          id="mascots"
          aria-labelledby="mascot-title"
        >
          <div className={styles.galleryIntro}>
            <h2 id="mascot-title">Meet the mascots.</h2>
            <p>Pick a character to see it react.</p>
          </div>

          <ul className={styles.cards}>
            {mascots.map(({ kind, name, role, color }) => {
              const isActive = activeMascot === kind;
              return (
                <li key={kind}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    className={styles.card}
                    onClick={() => setActiveMascot(isActive ? null : kind)}
                  >
                    <span
                      className={styles.cardArt}
                      style={{ backgroundColor: color }}
                    >
                      <MascotArt kind={kind} happy={isActive} />
                    </span>
                    <span className={styles.cardLabel}>
                      <span>
                        <strong>{name}</strong>
                        <small>{role}</small>
                      </span>
                      <span className={styles.cardAction}>
                        <ArrowUpRight aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Wordmark />
          <a href="#top" className={styles.backToTop}>
            Back to top <ArrowUp aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  );
}
