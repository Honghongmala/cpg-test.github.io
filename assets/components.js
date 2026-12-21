// @ts-check
/**
 * 중부경(CPG) 공통 UI 컴포넌트 및 안전 DOM 생성 유틸리티
 * - innerHTML 미사용으로 XSS 원천 차단
 * - 클릭형 카드 키보드 접근성(tabIndex=0, Enter/Space) 일괄 보장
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
 * 클릭형 요소에 키보드(Enter / Space) 접근성 부여
 * @param {HTMLElement} element
 * @param {() => void} onActivate
 * @param {string} [ariaLabel]
 */
export function makeKeyboardClickable(element, onActivate, ariaLabel) {
  element.tabIndex = 0;
  element.setAttribute("role", "link");
  if (ariaLabel) {
    element.setAttribute("aria-label", ariaLabel);
  }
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
 * 작성자 ID 배열을 단독·공동·단체 표기 문자열로 포맷팅
 * @param {string[]} authorIds
 * @param {Map<string, any>} memberMap
 * @param {"ko" | "en"} lang
 * @returns {string}
 */
export function formatAuthorNames(authorIds, memberMap, lang) {
  if (!Array.isArray(authorIds) || authorIds.length === 0) return "";
  const names = authorIds
    .map((id) => {
      const m = memberMap.get(id);
      return m ? pickLocalized(m, "name", lang) : id;
    })
    .filter(Boolean);

  return lang === "en" ? names.join(", ") : names.join(" · ");
}

/**
 * 공통 게시글 카드 (.card.card-clickable) 생성
 * @param {Object} params
 * @param {any} params.post
 * @param {"ko" | "en"} params.lang
 * @param {Map<string, any>} params.categoryMap
 * @param {Map<string, any>} params.memberMap
 * @param {(postId: string) => void} params.onOpenPost
 * @returns {HTMLElement}
 */
export function createPostCard({ post, lang, categoryMap, memberMap, onOpenPost }) {
  const category = categoryMap.get(post.categoryId);
  const categoryName = category ? pickLocalized(category, "name", lang) : post.categoryId;
  const title = pickLocalized(post, "title", lang);
  const summary = pickLocalized(post, "summary", lang);
  const authorLabel = formatAuthorNames(post.authorIds, memberMap, lang);

  const card = el("article", { className: "card card-clickable" }, [
    el("div", {}, [
      el("div", { className: "card-meta" }, [
        el("span", { className: "badge", text: categoryName }),
        el("time", { datetime: post.date, text: post.date }),
      ]),
      el("h3", { className: "card-title", text: title }),
      el("p", { className: "card-summary", text: summary }),
    ]),
    el("div", { className: "card-footer" }, [
      el("span", { text: authorLabel }),
    ]),
  ]);

  makeKeyboardClickable(card, () => onOpenPost(post.id), title);
  return card;
}

/**
 * 섹션 헤더 (.section-header) 생성
 * @param {string} titleText
 * @param {{ label: string, onClick: () => void } | null} [action]
 * @returns {HTMLElement}
 */
export function createSectionHeader(titleText, action = null) {
  return el("div", { className: "section-header" }, [
    el("h2", { className: "section-title", text: titleText }),
    action
      ? el("button", {
          type: "button",
          className: "text-link-btn",
          text: action.label,
          onClick: action.onClick,
        })
      : null,
  ]);
}

/**
 * 빈 상태 박스 (.empty-box)
 * @param {string} message
 * @param {HTMLElement | null} [actionNode]
 */
export function createEmptyBox(message, actionNode = null) {
  return el("div", { className: "empty-box" }, [
    el("p", { text: message, style: actionNode ? "margin: 0 0 0.85rem;" : "margin: 0;" }),
    actionNode,
  ]);
}

/**
 * 오류 상태 박스 (.error-box)
 * @param {string} message
 */
export function createErrorBox(message) {
  return el("div", { className: "error-box", role: "alert", text: message });
}

/**
 * 탐구 진행 상태 라벨 반환
 * @param {string} progressStatus
 * @param {"ko" | "en"} lang
 */
export function formatProgressStatus(progressStatus, lang) {
  const key = /** @type {any} */ (`progress.${progressStatus}`);
  return t(lang, key);
}
