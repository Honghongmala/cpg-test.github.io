// @ts-check
import { t } from "../i18n.js";
import { el } from "../components.js";

/**
 * 소개 화면 렌더링
 * @param {any} ctx
 * @returns {DocumentFragment}
 */
export function renderAboutView({ lang }) {
  const frag = document.createDocumentFragment();
  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "About · ChungPuGyeong (CPG)" }),
          el("h1", { className: "page-h1", text: t(lang, "about.title") }),
        ]),
      ]),
      el("div", { className: "prose-block" }, [
        el("p", { text: t(lang, "about.p1") }),
        el("p", { text: t(lang, "about.p2") }),
        el("p", { text: t(lang, "about.p3") }),
        el("div", { style: "margin-top: 28px; display: flex; gap: 22px; flex-wrap: wrap;" }, [
          el("a", { className: "text-link", href: "#/members", text: t(lang, "about.linkMembers") }),
          el("a", { className: "text-link", href: "#/playground", text: t(lang, "about.linkPlayground") }),
        ]),
      ]),
    ])
  );
  return frag;
}
