// @ts-check
import { t, pickLocalized } from "../i18n.js";
import { el, createSectionHeader, makeKeyboardClickable } from "../components.js";

/**
 * 소개 화면 렌더링 (히어로 + 3대 운영 원칙 + 5대 탐구 영역 체계)
 * @param {Object} ctx
 * @param {"ko" | "en"} ctx.lang
 * @param {any[]} ctx.categories
 * @param {any[]} ctx.posts
 * @param {(patch: Record<string, any>) => void} ctx.navigate
 * @returns {DocumentFragment}
 */
export function renderAboutView({ lang, categories, posts, navigate }) {
  const frag = document.createDocumentFragment();

  frag.appendChild(
    el("section", {}, [
      el("p", { className: "eyebrow", text: t(lang, "about.eyebrow") }),
      el("h1", { className: "page-title", text: t(lang, "about.title") }),
      el("p", { className: "page-lead", text: t(lang, "about.lead") }),
    ])
  );

  const principles = [
    { num: "01", title: t(lang, "about.p1.title"), desc: t(lang, "about.p1.desc") },
    { num: "02", title: t(lang, "about.p2.title"), desc: t(lang, "about.p2.desc") },
    { num: "03", title: t(lang, "about.p3.title"), desc: t(lang, "about.p3.desc") },
  ];

  frag.appendChild(
    el("section", {}, [
      createSectionHeader(t(lang, "about.principlesSection")),
      el(
        "div",
        { className: "card-grid" },
        principles.map((p) =>
          el("div", { className: "card" }, [
            el("div", {}, [
              el("p", { className: "eyebrow", text: `PRINCIPLE ${p.num}` }),
              el("h3", { className: "card-title", text: p.title }),
              el("p", { className: "card-summary", text: p.desc, style: "margin-bottom: 0;" }),
            ]),
          ])
        )
      ),
    ])
  );

  const visibleCategories = categories
    .filter((c) => c.visible !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

  const categoryCards = visibleCategories.map((cat) => {
    const count = posts.filter((p) => p.categoryId === cat.id).length;
    const catName = pickLocalized(cat, "name", lang);
    const catDesc = pickLocalized(cat, "description", lang);
    const countText =
      lang === "en" ? `${count} article${count === 1 ? "" : "s"}` : `${count}편`;

    const card = el("article", { className: "card card-clickable" }, [
      el("div", {}, [
        el("div", { className: "card-meta" }, [
          el("span", { className: "badge", text: cat.id.toUpperCase() }),
          el("span", { text: countText }),
        ]),
        el("h3", { className: "card-title", text: catName }),
        el("p", { className: "card-summary", text: catDesc }),
      ]),
      el("div", { className: "card-footer" }, [
        el("span", {
          style: "color: var(--accent); font-weight: 600;",
          text: t(lang, "about.categoryAction"),
        }),
      ]),
    ]);

    makeKeyboardClickable(
      card,
      () => navigate({ page: "archive", category: cat.id, author: "all", post: "", q: "" }),
      `${catName} ${t(lang, "about.categoryAction")}`
    );
    return card;
  });

  frag.appendChild(
    el("section", {}, [
      createSectionHeader(t(lang, "about.categoriesSection")),
      el("div", { className: "card-grid" }, categoryCards),
    ])
  );

  return frag;
}
