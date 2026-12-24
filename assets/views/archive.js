// @ts-check
import { t, pickLocalized, pickPostBody } from "../i18n.js";
import { renderMarkdown } from "../render.js";
import {
  el,
  createAuthorLinks,
  createArticleRow,
  getPostBadge,
  createEmptyBox,
  createErrorBox,
  formatProgressStatus,
  formatJournalType,
} from "../components.js";

/**
 * 관심 분야 페이지 (#/fields) — 일반 글(postType === "general")만 표시
 * @param {any} ctx
 * @param {string} selectedField
 */
export function renderFieldsView({ lang, posts, categories, categoryMap, memberMap }, selectedField) {
  const active = selectedField || "all";
  const visibleCats = categories
    .filter((c) => c.visible !== false)
    .slice()
    .sort((a, b) => a.order - b.order);
  const generalPosts = posts.filter((p) => (p.postType || "general") === "general");
  const filtered = active === "all" ? generalPosts : generalPosts.filter((p) => p.categoryId === active);

  const filterBar = el("div", { className: "filter-bar" }, [
    el("a", {
      className: active === "all" ? "filter-btn active" : "filter-btn",
      href: "#/fields",
      text: t(lang, "fields.all"),
    }),
    ...visibleCats.map((cat) =>
      el("a", {
        className: active === cat.id ? "filter-btn active" : "filter-btn",
        href: `#/fields?field=${encodeURIComponent(cat.id)}`,
        text: pickLocalized(cat, "name", lang),
      })
    ),
  ]);

  const frag = document.createDocumentFragment();
  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "Fields of Interest" }),
          el("h1", { className: "page-h1", text: t(lang, "fields.title") }),
        ]),
      ]),
      filterBar,
      el(
        "div",
        { className: "article-list" },
        filtered.length > 0
          ? filtered.map((p) => createArticleRow(p, lang, categoryMap, memberMap))
          : [createEmptyBox(t(lang, "fields.empty"))]
      ),
    ])
  );
  return frag;
}

/**
 * 기술 저널 페이지 (#/journal) — postType === "journal" 글 표시
 * @param {any} ctx
 * @param {string} selectedType
 */
export function renderJournalView({ lang, posts, categoryMap, memberMap }, selectedType) {
  const active = selectedType || "all";
  const journalPosts = posts.filter((p) => p.postType === "journal" || Boolean(p.journalType));
  const filtered = active === "all" ? journalPosts : journalPosts.filter((p) => p.journalType === active);
  const types = ["all", "News", "Analysis", "Review", "Insight"];

  const frag = document.createDocumentFragment();
  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "CPG Technology Journal" }),
          el("h1", { className: "page-h1", text: t(lang, "journal.title") }),
        ]),
        el("span", { className: "section-note", text: t(lang, "journal.note") }),
      ]),
      el(
        "div",
        { className: "filter-bar" },
        types.map((tp) =>
          el("a", {
            className: active === tp ? "filter-btn active" : "filter-btn",
            href: tp === "all" ? "#/journal" : `#/journal?type=${encodeURIComponent(tp)}`,
            text: tp === "all" ? t(lang, "journal.all") : formatJournalType(tp, lang),
          })
        )
      ),
      el(
        "div",
        { className: "article-list" },
        filtered.length > 0
          ? filtered.map((p) => createArticleRow(p, lang, categoryMap, memberMap))
          : [createEmptyBox(t(lang, "journal.empty"))]
      ),
    ])
  );
  return frag;
}

/**
 * 발행 아카이브 페이지 (#/publications) — 일반 글·기술 저널·프로젝트·야구 전체 포함
 * @param {any} ctx
 * @param {string} selectedPubType
 * @param {string} selectedAuthor
 */
