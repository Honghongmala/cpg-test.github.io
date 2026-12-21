// @ts-check
import { t, pickLocalized } from "../i18n.js";
import { el, createAuthorLinks, createEmptyBox } from "../components.js";

/**
 * 놀이터 허브 (#/playground)
 * @param {any} ctx
 */
export function renderPlaygroundHubView({ lang, playgroundApps, memberMap }) {
  const frag = document.createDocumentFragment();

  const cards = playgroundApps.map((appItem) => {
    const href = `#/playground/${encodeURIComponent(appItem.slug)}`;
    const swatches = Array.isArray(appItem.swatches) ? appItem.swatches : [];

    return el("article", { className: "playground-card" }, [
      swatches.length > 0
        ? el(
            "div",
            { className: "playground-swatch-bar", "aria-hidden": "true" },
            swatches.map((/** @type {any} */ sw) => {
              const span = el("span", { text: sw.label });
              span.style.backgroundColor = sw.hex;
              return span;
            })
          )
        : null,
      el("div", { className: "playground-card-body" }, [
        el("div", {}, [
          el("div", { className: "tag", text: appItem.category }),
          el("h2", {}, [el("a", { href, text: pickLocalized(appItem, "title", lang) })]),
          el("div", { className: "meta", style: "margin-bottom: 12px;" }, [
            `${appItem.date} · `,
            createAuthorLinks(appItem.authorIds, memberMap, lang),
          ]),
          el("p", { text: pickLocalized(appItem, "summary", lang) }),
        ]),
        el("div", { className: "playground-actions" }, [
          el("a", { className: "primary-pill-btn", href, text: t(lang, "playground.launch") }),
          el("a", {
            className: "tool-btn",
            href: appItem.url,
            target: "_blank",
            rel: "noopener noreferrer",
            text: t(lang, "playground.newTab"),
          }),
        ]),
      ]),
    ]);
  });

  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "Playground · Interactive Tools & Web Experiments" }),
          el("h1", { className: "page-h1", text: t(lang, "playground.title") }),
        ]),
        el("span", { className: "section-note", text: t(lang, "playground.note") }),
      ]),
      cards.length > 0
        ? el("div", { className: "playground-grid" }, cards)
        : createEmptyBox("No playground apps registered."),
    ])
  );
  return frag;
}

/**
 * 놀이터 도구 실행 화면 (#/playground/:slug)
 * @param {any} ctx
 * @param {string} slug
 */
export function renderPlaygroundAppView({ lang, playgroundApps, memberMap }, slug) {
  const frag = document.createDocumentFragment();
  const appItem = playgroundApps.find((/** @type {any} */ item) => item.slug === slug);

  if (!appItem) {
    frag.appendChild(
      el("main", { className: "wrap" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "404 · Not Found" }),
            el("h1", { className: "page-h1", text: t(lang, "playground.notFound") }),
          ]),
        ]),
        el("a", { className: "text-link", href: "#/playground", text: t(lang, "playground.returnList") }),
      ])
    );
    return frag;
  }

  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "playground-toolbar" }, [
        el("div", {}, [
          el("a", {
            className: "back-btn",
            style: "margin-bottom: 6px;",
            href: "#/playground",
            text: t(lang, "playground.backList"),
          }),
          el("h1", {
            className: "page-h1",
            style: "font-size: clamp(22px, 3vw, 28px);",
            text: pickLocalized(appItem, "title", lang),
          }),
          el("div", { className: "meta" }, [
            `${appItem.category} · `,
            createAuthorLinks(appItem.authorIds, memberMap, lang),
          ]),
        ]),
        el("a", {
          className: "tool-btn",
          href: appItem.url,
          target: "_blank",
          rel: "noopener noreferrer",
          text: t(lang, "playground.openFullscreen"),
        }),
      ]),
      el("div", { className: "playground-frame-shell" }, [
        el("iframe", {
          id: "playgroundFrame",
          className: "playground-frame",
          src: appItem.url,
          title: pickLocalized(appItem, "title", lang),
        }),
      ]),
    ])
  );
  return frag;
}

/**
 * 동일 출처 iframe 높이 자동 동기화 및 해제 클로저 반환
 * @returns {() => void}
 */
export function mountPlaygroundIframe() {
  const iframe = /** @type {HTMLIFrameElement | null} */ (
    document.getElementById("playgroundFrame")
  );
  if (!iframe) return () => {};

  /** @type {ResizeObserver | null} */
  let observer = null;

  const syncHeight = () => {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc || !doc.body) return;
      const nextHeight = Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight, 760);
      iframe.style.height = `${nextHeight}px`;
    } catch {
      // ignore cross-origin restrictions on file:// preview
    }
  };

  iframe.addEventListener("load", () => {
    syncHeight();
    try {
      const doc = iframe.contentDocument;
      if (doc?.body && typeof ResizeObserver !== "undefined") {
        observer?.disconnect();
        observer = new ResizeObserver(syncHeight);
        observer.observe(doc.body);
      }
    } catch {
      // ignore
    }
  });

  return () => {
    observer?.disconnect();
    observer = null;
  };
}
