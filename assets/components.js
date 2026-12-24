// @ts-check
/**
 * 중부경(CPG) 공통 UI 컴포넌트 및 안전 DOM 유틸리티 (innerHTML 미사용)
 */

import { t, pickLocalized } from "./i18n.js";

/**
 * 안전한 DOM 엘리먼트 생성 헬퍼
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {Record<string, any>} [attrs]
 * @param {Array<Node | string | null | undefined | false>} [children]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === undefined || val === null || val === false) continue;
    if (key === "className") {
      node.className = String(val);
    } else if (key === "text") {
      node.textContent = String(val);
    } else if (key === "dataset" && typeof val === "object") {
      for (const [dk, dv] of Object.entries(val)) {
        if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
      }
    } else if (key.startsWith("on") && typeof val === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), val);
    } else if (typeof val === "boolean") {
      if (val) node.setAttribute(key, "");
    } else {
      node.setAttribute(key, String(val));
    }
  }

  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

/**
 * 클릭형 요소 키보드 접근성 부여
 * @param {HTMLElement} element
 * @param {() => void} onActivate
 * @param {string} [ariaLabel]
 */
export function makeKeyboardClickable(element, onActivate, ariaLabel) {
  element.tabIndex = 0;
  element.setAttribute("role", "link");
  if (ariaLabel) element.setAttribute("aria-label", ariaLabel);
  element.addEventListener("click", (e) => {
    if (/** @type {HTMLElement} */ (e.target).closest("a, button")) return;
    onActivate();
  });
  element.addEventListener("keydown", (e) => {
    if (e.target !== element) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onActivate();
    }
  });
}

/**
 * 검색 색인용 마크다운 제거
 * @param {string} md
 * @returns {string}
 */
export function stripMarkdown(md) {
  return String(md || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`|~\[\]()!$-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 안전한 클립보드 복사 헬퍼
 * @param {string} text
 * @returns {Promise<void>}
 */
export async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // fallback below
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
  } catch {
    // ignore
  }
  document.body.removeChild(textarea);
}

/**
 * 탐구 진행 상태 라벨 반환
 * @param {string} progressStatus
 * @param {"ko" | "en"} lang
 */
export function formatProgressStatus(progressStatus, lang) {
  if (!progressStatus || progressStatus === "archived") return "";
  const key = /** @type {any} */ (`progress.${progressStatus}`);
  return t(lang, key);
}

/**
 * 기술 저널 세부 유형 라벨 반환
 * @param {string} journalType
 * @param {"ko" | "en"} lang
 */
export function formatJournalType(journalType, lang) {
  if (!journalType) return "";
  const key = /** @type {any} */ (`journal.type.${journalType}`);
  const translated = t(lang, key);
  return translated === key ? journalType : translated;
}

/**
 * 프로젝트 상태 라벨 반환
 * @param {string} status
 * @param {"ko" | "en"} lang
 */
export function formatProjectStatus(status, lang) {
  if (!status) return "";
  const key = /** @type {any} */ (`projects.status.${status}`);
  const translated = t(lang, key);
  return translated === key ? status : translated;
}

/**
 * 게시글 배지 문자열 계산 (언어별 자동 번역)
 * @param {any} post
 * @param {Map<string, any>} categoryMap
 * @param {"ko" | "en"} lang
 * @param {boolean} [upperJournal]
 * @returns {string}
 */
export function getPostBadge(post, categoryMap, lang, upperJournal = false) {
  if (post.postType === "journal" || post.journalType) {
    const prefix =
      lang === "ko"
        ? "기술 저널"
        : upperJournal
        ? "TECHNOLOGY JOURNAL"
        : "Technology Journal";
    return post.journalType ? `${prefix} · ${formatJournalType(post.journalType, lang)}` : prefix;
  }
  if (post.postType === "project") {
    const prefix = lang === "ko" ? "프로젝트" : "Project";
    return post.projectStatus
      ? `${prefix} · ${formatProjectStatus(post.projectStatus, lang)}`
      : prefix;
  }
  if (post.postType === "baseball") {
    return lang === "ko" ? "야구" : "Baseball";
  }
  const cat = categoryMap.get(post.categoryId);
  if (cat) return pickLocalized(cat, "name", lang);
  if (post.subtopic) return String(post.subtopic);
  return String(post.categoryId || "");
}

/**
 * 작성자 프로필 인라인 링크 노드 생성 (단독·공동 지원)
 * @param {string[]} authorIds
 * @param {Map<string, any>} memberMap
 * @param {"ko" | "en"} lang
 * @param {string} [fallbackName]
 * @returns {DocumentFragment}
 */
export function createAuthorLinks(authorIds, memberMap, lang, fallbackName) {
  const frag = document.createDocumentFragment();
  const ids = Array.isArray(authorIds) ? authorIds.filter(Boolean) : [];
  const sep = lang === "en" ? ", " : " · ";

  if (ids.length === 0) {
    frag.appendChild(el("span", { text: fallbackName || t(lang, "author.fallback") }));
    return frag;
  }

  ids.forEach((id, idx) => {
    if (idx > 0) frag.appendChild(document.createTextNode(sep));
    const member = memberMap.get(id);
    if (!member) {
      frag.appendChild(el("span", { text: id }));
      return;
    }
    frag.appendChild(
      el("a", {
        className: "author-link",
        href: `#/members/${encodeURIComponent(member.id)}`,
        text: pickLocalized(member, "name", lang),
      })
    );
  });

  return frag;
}

/**
 * 기존 단일 HTML과 동일한 .article-row 행 생성
 * @param {any} post
 * @param {"ko" | "en"} lang
 * @param {Map<string, any>} categoryMap
 * @param {Map<string, any>} memberMap
 * @returns {HTMLElement}
 */
export function createArticleRow(post, lang, categoryMap, memberMap) {
  const badge = getPostBadge(post, categoryMap, lang, false);
  const slug = post.slug || post.id;

  return el("article", { className: "article-row" }, [
    el("div", { className: "article-date" }, [
      el("div", { text: post.date }),
      el("div", { className: "article-author" }, [
        createAuthorLinks(post.authorIds, memberMap, lang),
      ]),
    ]),
    el("div", {}, [
      el("div", { className: "tag", text: badge }),
      el("h3", {}, [
        el("a", {
          href: `#/posts/${encodeURIComponent(slug)}`,
          text: pickLocalized(post, "title", lang),
        }),
      ]),
      el("p", { text: pickLocalized(post, "summary", lang) }),
    ]),
  ]);
}

/**
 * 빈 상태 문구 (.empty-note)
 * @param {string} message
 */
export function createEmptyBox(message) {
  return el("p", { className: "empty-note", text: message });
}

/**
 * 오류 안내 박스 (.error-box)
 * @param {string} message
 */
export function createErrorBox(message) {
  return el("div", { className: "error-box", role: "alert", text: message });
}
