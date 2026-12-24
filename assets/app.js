// @ts-check
/**
- 중부경(CPG) 공개 사이트 SPA 컨트롤러
- - 기존 해시 라우팅(#/) 유지 + 초기 진입 시 ?page/?post/?category/?author/?lang 호환
- - 같은 탭 F5 시 직전 JSON 캐시(sessionStorage)로 즉시 렌더, 백그라운드 변경분만 재렌더
- - 캐시가 없는 첫 진입은 ./data/*.json 완료 후 #app 1회 렌더 (실패·2초 타임아웃 시 DEFAULT_* 폴백)
 */

import { t, pickLocalized } from "./i18n.js";
import { el, stripMarkdown, createEmptyBox } from "./components.js";
import {
  NAV_ITEMS,
  DEFAULT_CATEGORIES,
  DEFAULT_MEMBERS,
  PLAYGROUND_APPS,
  PROJECTS,
  DEFAULT_POSTS,
  normalizeCategory,
  normalizeMember,
  normalizePost,
} from "./data.js";
import { renderHomeView, mountHomeInteractions } from "./views/home.js";
import { renderAboutView } from "./views/about.js";
import { renderMembersView, renderMemberDetailView } from "./views/members.js";
import {
  renderFieldsView,
  renderJournalView,
  renderPublicationsView,
  renderBaseballView,
  renderArticleView,
} from "./views/archive.js";
import { renderProjectsView } from "./views/projects.js";
import {
  renderPlaygroundHubView,
  renderPlaygroundAppView,
  mountPlaygroundIframe,
} from "./views/playground.js";

const STORAGE_KEYS = Object.freeze({
  LANG: "cpg_lang",
  THEME: "cpg_theme",
  THEME_OS: "cpg_theme_os",
  LEGACY_LANG: "cpg-lang",
  LEGACY_THEME: "cpg-theme",
  ARCHIVE_CACHE: "cpg_archive_cache_v2",
});

const DATA_FETCH_TIMEOUT_MS = 2000;

const root = document.documentElement;

let uiReadyScheduled = false;
function scheduleUiReady() {
  if (uiReadyScheduled || root.dataset.uiReady === "1") return;
  uiReadyScheduled = true;
  if (typeof window.requestAnimationFrame === "function") {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        root.dataset.uiReady = "1";
      });
    });
  } else {
    root.dataset.uiReady = "1";
  }
}

const store = {
  /** @type {any[]} */
  posts: DEFAULT_POSTS.map(normalizePost),
  /** @type {any[]} */
  members: DEFAULT_MEMBERS.map((m, i) => normalizeMember(m, i)),
  /** @type {any[]} */
  categories: DEFAULT_CATEGORIES.map((c, i) => normalizeCategory(c, i)),
  /** @type {Map<string, any>} */
  memberMap: new Map(),
  /** @type {Map<string, any>} */
  categoryMap: new Map(),
};

function rebuildMaps() {
  store.posts.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return String(b.id).localeCompare(String(a.id));
  });
  store.memberMap = new Map(store.members.map((m) => [m.id, m]));
  store.categoryMap = new Map(store.categories.map((c) => [c.id, c]));
}
rebuildMaps();

const rawArchive = {
  /** @type {any[] | null} */
  members: null,
  /** @type {any[] | null} */
  categories: null,
  /** @type {any[] | null} */
  posts: null,
};
let cachedSig = "";

/**
- draft가 캐시나 화면에 섞이지 않도록 방어적 published 필터링
- @param {any[]} rawPosts
- @returns {any[]}
 */
function sanitizePosts(rawPosts) {
  return rawPosts.filter((p) => p && (p.status === undefined || p.status === "published"));
}

/**
- 같은 탭 내 F5 시 직전 JSON 스냅샷을 즉시 복원 (빈 화면 대기 제거)
- @returns {boolean}
 */
