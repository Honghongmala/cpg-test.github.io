// @ts-check
import { t, pickLocalized } from "../i18n.js";
import { el, createAuthorLinks, createEmptyBox } from "../components.js";

const LOADING_DELAY_MS = 200;
const REVEAL_TIMEOUT_MS = 1500;

/**
 * 허용된 URL 확인 (상대 경로 또는 http/https; javascript:, data:, // 차단)
 * @param {unknown} url
 * @returns {boolean}
 */
function isSafeUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("//")) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return false;
  return true;
}

/**
 * 놀이터 카드 1개 DOM 생성
 * @param {any} appItem
 * @param {"ko" | "en"} lang
 * @param {Map<string, any>} memberMap
 */
function buildPlaygroundCard(appItem, lang, memberMap) {
  const href = `#/playground/${encodeURIComponent(String(appItem.slug ?? ""))}`;
  const safeUrl = isSafeUrl(appItem.url) ? appItem.url.trim() : "";
  const isExternal = appItem.external === true;
  const swatches = Array.isArray(appItem.swatches) ? appItem.swatches : [];

  const metaChildren = [];
  if (appItem.date) metaChildren.push(`${appItem.date} · `);
  metaChildren.push(createAuthorLinks(appItem.authorIds, memberMap, lang));

  const titleLink = isExternal && safeUrl
    ? el("a", {
        href: safeUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        text: pickLocalized(appItem, "title", lang),
      })
    : el("a", { href, text: pickLocalized(appItem, "title", lang) });

  const primaryAction = isExternal
    ? safeUrl
      ? el("a", {
          className: "primary-pill-btn",
          href: safeUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          text: lang === "ko" ? "외부 도구 열기 ↗" : "Open External Tool ↗",
        })
      : null
    : el("a", { className: "primary-pill-btn", href, text: t(lang, "playground.launch") });

  const secondaryAction = isExternal
    ? el("a", {
        className: "tool-btn",
        href,
        text: lang === "ko" ? "상세 안내" : "Details",
      })
    : safeUrl
      ? el("a", {
          className: "tool-btn",
          href: safeUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          text: t(lang, "playground.newTab"),
        })
      : null;

  return el("article", { className: "playground-card" }, [
    swatches.length > 0
      ? el(
          "div",
          { className: "playground-swatch-bar", "aria-hidden": "true" },
          swatches.map((/** @type {any} */ sw) => {
            const span = el("span", { text: sw.label || "" });
            if (typeof sw.hex === "string") span.style.backgroundColor = sw.hex;
            return span;
          })
        )
      : null,
    el("div", { className: "playground-card-body" }, [
      el("div", {}, [
        el("div", { className: "tag", text: appItem.category || "Interactive Tool" }),
        el("h2", {}, [titleLink]),
        el("div", { className: "meta", style: "margin-bottom: 12px;" }, metaChildren),
        el("p", { text: pickLocalized(appItem, "summary", lang) }),
      ]),
      el("div", { className: "playground-actions" }, [primaryAction, secondaryAction]),
    ]),
  ]);
}

/**
 * 놀이터 허브 (#/playground)
 * @param {any} ctx
 */
