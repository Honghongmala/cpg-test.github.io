// @ts-check
import { t } from "../i18n.js";
import { el, copyTextToClipboard } from "../components.js";

/**
 * 단체 소개 및 연락처 통합 화면 (#/about, #/contact)
 * @param {any} ctx
 * @returns {DocumentFragment}
 */
export function renderAboutView({ lang }) {
  const emailValue = "cpg-collective-placeholder@example.com";
  const copyBtn = el("button", {
    type: "button",
    className: "copy-btn",
    id: "copyEmailBtn",
    text: t(lang, "contact.copy"),
    onClick: async () => {
      await copyTextToClipboard(emailValue);
      copyBtn.textContent = t(lang, "contact.copied");
      setTimeout(() => {
        copyBtn.textContent = t(lang, "contact.copy");
      }, 2000);
    },
  });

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
      el("section", { id: "contactSection", style: "margin-top: 56px;", "aria-labelledby": "about-contact-heading" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "Contact" }),
            el("h2", { id: "about-contact-heading", text: t(lang, "contact.title") }),
          ]),
        ]),
        el("div", { className: "prose-block" }, [
          el("p", { text: t(lang, "contact.lead") }),
        ]),
        el("div", { className: "contact-box" }, [
          el("div", {}, [
            el("div", {
              className: "eyebrow",
              text:
                lang === "ko"
                  ? "공동 연락처 이메일 (실제 이메일 주소로 교체하세요)"
                  : "Editorial Email (Placeholder — replace with actual email)",
            }),
            el("div", { className: "contact-value", id: "emailText", text: emailValue }),
          ]),
          copyBtn,
        ]),
      ]),
    ])
  );
  return frag;
}