function hydrateArchiveCache() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.ARCHIVE_CACHE);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return false;

    let applied = false;
    if (Array.isArray(parsed.members) && parsed.members.length > 0) {
      rawArchive.members = parsed.members;
      store.members = parsed.members.map((m, i) => normalizeMember(m, i));
      applied = true;
    }
    if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
      rawArchive.categories = parsed.categories;
      store.categories = parsed.categories.map((c, i) => normalizeCategory(c, i));
      applied = true;
    }
    if (Array.isArray(parsed.posts)) {
      const cleanPosts = sanitizePosts(parsed.posts);
      rawArchive.posts = cleanPosts;
      store.posts = cleanPosts.map(normalizePost);
      applied = true;
    }
    if (applied) {
      rebuildMaps();
      cachedSig = JSON.stringify(rawArchive);
    }
    return applied;
  } catch {
    return false;
  }
}

/** @type {"ko" | "en"} */
let currentLang = root.dataset.lang === "en" ? "en" : "ko";
let currentRoute = resolveInitialRoute();
let isReady = false;
/** @type {(() => void) | null} */
let activeCleanup = null;

/**
- 초기 라우트 결정 (#/ 우선, 비어 있을 경우 org.github.io 쿼리 파라미터 변환)
- @returns {string}
 */
function resolveInitialRoute() {
  const fromHash = window.location.hash.replace(/^#/, "");
  if (fromHash) return fromHash;

  const qs = new URLSearchParams(window.location.search);
  const post = (qs.get("post") || "").trim();
  if (post) return `/posts/${encodeURIComponent(post)}`;

  const page = (qs.get("page") || "").trim();
  const category = (qs.get("category") || "").trim();
  const author = (qs.get("author") || "").trim();

  if (page === "about") return "/about";
  if (page === "members") return "/members";
  if (page === "archive") {
    if (category === "technology") return "/journal";
    if (category === "baseball") return "/baseball";
    if (category && category !== "all") return `/fields?field=${encodeURIComponent(category)}`;
    if (author && author !== "all") return `/publications?author=${encodeURIComponent(author)}`;
    return "/publications";
  }
  return "/";
}

/**
- 라우트 문자열 파싱
- @param {string} routeStr
 */
function parseRoute(routeStr) {
  const raw = (routeStr || "/").replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const cleanPath = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  const params = new URLSearchParams(queryPart || "");
  return { path: cleanPath, params };
}

/**
- 현재 라우트에 대응하는 상단 네비게이션 ID 계산
- @param {string} routeStr
- @param {boolean} useStorePosts
- @returns {string}
 */
function resolveActiveNav(routeStr, useStorePosts) {
  const { path } = parseRoute(routeStr);
  if (path === "/" || path === "") return "home";
  if (path === "/about" || path === "/contact") return "about";
  if (path === "/members" || path.startsWith("/members/")) return "members";
  if (path === "/playground" || path.startsWith("/playground/")) return "playground";
  if (path === "/fields") return "fields";
  if (path === "/journal") return "journal";
  if (path === "/publications") return "publications";
  if (path === "/projects") return "projects";
  if (path === "/baseball") return "baseball";
  if (path.startsWith("/posts/")) {
    if (!useStorePosts) return "";
    const slug = decodeURIComponent(path.replace("/posts/", "").replace(/\/$/, ""));
    const post = store.posts.find((p) => p.slug === slug || p.id === slug);
    if (!post) return "publications";
    if (post.postType === "journal" || Boolean(post.journalType)) return "journal";
    if (post.postType === "project") return "projects";
    if (post.postType === "baseball" || post.categoryId === "baseball") return "baseball";
    return "publications";
  }
  return "home";
}

function closeDrawers() {
  const mobileNav = document.getElementById("mobileNav");
  const menuBtn = document.getElementById("menuBtn");
  const searchPanel = document.getElementById("searchPanel");
  const searchBtn = document.getElementById("searchBtn");
  mobileNav?.classList.remove("open");
  menuBtn?.setAttribute("aria-expanded", "false");
  searchPanel?.classList.remove("open");
  searchBtn?.setAttribute("aria-expanded", "false");
}

/**
 * 연락처 섹션으로 스크롤 (#/contact 진입 시)
 * @param {ScrollBehavior} [behavior="smooth"]
 */
function scrollToContactSection(behavior = "smooth") {
  window.requestAnimationFrame(() => {
    document.getElementById("contactSection")?.scrollIntoView({ behavior, block: "start" });
  });
}

/**
- @param {string} targetHref
 */
function navigateTo(targetHref) {
  const normalized = targetHref.replace(/^#/, "") || "/";
  currentRoute = normalized;
  try {
    if (window.location.hash !== `#${normalized}`) {
      window.location.hash = `#${normalized}`;
    }
  } catch {
    // ignore
  }
  closeDrawers();
  const targetPath = parseRoute(normalized).path;
  if (targetPath !== "/contact") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (isReady) {
    renderApp();
    if (targetPath === "/contact") scrollToContactSection("smooth");
  } else {
    renderNavigation(resolveActiveNav(currentRoute, false));
  }
}

/**
- @param {string} activeId
 */
function renderNavigation(activeId) {
  const desktopNav = document.getElementById("desktopNav");
  const mobileNav = document.getElementById("mobileNav");

  const buildLinks = () => {
    const frag = document.createDocumentFragment();
    NAV_ITEMS.forEach((item) => {
      const attrs =
        item.id === activeId
          ? { href: item.href, className: "active", "aria-current": "page", text: item[currentLang] }
          : { href: item.href, text: item[currentLang] };
      frag.appendChild(el("a", attrs));
    });
    return frag;
  };

  desktopNav?.replaceChildren(buildLinks());
  mobileNav?.replaceChildren(buildLinks());
}

/** @type {MediaQueryList | null} */
const colorMq =
  typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

/**
- @param {string | null | undefined} value
- @returns {value is "dark" | "light"}
 */
function isThemeValue(value) {
  return value === "dark" || value === "light";
}

/**
- @returns {"dark" | "light"}
 */
function getOsTheme() {
  return colorMq && colorMq.matches ? "dark" : "light";
}

/** @type {"dark" | "light"} */
let lastOsTheme = getOsTheme();

function syncThemeButton() {
  const themeBtn = document.getElementById("themeBtn");
  if (!themeBtn) return;
  const isDark = root.dataset.theme === "dark";
  const isKo = currentLang === "ko";
  themeBtn.setAttribute("aria-checked", String(isDark));
  themeBtn.setAttribute("aria-label", isKo ? "다크 모드" : "Dark mode");
  themeBtn.setAttribute(
    "title",
    isDark
      ? isKo
        ? "라이트 모드로 전환"
        : "Switch to light mode"
      : isKo
      ? "다크 모드로 전환"
      : "Switch to dark mode"
  );
}

/**
- @param {"dark" | "light"} nextTheme
- @param {"dark" | "light"} osTheme
- @param {boolean} [shouldPersist=true]
 */
function applyTheme(nextTheme, osTheme, shouldPersist = true) {
  lastOsTheme = osTheme;
  root.dataset.theme = nextTheme;
  syncThemeButton();
  if (!shouldPersist) return;
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, nextTheme);
    localStorage.setItem(STORAGE_KEYS.THEME_OS, osTheme);
    localStorage.removeItem(STORAGE_KEYS.LEGACY_THEME);
  } catch {
    // ignore
  }
}

