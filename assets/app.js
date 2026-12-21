// @ts-check
/**
 * 중부경(CPG) 공개 읽기 SPA 컨트롤러
 * - localStorage(cpg_lang, cpg_theme) 지속성 관리
 * - URL 쿼리 파라미터(?page=&category=&author=&post=&lang=&q=) 양방향 동기화
 */

import { t, pickLocalized } from "./i18n.js";
import { createEmptyBox, createErrorBox } from "./components.js";
import { renderHomeView } from "./views/home.js";
import { renderAboutView } from "./views/about.js";
import { renderMembersView } from "./views/members.js";
import { renderArchiveView } from "./views/archive.js";

const VALID_PAGES = new Set(["home", "about", "members", "archive"]);
const STORAGE_KEYS = Object.freeze({
  LANG: "cpg_lang",
  THEME: "cpg_theme",
});

/**
 * @typedef {Object} AppState
 * @property {"home" | "about" | "members" | "archive"} page
 * @property {string} category
 * @property {string} author
 * @property {string} post
 * @property {"ko" | "en"} lang
 * @property {"light" | "dark"} theme
 * @property {string} q
 */

const store = {
  loaded: false,
  /** @type {any[]} */
  posts: [],
  /** @type {any[]} */
  members: [],
  /** @type {any[]} */
  categories: [],
  /** @type {Map<string, any>} */
  memberMap: new Map(),
  /** @type {Map<string, any>} */
  categoryMap: new Map(),
};

/** @returns {"ko" | "en"} */
function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get("lang");
  if (urlLang === "ko" || urlLang === "en") return urlLang;
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    if (saved === "ko" || saved === "en") return saved;
  } catch {
    // ignore storage restriction
  }
  return "ko";
}

/** @returns {"light" | "dark"} */
function getInitialTheme() {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // ignore
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * 현재 URL 쿼리로부터 상태 파싱
 * @param {"ko" | "en"} fallbackLang
 * @param {"light" | "dark"} currentTheme
 * @returns {AppState}
 */
function parseStateFromUrl(fallbackLang, currentTheme) {
  const params = new URLSearchParams(window.location.search);
  const post = (params.get("post") || "").trim();
  const rawPage = (params.get("page") || "").trim();
  const page = post
    ? "archive"
    : VALID_PAGES.has(rawPage)
    ? /** @type {AppState["page"]} */ (rawPage)
    : "home";

  const urlLang = params.get("lang");
  const lang = urlLang === "ko" || urlLang === "en" ? urlLang : fallbackLang;

  return {
    page,
    category: (params.get("category") || "all").trim() || "all",
    author: (params.get("author") || "all").trim() || "all",
    post,
    lang,
    theme: currentTheme,
    q: params.get("q") || "",
  };
}

/** @type {AppState} */
let state = parseStateFromUrl(getInitialLang(), getInitialTheme());

/**
 * 상태를 URL 쿼리 문자열로 직렬화
 * @param {AppState} s
 * @returns {string}
 */
function buildUrlFromState(s) {
  const params = new URLSearchParams();
  params.set("page", s.page);
  if (s.page === "archive") {
    if (s.category && s.category !== "all") params.set("category", s.category);
    if (s.author && s.author !== "all") params.set("author", s.author);
    if (s.post) params.set("post", s.post);
    if (s.q && s.q.trim()) params.set("q", s.q);
  }
  if (s.lang === "en") {
    params.set("lang", "en");
  }
  const qs = params.toString();
  return qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
}

/**
 * 상단 헤더·푸터·문서 타이틀 및 테마/언어 속성 동기화
 */
function syncShellChrome() {
  const { lang, theme, page, post } = state;

  document.documentElement.setAttribute("lang", lang);
  document.documentElement.setAttribute("data-theme", theme);

  const brandLink = document.getElementById("brand-link");
  const brandTitle = document.getElementById("brand-title");
  if (brandLink) brandLink.setAttribute("aria-label", t(lang, "brand.aria"));
  if (brandTitle) brandTitle.textContent = t(lang, "brand.title");

  const navEl = document.querySelector(".global-nav");
  if (navEl) navEl.setAttribute("aria-label", t(lang, "nav.menuAria"));

  document.querySelectorAll(".nav-btn[data-nav]").forEach((btn) => {
    const target = /** @type {HTMLElement} */ (btn).dataset.nav;
    const isActive = target === page;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
    if (target) {
      btn.textContent = t(lang, /** @type {any} */ (`nav.${target}`));
    }
  });

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) {
    langBtn.textContent = t(lang, "ctrl.langBtn");
    langBtn.setAttribute("aria-label", t(lang, "ctrl.langAria"));
  }

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    const isDark = theme === "dark";
    themeBtn.textContent = isDark ? t(lang, "ctrl.themeLight") : t(lang, "ctrl.themeDark");
    themeBtn.setAttribute(
      "aria-label",
      isDark ? t(lang, "ctrl.themeToLightAria") : t(lang, "ctrl.themeToDarkAria")
    );
  }

  const footerTitle = document.getElementById("footer-title");
  const footerCopy = document.getElementById("footer-copy");
  if (footerTitle) footerTitle.textContent = t(lang, "footer.title");
  if (footerCopy) footerCopy.textContent = t(lang, "footer.copy");

  const baseTitle = "중부경 · ChungPuGyeong (CPG)";
  if (page === "archive" && post && store.loaded) {
    const found = store.posts.find((p) => p.id === post);
    document.title = found ? `${pickLocalized(found, "title", lang)} — ${baseTitle}` : baseTitle;
  } else {
    document.title = baseTitle;
  }
}