export function renderPublicationsView(
  { lang, posts, categoryMap, memberMap },
  selectedPubType,
  selectedAuthor
) {
  const active = selectedPubType || "all";
  let filtered = active === "all" ? posts : posts.filter((p) => (p.pubType || "individual") === active);
  if (selectedAuthor) {
    filtered = filtered.filter((p) => Array.isArray(p.authorIds) && p.authorIds.includes(selectedAuthor));
  }

  const tabs = [
    { id: "all", label: t(lang, "publications.tabAll") },
    { id: "individual", label: t(lang, "publications.tabIndividual") },
    { id: "edition", label: t(lang, "publications.tabEdition") },
  ];

  const filterNodes = tabs.map((tab) => {
    const qp = new URLSearchParams();
    if (tab.id !== "all") qp.set("type", tab.id);
    if (selectedAuthor) qp.set("author", selectedAuthor);
    const qs = qp.toString();
    return el("a", {
      className: active === tab.id ? "filter-btn active" : "filter-btn",
      href: qs ? `#/publications?${qs}` : "#/publications",
      text: tab.label,
    });
  });

  if (selectedAuthor) {
    filterNodes.push(
      el("a", {
        className: "filter-btn",
        href: active === "all" ? "#/publications" : `#/publications?type=${encodeURIComponent(active)}`,
        text: `${t(lang, "publications.resetAuthor")} ✕`,
      })
    );
  }

  const frag = document.createDocumentFragment();
  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "Publications & Archives" }),
          el("h1", { className: "page-h1", text: t(lang, "publications.title") }),
        ]),
        el("span", { className: "section-note", text: t(lang, "publications.note") }),
      ]),
      el("div", { className: "filter-bar" }, filterNodes),
      el(
        "div",
        { className: "article-list" },
        filtered.length > 0
          ? filtered.map((p) => createArticleRow(p, lang, categoryMap, memberMap))
          : [createEmptyBox(t(lang, "publications.empty"))]
      ),
    ])
  );
  return frag;
}

/**
 * 야구 섹션 페이지 (#/baseball) — postType === "baseball" 글 표시
 * @param {any} ctx
 */
export function renderBaseballView({ lang, posts, categoryMap, memberMap }) {
  const baseballPosts = posts.filter((p) => p.postType === "baseball" || p.categoryId === "baseball");
  const frag = document.createDocumentFragment();
  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "Baseball Section" }),
          el("h1", { className: "page-h1", text: t(lang, "baseball.title") }),
        ]),
      ]),
      el("div", { className: "notice-panel" }, [
        el("div", { className: "eyebrow", text: "Live Telemetry Status" }),
        el("p", { text: t(lang, "baseball.telemetry") }),
      ]),
      el("div", { className: "section-head", style: "margin-top:44px;" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "Articles & Rule Notes" }),
          el("h2", { text: t(lang, "baseball.listTitle") }),
        ]),
      ]),
      el(
        "div",
        { className: "article-list" },
        baseballPosts.length > 0
          ? baseballPosts.map((p) => createArticleRow(p, lang, categoryMap, memberMap))
          : [createEmptyBox(t(lang, "baseball.empty"))]
      ),
    ])
  );
  return frag;
}

/**
 * 아티클 상세 리더 (#/posts/:slug) — render.js 5단계 무손실 렌더러 연결
 * @param {any} ctx
 * @param {string} slug
 */