/**
- 마지막 변경 우선(Last-Write-Wins) 기준 테마 계산
- @param {boolean} isOsEvent OS prefers-color-scheme change 이벤트 여부
- @returns {{ next: "dark" | "light", osTheme: "dark" | "light", shouldPersist: boolean }}
 */
function resolveSyncedTheme(isOsEvent) {
  const osTheme = getOsTheme();
  if (isOsEvent) {
    return { next: osTheme, osTheme, shouldPersist: true };
  }
  try {
    const savedOs = localStorage.getItem(STORAGE_KEYS.THEME_OS);
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    const hasLegacy = localStorage.getItem(STORAGE_KEYS.LEGACY_THEME) !== null;
    if (isThemeValue(savedTheme) && savedOs === osTheme) {
      return { next: savedTheme, osTheme, shouldPersist: hasLegacy };
    }
    return { next: osTheme, osTheme, shouldPersist: true };
  } catch {
    // 저장소 제한 시 OS가 실제로 바뀐 경우에만 현재 메모리 상태를 덮어씀
    const current = isThemeValue(root.dataset.theme) ? root.dataset.theme : osTheme;
    const next = osTheme !== lastOsTheme ? osTheme : current;
    return { next, osTheme, shouldPersist: false };
  }
}

function updateStaticUI() {
  const brandName = document.getElementById("brandNameText");
  const searchBtn = document.getElementById("searchBtn");
  const langBtn = document.getElementById("langBtn");
  const skipLink = document.getElementById("skipLink");
  const searchLabel = document.getElementById("searchLabel");
  const searchInput = /** @type {HTMLInputElement | null} */ (
    document.getElementById("searchInput")
  );
  const footerMembers = document.getElementById("footerMembersLink");
  const footerPlayground = document.getElementById("footerPlaygroundLink");
  const footerArchive = document.getElementById("footerArchiveLink");
  const footerContact = document.getElementById("footerContactLink");

  if (brandName) brandName.textContent = t(currentLang, "brand.name");
  if (searchBtn) {
    searchBtn.setAttribute("aria-label", t(currentLang, "search.btnLabel"));
    searchBtn.setAttribute("title", t(currentLang, "search.btnTitle"));
  }
  if (langBtn) {
    langBtn.textContent = currentLang === "ko" ? "EN" : "KO";
    langBtn.setAttribute("aria-label", t(currentLang, "lang.switchLabel"));
    langBtn.setAttribute("title", t(currentLang, "lang.switchTitle"));
  }
  if (skipLink) skipLink.textContent = t(currentLang, "skip.link");
  if (searchLabel) searchLabel.textContent = t(currentLang, "search.label");
  if (searchInput) searchInput.placeholder = t(currentLang, "search.placeholder");
  if (footerMembers) footerMembers.textContent = t(currentLang, "footer.members");
  if (footerPlayground) footerPlayground.textContent = t(currentLang, "footer.playground");
  if (footerArchive) footerArchive.textContent = t(currentLang, "footer.archive");
  if (footerContact) footerContact.textContent = t(currentLang, "footer.contact");

  syncThemeButton();
  root.dataset.i18nReady = "1";
}