export function renderPlaygroundHubView({ lang, playgroundApps, memberMap }) {
  const frag = document.createDocumentFragment();
  const list = Array.isArray(playgroundApps) ? playgroundApps : [];

  /** @type {string[]} */
  const categories = [];
  list.forEach((item) => {
    const cat = String(item?.category || "").trim();
    if (cat && !categories.includes(cat)) categories.push(cat);
  });

  const gridEl = el("div", { className: "playground-grid", id: "playgroundGrid" });

  let activeCategory = "all";
  /** @type {HTMLElement[]} */
  const filterBtns = [];

  const updateGrid = () => {
    const filtered =
      activeCategory === "all"
        ? list
        : list.filter((item) => String(item?.category || "").trim() === activeCategory);

    if (filtered.length === 0) {
      gridEl.replaceChildren(
        createEmptyBox(
          lang === "ko"
            ? "해당 분류에 등록된 놀이터 도구가 없습니다."
            : "No playground apps in this category."
        )
      );
      return;
    }

    gridEl.replaceChildren(
      ...filtered.map((appItem) => buildPlaygroundCard(appItem, lang, memberMap))
    );
  };

  /** @type {HTMLElement | null} */
  let filterBar = null;
  if (categories.length > 1) {
    const options = [
      { id: "all", label: lang === "ko" ? "전체" : "All" },
      ...categories.map((c) => ({ id: c, label: c })),
    ];

    filterBar = el(
      "div",
      {
        style: "display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:18px;",
      },
      options.map((opt) => {
        const isActive = opt.id === activeCategory;
        const btn = el("button", {
          className: isActive ? "primary-pill-btn" : "tool-btn",
          text: opt.label,
        });
        btn.setAttribute("type", "button");
        btn.setAttribute("aria-pressed", String(isActive));
        btn.dataset.cat = opt.id;
        btn.addEventListener("click", () => {
          activeCategory = opt.id;
          filterBtns.forEach((b) => {
            const selected = b.dataset.cat === activeCategory;
            b.className = selected ? "primary-pill-btn" : "tool-btn";
            b.setAttribute("aria-pressed", String(selected));
          });
          updateGrid();
        });
        filterBtns.push(btn);
        return btn;
      })
    );
    filterBar.setAttribute("role", "group");
    filterBar.setAttribute(
      "aria-label",
      lang === "ko" ? "도구 분류 필터" : "Filter tools by category"
    );
  }

  updateGrid();

  const countLabel =
    lang === "ko"
      ? ` · 총 ${list.length}개`
      : ` · ${list.length} ${list.length === 1 ? "tool" : "tools"}`;

  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "Playground · Interactive Tools & Web Experiments" }),
          el("h1", { className: "page-h1", text: t(lang, "playground.title") }),
        ]),
        el("span", { className: "section-note", text: `${t(lang, "playground.note")}${countLabel}` }),
      ]),
      filterBar,
      list.length > 0
        ? gridEl
        : createEmptyBox(
            lang === "ko"
              ? "아직 등록된 놀이터 도구가 없습니다."
              : "No playground apps registered."
          ),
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
  const list = Array.isArray(playgroundApps) ? playgroundApps : [];
  const appItem = list.find((/** @type {any} */ item) => item.slug === slug);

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

  const safeUrl = isSafeUrl(appItem.url) ? appItem.url.trim() : "";
  const isExternal = appItem.external === true;

  if (isExternal || !safeUrl) {
    const bodyText = !safeUrl
      ? lang === "ko"
        ? "도구 실행 경로가 유효하지 않습니다."
        : "The tool URL is missing or invalid."
      : lang === "ko"
        ? "외부 페이지의 보안 정책(임베드 차단)을 고려해 새 탭에서 열도록 연결했습니다."
        : "This tool opens in a new tab to avoid cross-origin embedding restrictions.";

    frag.appendChild(
      el("main", { className: "wrap" }, [
        el("a", { className: "back-btn", href: "#/playground", text: t(lang, "playground.backList") }),
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: appItem.category || "External Tool" }),
            el("h1", { className: "page-h1", text: pickLocalized(appItem, "title", lang) }),
          ]),
        ]),
        el("article", { className: "playground-card" }, [
          el("div", { className: "playground-card-body" }, [
            el("div", {}, [
              el("div", { className: "meta", style: "margin-bottom: 12px;" }, [
                createAuthorLinks(appItem.authorIds, memberMap, lang),
              ]),
              el("p", { text: pickLocalized(appItem, "summary", lang) }),
              el("p", { style: "margin-top: 8px;", text: bodyText }),
            ]),
            safeUrl
              ? el("div", { className: "playground-actions" }, [
                  el("a", {
                    className: "primary-pill-btn",
                    href: safeUrl,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    text: lang === "ko" ? "새 탭에서 도구 열기 ↗" : "Launch Tool in New Tab ↗",
                  }),
                ])
              : null,
          ]),
        ]),
      ])
    );
    return frag;
  }

  const loadingText = lang === "ko" ? "불러오는 중…" : "Loading…";
  const enterFsText = lang === "ko" ? "전체화면" : "Fullscreen";
  const exitFsText = lang === "ko" ? "전체화면 종료" : "Exit Fullscreen";

  const statusSpan = el("span", {
    id: "playgroundStatus",
    text: "",
  });
  statusSpan.dataset.loadingText = loadingText;

  const reloadBtn = el("button", {
    className: "tool-btn",
    id: "playgroundReloadBtn",
    text: lang === "ko" ? "↻ 초기화" : "↻ Reload",
  });
  reloadBtn.setAttribute("type", "button");

  const fsBtn = el("button", {
    className: "tool-btn",
    id: "playgroundFullscreenBtn",
    text: enterFsText,
  });
  fsBtn.setAttribute("type", "button");
  fsBtn.dataset.enterText = enterFsText;
  fsBtn.dataset.exitText = exitFsText;

  const iframeEl = el("iframe", {
    id: "playgroundFrame",
    className: "playground-frame",
    src: safeUrl,
    title: pickLocalized(appItem, "title", lang),
  });
  if (typeof appItem.sandbox === "string" && appItem.sandbox.trim().length > 0) {
    iframeEl.setAttribute("sandbox", appItem.sandbox.trim());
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
            `${appItem.category || "Interactive Tool"} · `,
            createAuthorLinks(appItem.authorIds, memberMap, lang),
            statusSpan,
          ]),
        ]),
        el("div", { style: "display:flex; align-items:center; gap:8px; flex-wrap:wrap;" }, [
          reloadBtn,
          fsBtn,
          el("a", {
            className: "tool-btn",
            href: safeUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            text: t(lang, "playground.openFullscreen"),
          }),
        ]),
      ]),
      el("div", { className: "playground-frame-shell", id: "playgroundShell" }, [iframeEl]),
    ])
  );
  return frag;
}

