// @ts-check
import { t, pickLocalized } from "../i18n.js";
import { el, createAuthorLinks, getPostBadge, createEmptyBox } from "../components.js";

/**
 * 홈 화면 렌더링 (기존 Hero + 단일 최신 글 + 5개 분야 디렉터리)
 * @param {any} ctx
 * @returns {DocumentFragment}
 */
export function renderHomeView({ lang, posts, categories, categoryMap, memberMap }) {
  const frag = document.createDocumentFragment();
  const latest = posts[0];

  frag.appendChild(
    el("section", { className: "hero" }, [
      el("div", { className: "wrap" }, [
        el("div", { className: "eyebrow", text: t(lang, "home.eyebrow") }),
        el("h1", {}, [
          t(lang, "home.heroTitle1"),
          el("br"),
          t(lang, "home.heroTitle2"),
        ]),
        el("p", { className: "hero-copy", text: t(lang, "home.heroCopy") }),
        el("div", { className: "hero-links" }, [
          el("a", { href: "#/about", text: t(lang, "home.linkAbout") }),
          el("a", { href: "#/members", text: t(lang, "home.linkMembers") }),
          el("a", { href: "#/playground", text: t(lang, "home.linkPlayground") }),
          el("a", { href: "#/publications", text: t(lang, "home.linkArchive") }),
        ]),
      ]),
    ])
  );

  let featuredNode;
  if (latest) {
    const slug = latest.slug || latest.id;
    const badge = getPostBadge(latest, categoryMap, lang, true);
    const hasSafeImage =
      typeof latest.image === "string" &&
      latest.image.length > 0 &&
      /^(https?:|\/|\.\/|media\/)/i.test(latest.image);

    const visual = el("div", {
      className: hasSafeImage ? "feature-visual has-image" : "feature-visual",
      "aria-hidden": "true",
    }, [
      el("span", {
        className: "visual-caption",
        text: `CPG / ${String(latest.categoryId || "").toUpperCase()}`,
      }),
    ]);

    if (hasSafeImage) {
      visual.style.backgroundImage = `url("${latest.image.replace(/"/g, "%22")}")`;
    }

    featuredNode = el("article", { className: "feature" }, [
      visual,
      el("div", { className: "feature-content" }, [
        el("div", { className: "tag", text: badge }),
        el("div", { className: "meta" }, [
          `${latest.date} · `,
          createAuthorLinks(latest.authorIds, memberMap, lang),
        ]),
        el("h3", {}, [
          el("a", {
            href: `#/posts/${encodeURIComponent(slug)}`,
            text: pickLocalized(latest, "title", lang),
          }),
        ]),
        el("p", { text: pickLocalized(latest, "summary", lang) }),
        el("a", {
          className: "text-link",
          href: `#/posts/${encodeURIComponent(slug)}`,
          text: t(lang, "home.readMore"),
        }),
      ]),
    ]);
  } else {
    featuredNode = createEmptyBox(t(lang, "home.empty"));
  }

  const visibleCategories = categories
    .filter((c) => c.visible !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

  const dirItems = visibleCategories.map((cat) => {
    const href =
      cat.id === "technology"
        ? "#/journal"
        : cat.id === "baseball"
        ? "#/baseball"
        : `#/fields?field=${encodeURIComponent(cat.id)}`;
    return el("a", { className: "dir-item", href }, [
      el("div", { className: "dir-num", text: cat.num }),
      el("h4", { text: pickLocalized(cat, "name", lang) }),
      el("p", { text: pickLocalized(cat, "description", lang) }),
    ]);
  });

  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("section", { "aria-labelledby": "featured-heading" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "Featured Latest Publication" }),
            el("h2", { id: "featured-heading", text: t(lang, "home.featuredTitle") }),
          ]),
          el("span", { className: "section-note", text: t(lang, "home.featuredNote") }),
        ]),
        featuredNode,
      ]),
      el("section", { className: "home-directory", "aria-labelledby": "fields-heading" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "Areas of Interest" }),
            el("h2", { id: "fields-heading", text: t(lang, "home.fieldsTitle") }),
          ]),
          el("span", { className: "section-note", text: t(lang, "home.fieldsNote") }),
        ]),
        el("div", { className: "dir-grid" }, dirItems),
      ]),
    ])
  );

  return frag;
}
