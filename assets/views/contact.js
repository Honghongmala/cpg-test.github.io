// @ts-check
import { t } from "../i18n.js";
import { el, copyTextToClipboard } from "../components.js";

/**
 * 연락처 페이지 (#/contact)
 * @param {any} ctx
 */
export function renderContactView({ lang }) {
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
          el("div", { className: "eyebrow", text: "Contact" }),
          el("h1", { className: "page-h1", text: t(lang, "contact.title") }),
        ]),
      ]),
      el("div", { className: "prose-block" }, [
        el("p", { text: t(lang, "contact.lead") }),
      ]),
      el("div", { className: "contact-box" }, [
        el("div", {}, [
          el("div", {
            className: "eyebrow",
            text: "Editorial Email (Placeholder — 실제 이메일 주소로 교체하세요)",
          }),
          el("div", { className: "contact-value", id: "emailText", text: emailValue }),
        ]),
        copyBtn,
      ]),
      el("div", { style: "margin-top: 24px;" }, [
        el("a", { className: "text-link", href: "#/members", text: t(lang, "contact.linkMembers") }),
      ]),
    ])
  );
  return frag;
}