/**
 * 동일 출처 iframe 실제 콘텐츠 높이 측정 (축소·확장 모두 반영)
 * @param {Document} doc
 * @returns {number}
 */
function measureContentHeight(doc) {
  const body = doc.body;
  const win = doc.defaultView;
  const bodyStyle = win?.getComputedStyle(body);
  const padBottom = parseFloat(bodyStyle?.paddingBottom || "0") || 0;
  const bodyTop = body.getBoundingClientRect().top;

  let maxBottom = 0;
  for (const child of Array.from(body.children)) {
    const tag = child.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEMPLATE") continue;
    const style = win?.getComputedStyle(child);
    if (style?.position === "fixed" || style?.display === "none") continue;
    const rect = child.getBoundingClientRect();
    if (rect.height === 0 && rect.width === 0) continue;
    const marginBottom = parseFloat(style?.marginBottom || "0") || 0;
    const bottom = rect.bottom - bodyTop + marginBottom;
    if (bottom > maxBottom) maxBottom = bottom;
  }

  return maxBottom > 0 ? Math.ceil(maxBottom + padBottom + 2) : body.scrollHeight;
}

/**
 * 동일 출처 iframe 높이·테마 자동 동기화, 깜빡임 없는 페이드인, 초기화·전체화면 제어 및 해제 클로저 반환
 * @returns {() => void}
 */
