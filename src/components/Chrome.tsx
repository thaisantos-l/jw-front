"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useContent } from "./ContentProvider";
import { Container, Picture, SiteLink } from "./Primitives";
import { safeUrl, validLink } from "@/lib/content";
import styles from "./Site.module.scss";

export function Header() {
  const { site } = useContent();
  const [open, setOpen] = useState(false);
  const [fixed, setFixed] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = site.headerMenu.filter(validLink);
  useEffect(function trackHeader() {
    const element = header.current;
    if (!element) return;
    const root = document.documentElement;
    const previousHeight = root.style.getPropertyValue("--jw-header-height");
    let previousFixed = false;
    function measure() {
      root.style.setProperty(
        "--jw-header-height",
        `${element!.offsetHeight}px`,
      );
    }
    function updatePosition() {
      const next = window.scrollY > 30;
      if (next !== previousFixed) {
        previousFixed = next;
        setFixed(next);
      }
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("pageshow", updatePosition);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("pageshow", updatePosition);
      if (previousHeight)
        root.style.setProperty("--jw-header-height", previousHeight);
      else root.style.removeProperty("--jw-header-height");
    };
  }, []);
  useEffect(
    function closeOnEscape() {
      const desktop = window.matchMedia("(min-width: 1024px)");
      function closeOnBreakpoint() {
        setOpen(false);
      }
      function escape(event: KeyboardEvent) {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }
      document.addEventListener("keydown", escape);
      desktop.addEventListener("change", closeOnBreakpoint);
      return () => {
        document.removeEventListener("keydown", escape);
        desktop.removeEventListener("change", closeOnBreakpoint);
      };
    },
    [open],
  );
  return (
    <div className={styles.headerSpace}>
      <header
        ref={header}
        className={`${styles.header} ${fixed ? styles.headerFixed : ""}`}
      >
        <Container className={styles.headerInner}>
          <Link
            href="/"
            className={styles.brand}
            aria-label={site.identity.name || undefined}
          >
            <Picture image={site.identity.logo} eager />
          </Link>
          {menu.length > 0 && (
            <>
              <button
                ref={toggle}
                type="button"
                className={styles.menuToggle}
                aria-expanded={open}
                aria-controls="jw-menu"
                aria-label={open ? "Fechar menu" : "Abrir menu"}
                onClick={() => setOpen(!open)}
              >
                <span />
                <span />
                <span />
              </button>
              <nav
                id="jw-menu"
                aria-label="Navegação principal"
                className={`${styles.nav} ${open ? styles.navOpen : ""}`}
              >
                <ul>
                  {menu.map((link, i) => (
                    <li key={`${link.url}-${i}`}>
                      <SiteLink link={link} onClick={() => setOpen(false)} />
                    </li>
                  ))}
                </ul>
              </nav>
            </>
          )}
        </Container>
      </header>
    </div>
  );
}

export function Footer() {
  const { site } = useContent();
  const { identity, footer } = site;
  const instagramUrl = safeUrl(site.contacts.instagramUrl);
  const menu = site.footerMenu.filter(validLink);
  const legal = [site.privacy, site.terms].filter((v) => v !== null);
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link
              href="/"
              aria-label={identity.name || undefined}
              className={styles.footerLogo}
            >
              <Picture image={identity.footerMark} decorative />
              <Picture image={identity.footerWordmark} />
            </Link>
            {footer.description && <p>{footer.description}</p>}
          </div>
          {menu.length > 0 && (
            <nav aria-label="Navegação do rodapé">
              {footer.navigationTitle && <h2>{footer.navigationTitle}</h2>}
              <ul>
                {menu.map((link, i) => (
                  <li key={`${link.url}-${i}`}>
                    <SiteLink link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {(validLink(footer.contactLink) ||
            instagramUrl ||
            legal.length > 0) && (
            <nav aria-label="Contato e informações legais">
              {footer.contactTitle && <h2>{footer.contactTitle}</h2>}
              <ul>
                {validLink(footer.contactLink) && (
                  <li>
                    <SiteLink link={footer.contactLink} />
                  </li>
                )}
                {instagramUrl && (
                  <li>
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Instagram {site.contacts.instagramHandle || "da JW"}
                    </a>
                  </li>
                )}
                {legal.map((page) => (
                  <li key={page.slug}>
                    <a href={`/${page.slug}/`}>{page.title}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        {footer.copyright && (
          <p className={styles.copyright}>{footer.copyright}</p>
        )}
      </Container>
    </footer>
  );
}
