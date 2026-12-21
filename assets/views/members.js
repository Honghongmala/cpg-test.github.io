// @ts-check
import { t, pickLocalized, pickLocalizedArray } from "../i18n.js";
import { el, createArticleRow, createEmptyBox } from "../components.js";

/**
 * @param {any} member
 * @param {"ko" | "en"} lang
 * @param {any[]} posts
 */
function buildMemberCard(member, lang, posts) {
  const count = posts.filter((p) => Array.isArray(p.authorIds) && p.authorIds.includes(member.id)).length;
  const countLabel =
    lang === "ko" ? `기고 ${count}편` : `${count} ${count === 1 ? "Article" : "Articles"}`;
  const tags = pickLocalizedArray(member, "interests", lang);
  const href = `#/members/${encodeURIComponent(member.id)}`;

  return el("article", { className: "member-card" }, [
    el("div", {}, [
      el("div", { className: "member-card-top" }, [
        el("div", { className: "member-monogram", "aria-hidden": "true", text: member.monogram }),
        el("span", { className: "member-count-badge", text: countLabel }),
      ]),
      el("div", { className: "tag", text: pickLocalized(member, "role", lang) }),
      el("h2", {}, [el("a", { href, text: pickLocalized(member, "name", lang) })]),
      el("div", { className: "member-affiliation", text: pickLocalized(member, "affiliation", lang) }),
      el("p", { className: "member-bio", text: pickLocalized(member, "bio", lang) }),
    ]),
    el("div", {}, [
      el(
        "div",
        { className: "member-tags" },
        tags.map((tag) => el("span", { className: "member-tag", text: tag }))
      ),
      el("a", { className: "text-link", href, text: t(lang, "members.viewProfile") }),
    ]),
  ]);
}

/**
 * 멤버 목록 렌더링 (개인 3열 그리드 + cpg-studio 단체 발행 주체 존재 시 하단 표시)
 * @param {any} ctx
 * @returns {DocumentFragment}
 */
export function renderMembersView({ lang, members, posts }) {
  const frag = document.createDocumentFragment();
  const activeMembers = members
    .filter((m) => m.active !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

  const individuals = activeMembers.filter((m) => m.type !== "organization");
  const organizations = activeMembers.filter((m) => m.type === "organization");

  const children = [
    el("div", { className: "section-head" }, [
      el("div", {}, [
        el("div", { className: "eyebrow", text: "Members & Contributors" }),
        el("h1", { className: "page-h1", text: t(lang, "members.title") }),
      ]),
      el("span", { className: "section-note", text: t(lang, "members.note") }),
    ]),
    el(
      "div",
      { className: "members-grid" },
      individuals.map((m) => buildMemberCard(m, lang, posts))
    ),
  ];

  if (organizations.length > 0) {
    children.push(
      el("section", { style: "margin-top: 44px;" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "Collective Publishing Body" }),
            el("h2", { text: t(lang, "members.orgSection") }),
          ]),
        ]),
        el(
          "div",
          { className: "org-stack" },
          organizations.map((m) => buildMemberCard(m, lang, posts))
        ),
      ])
    );
  }

  frag.appendChild(el("main", { className: "wrap" }, children));
  return frag;
}

/**
 * 멤버 상세 프로필 및 기고글 내역 (#/members/:id)
 * @param {any} ctx
 * @param {string} memberId
 * @returns {DocumentFragment}
 */
export function renderMemberDetailView({ lang, memberMap, categoryMap, posts }, memberId) {
  const frag = document.createDocumentFragment();
  const member = memberMap.get(memberId);

  if (!member) {
    frag.appendChild(
      el("main", { className: "wrap" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "404 · Not Found" }),
            el("h1", { className: "page-h1", text: t(lang, "members.notFound") }),
          ]),
        ]),
        el("a", { className: "text-link", href: "#/members", text: t(lang, "members.returnList") }),
      ])
    );
    return frag;
  }

  const authoredPosts = posts.filter((p) => Array.isArray(p.authorIds) && p.authorIds.includes(member.id));
  const countText =
    lang === "ko"
      ? `총 ${authoredPosts.length}편의 기고글`
      : `${authoredPosts.length} Authored ${authoredPosts.length === 1 ? "Article" : "Articles"}`;
  const tags = pickLocalizedArray(member, "interests", lang);

  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("a", { className: "back-btn", href: "#/members", text: t(lang, "members.backList") }),
      el("section", { className: "member-profile-box", "aria-labelledby": "member-name-heading" }, [
        el("div", { className: "member-monogram-lg", "aria-hidden": "true", text: member.monogram }),
        el("div", {}, [
          el("div", { className: "tag", text: pickLocalized(member, "role", lang) }),
          el("h1", { id: "member-name-heading", text: pickLocalized(member, "name", lang) }),
          el("div", { className: "meta", text: pickLocalized(member, "affiliation", lang) }),
          el("p", { className: "member-profile-bio", text: pickLocalized(member, "bio", lang) }),
          el(
            "div",
            { className: "member-tags", style: "margin-bottom: 14px;" },
            tags.map((tag) => el("span", { className: "member-tag", text: tag }))
          ),
          el("div", { className: "member-profile-meta-row" }, [
            el("span", { text: countText }),
            member.email ? el("span", { text: `· ${member.email}` }) : null,
          ]),
        ]),
      ]),
      el("section", { "aria-labelledby": "authored-heading" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "Authored Publications" }),
            el("h2", {
              id: "authored-heading",
              text:
                lang === "ko"
                  ? `${pickLocalized(member, "name", "ko")}의 기고 내역`
                  : `Articles by ${pickLocalized(member, "name", "en")}`,
            }),
          ]),
          el("span", { className: "section-note", text: countText }),
        ]),
        el(
          "div",
          { className: "article-list" },
          authoredPosts.length > 0
            ? authoredPosts.map((p) => createArticleRow(p, lang, categoryMap, memberMap))
            : [createEmptyBox(t(lang, "members.emptyAuthored"))]
        ),
      ]),
    ])
  );

  return frag;
}