export function renderArticleView({ lang, posts, categoryMap, memberMap }, slug) {
  const frag = document.createDocumentFragment();
  const post = posts.find((p) => p.slug === slug || p.id === slug);

  if (!post) {
    frag.appendChild(
      el("main", { className: "wrap" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "404 · Not Found" }),
            el("h1", { className: "page-h1", text: t(lang, "article.notFound") }),
          ]),
        ]),
        el("a", { className: "text-link", href: "#/publications", text: t(lang, "article.returnList") }),
      ])
    );
    return frag;
  }

  const badge = getPostBadge(post, categoryMap, lang, true);
  const { markdown, contentLang, isFallbackKo } = pickPostBody(post, lang);

  let bodyContent;
  try {
    const rendered = renderMarkdown(markdown, { lang: contentLang });
    bodyContent = el("div", { className: "reader-body" }, [rendered.container]);
  } catch {
    bodyContent = el("div", { className: "reader-body" }, [
      createErrorBox(t(lang, "article.renderError")),
    ]);
  }

  const hasSafeCover =
    typeof post.image === "string" &&
    post.image.length > 0 &&
    /^(https?:|\/|\.\/|media\/)/i.test(post.image);

  const bylineBoxes = (post.authorIds || [])
    .map((/** @type {string} */ aid) => memberMap.get(aid))
    .filter(Boolean)
    .map((member) => {
      const href = `#/members/${encodeURIComponent(member.id)}`;
      return el("aside", { className: "author-byline-box", "aria-label": "Author Information" }, [
        el("div", { className: "author-byline-left" }, [
          el("div", { className: "member-monogram", "aria-hidden": "true", text: member.monogram }),
          el("div", { className: "author-byline-info" }, [
            el("div", { className: "eyebrow", style: "margin-bottom: 2px;", text: "Written By" }),
            el("div", { className: "byline-name" }, [
              el("a", { href, text: pickLocalized(member, "name", lang) }),
            ]),
            el("div", {
              className: "byline-role",
              text: `${pickLocalized(member, "role", lang)} · ${pickLocalized(member, "affiliation", lang)}`,
            }),
          ]),
        ]),
        el("a", { className: "text-link", href, text: t(lang, "article.bylineLink") }),
      ]);
    });

  let refsNode = null;
  if (Array.isArray(post.references) && post.references.length > 0) {
    const items = post.references.map((/** @type {any} */ r) => {
      const prefixParts = [];
      if (r.author) prefixParts.push(r.author);
      if (r.year) prefixParts.push(`(${r.year})`);
      const prefix = prefixParts.length > 0 ? `${prefixParts.join(" ")}. ` : "";

      const externalHref = r.doi
        ? `https://doi.org/${encodeURIComponent(r.doi).replace(/%2F/gi, "/")}`
        : r.url && /^https?:\/\//i.test(r.url)
        ? r.url
        : "";

      if (externalHref) {
        return el("li", {}, [
          prefix ? prefix : null,
          el("a", {
            href: externalHref,
            target: "_blank",
            rel: "noopener noreferrer",
            text: `${r.title} ↗`,
          }),
          r.note ? ` — ${r.note}` : null,
        ]);
      }
      return el("li", { text: `${prefix}${r.title}${r.note ? ` — ${r.note}` : ""}` });
    });

    refsNode = el("section", { className: "references-box", "aria-labelledby": "refs-heading" }, [
      el("h2", { id: "refs-heading", text: "References & Sources" }),
      el("ol", {}, items),
    ]);
  }

  const progressLabel = formatProgressStatus(post.progressStatus, lang);

  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("article", { className: "reader" }, [
        el("a", { className: "back-btn", href: "#/publications", text: t(lang, "article.backList") }),
        el("div", { className: "tag", text: badge }),
        el("h1", { text: pickLocalized(post, "title", lang) }),
        el("div", { className: "meta" }, [
          `${post.date} · `,
          createAuthorLinks(post.authorIds, memberMap, lang),
          " · 중부경 (CPG)",
          progressLabel ? ` · ${progressLabel}` : null,
        ]),
        isFallbackKo
          ? el("div", { className: "untranslated-banner", role: "status", text: t(lang, "article.untranslated") })
          : null,
        hasSafeCover
          ? el("figure", { className: "reader-cover" }, [
              el("img", { src: post.image, alt: pickLocalized(post, "title", lang) }),
            ])
          : null,
        bodyContent,
        ...bylineBoxes,
        refsNode,
      ]),
    ])
  );

  return frag;
}