export function mountPlaygroundIframe() {
  const iframe = /** @type {HTMLIFrameElement | null} */ (
    document.getElementById("playgroundFrame")
  );
  if (!iframe) return () => {};

  const shell = document.getElementById("playgroundShell");
  const reloadBtn = document.getElementById("playgroundReloadBtn");
  const fsBtn = document.getElementById("playgroundFullscreenBtn");
  const statusEl = document.getElementById("playgroundStatus");

  /** @type {ResizeObserver | null} */
  let resizeObserver = null;
  /** @type {MutationObserver | null} */
  let themeObserver = null;
  /** @type {number | null} */
  let loadingTimer = null;
  /** @type {number | null} */
  let revealTimer = null;
  /** @type {number | null} */
  let raf1 = null;
  /** @type {number | null} */
  let raf2 = null;
  let lastHeight = 0;
  let isLoaded = false;

  const clearTimers = () => {
    if (loadingTimer !== null) {
      window.clearTimeout(loadingTimer);
      loadingTimer = null;
    }
    if (revealTimer !== null) {
      window.clearTimeout(revealTimer);
      revealTimer = null;
    }
    if (raf1 !== null) {
      window.cancelAnimationFrame(raf1);
      raf1 = null;
    }
    if (raf2 !== null) {
      window.cancelAnimationFrame(raf2);
      raf2 = null;
    }
  };

  const markReady = () => {
    if (revealTimer !== null) {
      window.clearTimeout(revealTimer);
      revealTimer = null;
    }
    iframe.dataset.ready = "1";
  };

  const clearStatus = () => {
    if (loadingTimer !== null) {
      window.clearTimeout(loadingTimer);
      loadingTimer = null;
    }
    if (statusEl) statusEl.textContent = "";
  };

  const startPendingTimers = () => {
    clearTimers();
    loadingTimer = window.setTimeout(() => {
      if (!isLoaded && statusEl?.dataset.loadingText) {
        statusEl.textContent = ` · ${statusEl.dataset.loadingText}`;
      }
    }, LOADING_DELAY_MS);
    revealTimer = window.setTimeout(markReady, REVEAL_TIMEOUT_MS);
  };

  /** @param {number} raw */
  const applyHeight = (raw) => {
    if (!Number.isFinite(raw)) return;
    const next = Math.min(Math.max(Math.ceil(raw), 480), 8000);
    if (next === lastHeight) return;
    lastHeight = next;
    iframe.style.height = `${next}px`;
  };

  const syncHeight = () => {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc || !doc.body) return;
      applyHeight(measureContentHeight(doc));
    } catch {
      // file:// 또는 교차 출처 환경 제한 무시
    }
  };

  const sendTheme = () => {
    try {
      const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      const targetOrigin =
        window.location.protocol === "file:" ? "*" : window.location.origin;
      iframe.contentWindow?.postMessage({ type: "cpg:theme", theme }, targetOrigin);
    } catch {
      // ignore
    }
  };

  const handleLoad = () => {
    isLoaded = true;
    clearStatus();
    sendTheme();
    syncHeight();
    try {
      const doc = iframe.contentDocument;
      if (doc?.body && typeof ResizeObserver !== "undefined") {
        resizeObserver?.disconnect();
        resizeObserver = new ResizeObserver(syncHeight);
        resizeObserver.observe(doc.body);
      }
    } catch {
      // ignore
    }
    // cpg:theme·높이 조정이 1프레임 이상 반영된 뒤 페이드인
    if (raf1 !== null) window.cancelAnimationFrame(raf1);
    if (raf2 !== null) window.cancelAnimationFrame(raf2);
    raf1 = window.requestAnimationFrame(() => {
      raf1 = null;
      raf2 = window.requestAnimationFrame(() => {
        raf2 = null;
        markReady();
      });
    });
  };

  /** @param {MessageEvent} e */
  const handleMessage = (e) => {
    if (e.source !== iframe.contentWindow) return;
    if (
      e.origin !== window.location.origin &&
      !(window.location.protocol === "file:" && e.origin === "null")
    ) {
      return;
    }
    if (
      e.data &&
      e.data.type === "cpg:resize" &&
      typeof e.data.height === "number" &&
      Number.isFinite(e.data.height)
    ) {
      applyHeight(e.data.height);
    }
  };

  const handleReload = () => {
    isLoaded = false;
    lastHeight = 0;
    delete iframe.dataset.ready;
    if (statusEl) statusEl.textContent = "";
    startPendingTimers();
    try {
      if (iframe.contentWindow && iframe.contentWindow.location.href !== "about:blank") {
        iframe.contentWindow.location.reload();
        return;
      }
    } catch {
      // cross-origin fallback
    }
    const src = iframe.getAttribute("src");
    if (src) iframe.setAttribute("src", src);
  };

  const canFullscreen = Boolean(
    shell && document.fullscreenEnabled && typeof shell.requestFullscreen === "function"
  );

  const syncFullscreenLabel = () => {
    if (!fsBtn) return;
    const isFs = document.fullscreenElement === shell;
    fsBtn.textContent = isFs
      ? fsBtn.dataset.exitText || "Exit Fullscreen"
      : fsBtn.dataset.enterText || "Fullscreen";
  };

  const handleFullscreen = async () => {
    if (!shell || !canFullscreen) return;
    try {
      if (document.fullscreenElement === shell) {
        await document.exitFullscreen();
      } else {
        await shell.requestFullscreen();
      }
    } catch {
      // ignore browser rejection
    }
  };

  if (fsBtn && !canFullscreen) {
    fsBtn.style.display = "none";
  } else {
    fsBtn?.addEventListener("click", handleFullscreen);
    document.addEventListener("fullscreenchange", syncFullscreenLabel);
  }

  reloadBtn?.addEventListener("click", handleReload);
  iframe.addEventListener("load", handleLoad);
  window.addEventListener("message", handleMessage);

  if (typeof MutationObserver !== "undefined") {
    themeObserver = new MutationObserver(sendTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  }

  startPendingTimers();

  // 캐시로 인해 load 이벤트가 이미 끝난 경우 즉시 동기화
  try {
    const doc = iframe.contentDocument;
    if (
      doc &&
      doc.readyState === "complete" &&
      doc.location &&
      doc.location.href !== "about:blank"
    ) {
      handleLoad();
    }
  } catch {
    // ignore
  }

  return () => {
    clearTimers();
    resizeObserver?.disconnect();
    themeObserver?.disconnect();
    resizeObserver = null;
    themeObserver = null;
    iframe.removeEventListener("load", handleLoad);
    reloadBtn?.removeEventListener("click", handleReload);
    fsBtn?.removeEventListener("click", handleFullscreen);
    document.removeEventListener("fullscreenchange", syncFullscreenLabel);
    window.removeEventListener("message", handleMessage);
  };
}