/**
 * 상태 패치 및 URL·화면 갱신
 * @param {Partial<AppState>} patch
 * @param {{ replace?: boolean, skipRender?: boolean, preserveScroll?: boolean }} [opts]
 */
function navigate(patch, opts = {}) {
  const prevPage = state.page;
  const prevPost = state.post;

  state = { ...state, ...patch };
  if (state.post) {
    state.page = "archive";
  }

  try {
    localStorage.setItem(STORAGE_KEYS.LANG, state.lang);
    localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
  } catch {
    // ignore storage errors
  }

  const nextUrl = buildUrlFromState(state);
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (nextUrl !== currentUrl) {
    if (opts.replace) {
      window.history.replaceState(null, "", nextUrl);
    } else {
      window.history.pushState(null, "", nextUrl);
    }
  }

  syncShellChrome();

  if (!opts.skipRender) {
    renderCurrentView();
    const viewChanged = prevPage !== state.page || prevPost !== state.post;
    if (viewChanged && !opts.preserveScroll) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
}

/**
 * 중앙 <main id="app"> 슬롯 렌더링
 */
function renderCurrentView() {
  const appEl = document.getElementById("app");
  if (!appEl) return;

  if (!store.loaded) {
    appEl.replaceChildren(createEmptyBox(t(state.lang, "app.loading")));
    return;
  }

  const viewCtx = {
    lang: state.lang,
    state,
    posts: store.posts,
    members: store.members,
    categories: store.categories,
    memberMap: store.memberMap,
    categoryMap: store.categoryMap,
    navigate,
  };

  let content;
  switch (state.page) {
    case "about":
      content = renderAboutView(viewCtx);
      break;
    case "members":
      content = renderMembersView(viewCtx);
      break;
    case "archive":
      content = renderArchiveView(viewCtx);
      break;
    case "home":
    default:
      content = renderHomeView(viewCtx);
      break;
  }

  appEl.replaceChildren(content);
}

/**
 * 정적 JSON 데이터 초기 로드 (방어적 published 필터링 및 최신순 정렬 보장)
 */
async function loadArchiveData() {
  const [membersRes, categoriesRes, postsRes] = await Promise.all([
    fetch("./data/members.json"),
    fetch("./data/categories.json"),
    fetch("./data/published-posts.json"),
  ]);

  if (!membersRes.ok || !categoriesRes.ok || !postsRes.ok) {
    throw new Error("Failed to fetch initial JSON datasets");
  }

  const [members, categories, rawPosts] = await Promise.all([
    membersRes.json(),
    categoriesRes.json(),
    postsRes.json(),
  ]);

  const publishedPosts = (Array.isArray(rawPosts) ? rawPosts : [])
    .filter((p) => p && p.status === "published")
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return String(b.id).localeCompare(String(a.id));
    });

  store.members = Array.isArray(members) ? members : [];
  store.categories = Array.isArray(categories) ? categories : [];
  store.posts = publishedPosts;
  store.memberMap = new Map(store.members.map((m) => [m.id, m]));
  store.categoryMap = new Map(store.categories.map((c) => [c.id, c]));
  store.loaded = true;
}

/**
 * 이벤트 바인딩 및 앱 부트스트랩
 */
async function initApp() {
  syncShellChrome();
  renderCurrentView();

  document.getElementById("brand-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    navigate({ page: "home", post: "" });
  });

  document.querySelectorAll(".nav-btn[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetPage = /** @type {AppState["page"]} */ (
        /** @type {HTMLElement} */ (btn).dataset.nav
      );
      if (!targetPage) return;
      navigate({ page: targetPage, post: "" });
    });
  });

  document.getElementById("lang-toggle")?.addEventListener("click", () => {
    const nextLang = state.lang === "ko" ? "en" : "ko";
    navigate({ lang: nextLang }, { preserveScroll: true });
  });

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const nextTheme = state.theme === "light" ? "dark" : "light";
    navigate({ theme: nextTheme }, { skipRender: true, replace: true });
  });

  window.addEventListener("popstate", () => {
    state = parseStateFromUrl(state.lang, state.theme);
    syncShellChrome();
    renderCurrentView();
  });

  try {
    await loadArchiveData();
    syncShellChrome();
    renderCurrentView();
  } catch (err) {
    console.error("[CPG] Archive data load failed:", err);
    const appEl = document.getElementById("app");
    appEl?.replaceChildren(createErrorBox(t(state.lang, "app.loadError")));
  }
}

initApp();
