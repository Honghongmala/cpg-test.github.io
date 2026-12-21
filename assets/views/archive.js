// @ts-check
import { t, pickLocalized, pickPostBody } from "../i18n.js";
import { renderMarkdown } from "../render.js";
import {
  el,
  createPostCard,
  createEmptyBox,
  formatProgressStatus,
} from "../components.js";

/**
 * 언어 모드와 무관한 한·영 통합 부분 일치 검색 판별
 * @param {any} post
 * @param {string} rawQuery
 * @param {Map<string, any>} categoryMap
 * @param {Map<string, any>} memberMap
 * @returns {boolean}
 */
function matchesCrossSearch(post, rawQuery, categoryMap, memberMap) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const cat = categoryMap.get(post.categoryId);
  const authorTexts = (post.authorIds || []).flatMap((/** @type {string} */ id) => {
    const m = memberMap.get(id);
    return m ? [m.nameKo, m.nameEn, m.monogram, m.affiliationKo, m.affiliationEn] : [id];
  });

  const refTexts = (post.references || []).flatMap((/** @type {any} */ r) => [
    r.title,
    r.author,
    r.year ? String(r.year) : "",
    r.doi,
    r.note,
  ]);

  const haystack = [
    post.titleKo,
    post.titleEn,
    post.summaryKo,
    post.summaryEn,
    ...(post.tags || []),
    cat?.nameKo,
    cat?.nameEn,
    ...authorTexts,
    ...refTexts,
    post.bodyPlainKo ?? post.bodyMdKo,
    post.bodyPlainEn ?? post.bodyMdEn,
  ]
    .filter((v) => typeof v === "string" && v.length > 0)
    .join(" ")
    .toLowerCase();

  const terms = q.split(/\s+/).filter(Boolean);
  return terms.every((term) => haystack.includes(term));
}

/**
 * 아카이브 목록 모드
 */