function renderApp() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const app = document.getElementById("app");
  if (!app) return;

  const { path, params } = parseRoute(currentRoute);
  const ctx = {
    lang: currentLang,
    posts: store.posts,
    members: store.members,
    categories: store.categories,
    memberMap: store.memberMap,
    categoryMap: store.categoryMap,
    playgroundApps: PLAYGROUND_APPS,
    projects: PROJECTS,
  };

  let activeNav = "home";
  let pageTitle = "중부경 (CPG) — ChungPuGyeong Research Collective & Journal";
  /** @type {DocumentFragment} */
  let viewFrag;
  /** @type {string | null} */
  let playgroundSlug = null;
  let isHomeView = false;

  if (path === "/" || path === "") {
    activeNav = "home";
    isHomeView = true;
    viewFrag = renderHomeView(ctx);
  } else if (path === "/about" || path === "/contact") {
    activeNav = "about";
    pageTitle = "About — 중부경 (CPG)";
    viewFrag = renderAboutView(ctx);
  } else if (path === "/members") {
    activeNav = "members";
    pageTitle = "Members — 중부경 (CPG)";
    viewFrag = renderMembersView(ctx);
  } else if (path.startsWith("/members/")) {
    const memberId = decodeURIComponent(path.replace("/members/", "").replace(/\/$/, ""));
    const member = store.memberMap.get(memberId);
    activeNav = "members";
    pageTitle = member ? `${pickLocalized(member, "name", currentLang)} — 중부경 (CPG)` : "Members — 중부경 (CPG)";
    viewFrag = renderMemberDetailView(ctx, memberId);
  } else if (path === "/playground") {
    activeNav = "playground";
    pageTitle = "Playground — 중부경 (CPG)";
    viewFrag = renderPlaygroundHubView(ctx);
  } else if (path.startsWith("/playground/")) {
    playgroundSlug = decodeURIComponent(path.replace("/playground/", "").replace(/\/$/, ""));
    const appItem = PLAYGROUND_APPS.find((item) => item.slug === playgroundSlug);
    activeNav = "playground";
    pageTitle = appItem
      ? `${pickLocalized(appItem, "title", currentLang)} — 중부경 (CPG) Playground`
      : "Playground — 중부경 (CPG)";
    viewFrag = renderPlaygroundAppView(ctx, playgroundSlug);
  } else if (path === "/fields") {
    activeNav = "fields";
    pageTitle = "Fields — 중부경 (CPG)";
    viewFrag = renderFieldsView(ctx, params.get("field") || "all");
  } else if (path === "/journal") {
    activeNav = "journal";
    pageTitle = "Technology Journal — 중부경 (CPG)";
    viewFrag = renderJournalView(ctx, params.get("type") || "all");
  } else if (path === "/publications") {
    activeNav = "publications";
    pageTitle = "Publications — 중부경 (CPG)";
    viewFrag = renderPublicationsView(ctx, params.get("type") || "all", params.get("author") || "");
  } else if (path === "/projects") {
    activeNav = "projects";
    pageTitle = "Projects — 중부경 (CPG)";
    viewFrag = renderProjectsView(ctx, params.get("status") || "all");
  } else if (path === "/baseball") {
    activeNav = "baseball";
    pageTitle = "Baseball — 중부경 (CPG)";
    viewFrag = renderBaseballView(ctx);
  } else if (path.startsWith("/posts/")) {
    const slug = decodeURIComponent(path.replace("/posts/", "").replace(/\/$/, ""));
    const post = store.posts.find((p) => p.slug === slug || p.id === slug);
    activeNav = !post
      ? "publications"
      : post.postType === "journal" || Boolean(post.journalType)
      ? "journal"
      : post.postType === "project"
      ? "projects"
      : post.postType === "baseball" || post.categoryId === "baseball"
      ? "baseball"
      : "publications";
    pageTitle = post ? `${pickLocalized(post, "title", currentLang)} — 중부경 (CPG)` : "중부경 (CPG)";
    viewFrag = renderArticleView(ctx, slug);
  } else {
    activeNav = "home";
    isHomeView = true;
    viewFrag = renderHomeView(ctx);
  }

  app.replaceChildren(viewFrag);
  root.dataset.appReady = "1";
  document.title = pageTitle;
  renderNavigation(activeNav);
  updateStaticUI();
  scheduleUiReady();

  if (playgroundSlug) {
    activeCleanup = mountPlaygroundIframe();
  } else if (isHomeView) {
    activeCleanup = mountHomeInteractions();
  }
}