function renderArchiveListMode({
  lang,
  state,
  posts,
  categories,
  members,
  categoryMap,
  memberMap,
  navigate,
}) {
  const frag = document.createDocumentFragment();

  let currentCategory = state.category || "all";
  let currentAuthor = state.author || "all";
  let currentQuery = state.q || "";

  const visibleCategories = categories
    .filter((c) => c.visible !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

  const activeMembers = members
    .filter((m) => m.active !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

  frag.appendChild(
    el("section", {}, [
      el("p", { className: "eyebrow", text: t(lang, "archive.eyebrow") }),
      el("h1", { className: "page-title", text: t(lang, "archive.title") }),
    ])
  );

  const searchInput = el("input", {
    type: "search",
    className: "search-input",
    value: currentQuery,
    placeholder: t(lang, "archive.searchPlaceholder"),
    "aria-label": t(lang, "archive.searchAria"),
    autocomplete: "off",
  });

  const clearBtn = el("button", {
    type: "button",
    className: "search-clear-btn",
    text: "✕",
    title: t(lang, "archive.clearSearch"),
    "aria-label": t(lang, "archive.clearSearch"),
    style: currentQuery ? "" : "display: none;",
    onClick: () => {
      currentQuery = "";
      searchInput.value = "";
      clearBtn.style.display = "none";
      navigate({ q: "" }, { replace: true, skipRender: true });
      updateDynamicRegions();
      searchInput.focus();
    },
  });

  frag.appendChild(el("div", { className: "search-bar-wrap" }, [searchInput, clearBtn]));

  const dynamicRoot = el("div", { className: "archive-dynamic-root" });
  frag.appendChild(dynamicRoot);

  function updateDynamicRegions() {
    dynamicRoot.replaceChildren();

    const queryMatched = posts.filter((p) =>
      matchesCrossSearch(p, currentQuery, categoryMap, memberMap)
    );

    const baseForCategories =
      currentAuthor === "all"
        ? queryMatched
        : queryMatched.filter((p) => p.authorIds?.includes(currentAuthor));

    const baseForAuthors =
      currentCategory === "all"
        ? queryMatched
        : queryMatched.filter((p) => p.categoryId === currentCategory);

    const finalPosts = baseForCategories.filter(
      (p) => currentCategory === "all" || p.categoryId === currentCategory
    );

    const createCatTab = (/** @type {string} */ id, /** @type {string} */ label, /** @type {number} */ count) => {
      const isActive = currentCategory === id;
      return el(
        "button",
        {
          type: "button",
          className: isActive ? "cat-tab active" : "cat-tab",
          "aria-pressed": isActive ? "true" : "false",
          onClick: () => {
            currentCategory = id;
            navigate({ category: id }, { skipRender: true });
            updateDynamicRegions();
          },
        },
        [
          el("span", { text: label }),
          el("span", { className: "cat-count", text: String(count) }),
        ]
      );
    };

    const categoryTabNodes = [
      createCatTab("all", t(lang, "archive.allCategories"), baseForCategories.length),
      ...visibleCategories.map((c) =>
        createCatTab(
          c.id,
          pickLocalized(c, "name", lang),
          baseForCategories.filter((p) => p.categoryId === c.id).length
        )
      ),
    ];

    const createAuthorTab = (
      /** @type {string} */ id,
      /** @type {string} */ label,
      /** @type {number} */ count,
      /** @type {boolean} */ isOrg
    ) => {
      const isActive = currentAuthor === id;
      return el(
        "button",
        {
          type: "button",
          className: isActive ? "cat-tab active" : "cat-tab",
          "aria-pressed": isActive ? "true" : "false",
          onClick: () => {
            currentAuthor = id;
            navigate({ author: id }, { skipRender: true });
            updateDynamicRegions();
          },
        },
        [
          el("span", { text: label }),
          isOrg ? el("span", { className: "cat-role-hint", text: t(lang, "archive.orgHint") }) : null,
          el("span", { className: "cat-count", text: String(count) }),
        ]
      );
    };

    const authorTabNodes = [
      createAuthorTab("all", t(lang, "archive.allAuthors"), baseForAuthors.length, false),
      ...activeMembers.map((m) =>
        createAuthorTab(
          m.id,
          pickLocalized(m, "name", lang),
          baseForAuthors.filter((p) => p.authorIds?.includes(m.id)).length,
          m.type === "organization"
        )
      ),
    ];

    const filterBar = el("div", { className: "filter-bar" }, [
      el(
        "div",
        { className: "filter-group", role: "group", "aria-label": t(lang, "archive.filterCategory") },
        [
          el("span", { className: "filter-label", text: t(lang, "archive.filterCategory") }),
          el("div", { className: "category-tabs" }, categoryTabNodes),
        ]
      ),
      el(
        "div",
        { className: "filter-group", role: "group", "aria-label": t(lang, "archive.filterAuthor") },
        [
          el("span", { className: "filter-label", text: t(lang, "archive.filterAuthor") }),
          el("div", { className: "category-tabs" }, authorTabNodes),
        ]
      ),
    ]);
    dynamicRoot.appendChild(filterBar);

    const isFiltered =
      currentCategory !== "all" || currentAuthor !== "all" || currentQuery.trim().length > 0;

    const resetAllFilters = () => {
      currentCategory = "all";
      currentAuthor = "all";
      currentQuery = "";
      searchInput.value = "";
      clearBtn.style.display = "none";
      navigate({ category: "all", author: "all", q: "" }, { skipRender: true });
      updateDynamicRegions();
    };

    if (isFiltered) {
      const titleParts = [];
      const descParts = [];
      if (currentCategory !== "all") {
        const catObj = categoryMap.get(currentCategory);
        if (catObj) {
          titleParts.push(pickLocalized(catObj, "name", lang));
          descParts.push(pickLocalized(catObj, "description", lang));
        }
      }
      if (currentAuthor !== "all") {
        const memObj = memberMap.get(currentAuthor);
        if (memObj) titleParts.push(pickLocalized(memObj, "name", lang));
      }
      if (currentQuery.trim()) {
        titleParts.push(`"${currentQuery.trim()}"`);
      }

      const unit = t(lang, "archive.countUnit");
      const countLabel = `${t(lang, "archive.bannerResult")}: ${finalPosts.length}${unit}`;
      const subText = descParts.length > 0 ? `${descParts.join(" · ")} (${countLabel})` : countLabel;

      dynamicRoot.appendChild(
        el("div", { className: "category-banner" }, [
          el("div", { className: "banner-header" }, [
            el("h2", { className: "section-title", text: titleParts.join(" · ") || t(lang, "archive.title") }),
            el("button", {
              type: "button",
              className: "text-link-btn",
              text: t(lang, "archive.resetFilters"),
              onClick: resetAllFilters,
            }),
          ]),
          el("p", { style: "margin: 0;", text: subText }),
        ])
      );
    }

    if (finalPosts.length > 0) {
      dynamicRoot.appendChild(
        el(
          "div",
          { className: "card-grid" },
          finalPosts.map((post) =>
            createPostCard({
              post,
              lang,
              categoryMap,
              memberMap,
              onOpenPost: (postId) => navigate({ page: "archive", post: postId }),
            })
          )
        )
      );
    } else {
      dynamicRoot.appendChild(
        createEmptyBox(
          isFiltered ? t(lang, "archive.emptyFiltered") : t(lang, "home.empty"),
          isFiltered
            ? el("button", {
                type: "button",
                className: "control-btn",
                text: t(lang, "archive.resetFilters"),
                onClick: resetAllFilters,
              })
            : null
        )
      );
    }
  }

  searchInput.addEventListener("input", () => {
    currentQuery = searchInput.value;
    clearBtn.style.display = currentQuery ? "" : "none";
    navigate({ q: currentQuery }, { replace: true, skipRender: true });
    updateDynamicRegions();
  });

  updateDynamicRegions();
  return frag;
}

/**
 * 아카이브 본문 리더 모드 (Detail Mode)
 */
function renderArchiveDetailMode({ lang, postId, posts, categoryMap, memberMap, navigate }) {
  const frag = document.createDocumentFragment();
  const readerWrap = el("article", { className: "article-reader" });

  const backBtn = el("button", {
    type: "button",
    className: "back-btn",
    text: t(lang, "archive.backToList"),
    onClick: () => navigate({ page: "archive", post: "" }),
  });
  readerWrap.appendChild(backBtn);

  const post = posts.find((p) => p.id === postId);
  if (!post) {
    readerWrap.appendChild(createEmptyBox(t(lang, "archive.notFound")));
    frag.appendChild(readerWrap);
    return frag;
  }

  const category = categoryMap.get(post.categoryId);
  const categoryName = category ? pickLocalized(category, "name", lang) : post.categoryId;
  const title = pickLocalized(post, "title", lang);
  const summary = pickLocalized(post, "summary", lang);
  const { markdown, contentLang, isFallbackKo } = pickPostBody(post, lang);

  const authorNodes = [];
  (post.authorIds || []).forEach((/** @type {string} */ aid, /** @type {number} */ idx) => {
    if (idx > 0) {
      authorNodes.push(el("span", { text: "·", "aria-hidden": "true" }));
    }
    const member = memberMap.get(aid);
    const authorName = member ? pickLocalized(member, "name", lang) : aid;
    const authorAffil = member ? pickLocalized(member, "affiliation", lang) : "";

    authorNodes.push(
      el("span", {}, [
        el("button", {
          type: "button",
          className: "meta-author-link",
          text: authorName,
          onClick: () =>
            navigate({ page: "archive", author: aid, category: "all", post: "", q: "" }),
        }),
        authorAffil ? el("span", { className: "meta-author-affil", text: ` (${authorAffil})` }) : null,
      ])
    );
  });

  const header = el("header", { className: "article-header" }, [
    el("div", { className: "card-meta" }, [
      el("span", { className: "badge", text: categoryName }),
      el("time", { datetime: post.date, text: post.date }),
      el("span", { text: "·", "aria-hidden": "true" }),
      el("span", { className: "meta-author-group" }, authorNodes),
      post.progressStatus
        ? el("span", {
            className: "tag",
            text: formatProgressStatus(post.progressStatus, lang),
          })
        : null,
    ]),
    el("h1", { className: "article-title", text: title }),
    el("p", { className: "card-summary", text: summary, style: "margin-bottom: 0.5rem;" }),
    Array.isArray(post.tags) && post.tags.length > 0
      ? el(
          "div",
          { className: "tag-list", style: "margin-bottom: 0;" },
          post.tags.map((/** @type {string} */ tag) => el("span", { className: "tag", text: `#${tag}` }))
        )
      : null,
    isFallbackKo
      ? el("div", {
          className: "untranslated-banner",
          role: "status",
          text: t(lang, "archive.untranslatedNotice"),
        })
      : null,
  ]);
  readerWrap.appendChild(header);

  const { container } = renderMarkdown(markdown, { lang: contentLang });
  readerWrap.appendChild(container);

  if (Array.isArray(post.references) && post.references.length > 0) {
    const refItems = post.references.map((/** @type {any} */ ref) => {
      const prefixParts = [];
      if (ref.author) prefixParts.push(ref.author);
      if (ref.year) prefixParts.push(`(${ref.year})`);
      const prefix = prefixParts.length > 0 ? `${prefixParts.join(" ")}. ` : "";

      const externalHref = ref.doi
        ? `https://doi.org/${encodeURIComponent(ref.doi).replace(/%2F/gi, "/")}`
        : ref.url && /^https?:\/\//i.test(ref.url)
        ? ref.url
        : "";
      const externalLabel = ref.doi ? `DOI: ${ref.doi}` : ref.url ? "Link" : "";

      return el("li", {}, [
        prefix ? el("span", { text: prefix }) : null,
        el("strong", { text: ref.title }),
        externalHref
          ? el("a", {
              className: "reference-link",
              href: externalHref,
              target: "_blank",
              rel: "noopener noreferrer",
              text: `[${externalLabel}]`,
            })
          : null,
        ref.note ? el("span", { className: "reference-note", text: `— ${ref.note}` }) : null,
      ]);
    });

    readerWrap.appendChild(
      el("section", { className: "references-section" }, [
        el("h2", { className: "references-title", text: t(lang, "archive.references") }),
        el("ol", { className: "references-list" }, refItems),
      ])
    );
  }

  frag.appendChild(readerWrap);
  return frag;
}

/**
 * 아카이브 통합 진입점 (state.post 유무에 따라 List / Detail 분기)
 * @param {any} ctx
 */
export function renderArchiveView(ctx) {
  if (ctx.state.post) {
    return renderArchiveDetailMode({
      lang: ctx.lang,
      postId: ctx.state.post,
      posts: ctx.posts,
      categoryMap: ctx.categoryMap,
      memberMap: ctx.memberMap,
      navigate: ctx.navigate,
    });
  }
  return renderArchiveListMode(ctx);
}