/**
- 실시간 상단 통합 검색 실행 (게시글 한·영/참고문헌 + 놀이터)
- @param {string} rawQuery
 */
function renderSearchResults(rawQuery) {
  const resultsEl = document.getElementById("searchResults");
  if (!resultsEl) return;

  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    resultsEl.replaceChildren();
    return;
  }

  const frag = document.createDocumentFragment();

  const appMatches = PLAYGROUND_APPS.filter((appItem) => {
    const authorNames = appItem.authorIds.flatMap((id) => {
      const m = store.memberMap.get(id);
      return m ? [m.nameKo, m.nameEn] : [id];
    });
    const haystack = [
      appItem.titleKo,
      appItem.titleEn,
      ...authorNames,
      appItem.summaryKo,
      appItem.summaryEn,
      appItem.category,
      "놀이터",
      "playground",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  appMatches.forEach((appItem) => {
    const authorText = appItem.authorIds
      .map((id) => {
        const m = store.memberMap.get(id);
        return m ? pickLocalized(m, "name", currentLang) : id;
      })
      .join(" · ");
    const metaLabel = `${appItem.date}${authorText ? ` · ${authorText}` : ""} · PLAYGROUND`;

    frag.appendChild(
      el("a", { className: "search-result-item", href: `#/playground/${encodeURIComponent(appItem.slug)}` }, [
        el("div", { className: "search-result-top" }, [
          el("span", { text: pickLocalized(appItem, "title", currentLang) }),
          el("span", { className: "meta", style: "margin:0", text: metaLabel }),
        ]),
        el("div", { className: "search-result-snippet", text: pickLocalized(appItem, "summary", currentLang) }),
      ])
    );
  });

  const postMatches = store.posts.filter((item) => {
    const cat = store.categoryMap.get(item.categoryId);
    const authorTexts = (item.authorIds || []).flatMap((/** @type {string} */ id) => {
      const m = store.memberMap.get(id);
      return m ? [m.nameKo, m.nameEn, m.monogram, m.affiliationKo, m.affiliationEn] : [id];
    });
    const refTexts = (item.references || []).flatMap((/** @type {any} */ r) => [
      r.title,
      r.author,
      r.year ? String(r.year) : "",
      r.doi,
      r.note,
    ]);
    const haystack = [
      item.titleKo,
      item.titleEn,
      ...authorTexts,
      item.summaryKo,
      item.summaryEn,
      item.bodyPlainKo || stripMarkdown(item.bodyMdKo),
      item.bodyPlainEn || stripMarkdown(item.bodyMdEn),
      item.categoryId,
      cat?.nameKo,
      cat?.nameEn,
      item.subtopic,
      item.journalType || "",
      ...(item.tags || []),
      ...refTexts,
    ]
      .filter((v) => typeof v === "string" && v.length > 0)
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  postMatches.forEach((post) => {
    const authorText = (post.authorIds || [])
      .map((/** @type {string} */ id) => {
        const m = store.memberMap.get(id);
        return m ? pickLocalized(m, "name", currentLang) : id;
      })
      .join(" · ");
    const metaLabel = `${post.date}${authorText ? ` · ${authorText}` : ""} · ${String(
      post.categoryId || ""
    ).toUpperCase()}`;

    frag.appendChild(
      el("a", { className: "search-result-item", href: `#/posts/${encodeURIComponent(post.slug || post.id)}` }, [
        el("div", { className: "search-result-top" }, [
          el("span", { text: pickLocalized(post, "title", currentLang) }),
          el("span", { className: "meta", style: "margin:0", text: metaLabel }),
        ]),
        el("div", { className: "search-result-snippet", text: pickLocalized(post, "summary", currentLang) }),
      ])
    );
  });

  if (appMatches.length === 0 && postMatches.length === 0) {
    const empty = createEmptyBox(t(currentLang, "search.empty"));
    empty.style.padding = "8px 0";
    resultsEl.replaceChildren(empty);
    return;
  }

  resultsEl.replaceChildren(frag);
}

/**
- 개별 JSON fetch 안전 래퍼 (한 파일의 실패·파싱 오류가 다른 파일에 번지지 않도록 격리)
- @param {string} url
- @param {AbortSignal | undefined} signal
- @returns {Promise<{ ok: boolean, data: any }>}
 */
async function fetchJsonSafe(url, signal) {
  try {
    const res = await fetch(url, signal ? { signal } : undefined);
    if (!res.ok) return { ok: false, data: null };
    const data = await res.json();
    return { ok: true, data };
  } catch {
    return { ok: false, data: null };
  }
}

/**
- org.github.io 정적 JSON 데이터 로드 (타임아웃 폴백 + 변경 감지)
- @returns {Promise<boolean>} 캐시·기존 상태와 실제 데이터가 달라졌는지 여부
 */
async function loadArchiveData() {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), DATA_FETCH_TIMEOUT_MS) : null;

  try {
    const [membersRes, categoriesRes, postsRes] = await Promise.all([
      fetchJsonSafe("./data/members.json", controller?.signal),
      fetchJsonSafe("./data/categories.json", controller?.signal),
      fetchJsonSafe("./data/published-posts.json", controller?.signal),
    ]);

    let changed = false;

    if (membersRes.ok && Array.isArray(membersRes.data) && membersRes.data.length > 0) {
      rawArchive.members = membersRes.data;
      store.members = membersRes.data.map((m, i) => normalizeMember(m, i));
      changed = true;
    }

    if (categoriesRes.ok && Array.isArray(categoriesRes.data) && categoriesRes.data.length > 0) {
      rawArchive.categories = categoriesRes.data;
      store.categories = categoriesRes.data.map((c, i) => normalizeCategory(c, i));
      changed = true;
    }

    if (postsRes.ok && Array.isArray(postsRes.data)) {
      const cleanPosts = sanitizePosts(postsRes.data);
      rawArchive.posts = cleanPosts;
      store.posts = cleanPosts.map(normalizePost);
      changed = true;
    }

    if (!changed) return false;

    const nextSig = JSON.stringify(rawArchive);
    if (nextSig === cachedSig) return false;

    cachedSig = nextSig;
    rebuildMaps();
    try {
      sessionStorage.setItem(STORAGE_KEYS.ARCHIVE_CACHE, nextSig);
    } catch {
      // 시크릿 모드 저장 제한·용량 초과 무시
    }
    return true;
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

function bindEvents() {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const anchor = /** @type {HTMLElement | null} */ (e.target)?.closest?.('a[href^="#/"]');
    if (!anchor) return;
    e.preventDefault();
    const href = anchor.getAttribute("href");
    if (href) navigateTo(href);
  });

  document.getElementById("themeBtn")?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next, getOsTheme(), true);
  });

  const syncThemeFromEnv = () => {
    const { next, osTheme, shouldPersist } = resolveSyncedTheme(false);
    applyTheme(next, osTheme, shouldPersist);
  };

  if (colorMq) {
    const onOsThemeChange = () => {
      const { next, osTheme } = resolveSyncedTheme(true);
      applyTheme(next, osTheme, true);
    };
    if (typeof colorMq.addEventListener === "function") {
      colorMq.addEventListener("change", onOsThemeChange);
    } else if (typeof colorMq.addListener === "function") {
      colorMq.addListener(onOsThemeChange);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      syncThemeFromEnv();
    }
  });

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      syncThemeFromEnv();
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEYS.THEME || e.key === STORAGE_KEYS.THEME_OS || e.key === null) {
      const { next, osTheme } = resolveSyncedTheme(false);
      applyTheme(next, osTheme, false);
    }
  });

  document.getElementById("langBtn")?.addEventListener("click", () => {
    currentLang = currentLang === "ko" ? "en" : "ko";
    root.lang = currentLang;
    root.dataset.lang = currentLang;
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, currentLang);
      localStorage.removeItem(STORAGE_KEYS.LEGACY_LANG);
    } catch {
      // ignore
    }
    if (isReady) {
      renderApp();
    } else {
      updateStaticUI();
      renderNavigation(resolveActiveNav(currentRoute, false));
    }
    const input = /** @type {HTMLInputElement | null} */ (document.getElementById("searchInput"));
    if (input && input.value.trim()) renderSearchResults(input.value);
  });

  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const searchBtn = document.getElementById("searchBtn");
  const searchPanel = document.getElementById("searchPanel");
  const searchInput = /** @type {HTMLInputElement | null} */ (document.getElementById("searchInput"));

  menuBtn?.addEventListener("click", () => {
    const isOpen = mobileNav?.classList.toggle("open") ?? false;
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  searchBtn?.addEventListener("click", () => {
    const isOpen = searchPanel?.classList.toggle("open") ?? false;
    searchBtn.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) searchInput?.focus();
  });

  searchInput?.addEventListener("input", () => {
    renderSearchResults(searchInput.value);
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchPanel?.classList.add("open");
      searchBtn?.setAttribute("aria-expanded", "true");
      searchInput?.focus();
    } else if (e.key === "Escape") {
      closeDrawers();
    }
  });

  window.addEventListener("hashchange", () => {
    const nextRoute = window.location.hash.replace(/^#/, "") || "/";
    if (nextRoute !== currentRoute) {
      currentRoute = nextRoute;
      closeDrawers();
      const nextPath = parseRoute(nextRoute).path;
      if (nextPath !== "/contact") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      if (isReady) {
        renderApp();
        if (nextPath === "/contact") scrollToContactSection("smooth");
      } else {
        renderNavigation(resolveActiveNav(currentRoute, false));
      }
    }
  });

  window.addEventListener(
    "load",
    () => {
      if (
        isReady &&
        parseRoute(currentRoute).path.startsWith("/posts/") &&
        document.querySelector(".error-box")
      ) {
        renderApp();
      }
    },
    { once: true }
  );
}

// 같은 탭 F5 시 직전 JSON 캐시로 즉시 렌더하고, 백그라운드에서 변경분만 재렌더
const hasCache = hydrateArchiveCache();
updateStaticUI();
renderNavigation(resolveActiveNav(currentRoute, hasCache));
bindEvents();

if (hasCache) {
  isReady = true;
  renderApp();
  if (parseRoute(currentRoute).path === "/contact") {
    scrollToContactSection("auto");
  }
}

loadArchiveData()
  .then((didChange) => {
    if (!isReady || didChange) {
      const wasReady = isReady;
      isReady = true;
      renderApp();
      if (!wasReady && parseRoute(currentRoute).path === "/contact") {
        scrollToContactSection("auto");
      }
    }
  })
  .catch(() => {
    if (!isReady) {
      isReady = true;
      renderApp();
      if (parseRoute(currentRoute).path === "/contact") {
        scrollToContactSection("auto");
      }
    }
  });
