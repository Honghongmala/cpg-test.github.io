// @ts-check
import { t, pickLocalized, pickLocalizedArray } from "../i18n.js";
import { el, createSectionHeader } from "../components.js";

/**
 * 개별 필진 또는 단체 카드 생성
 * @param {Object} params
 * @param {any} params.member
 * @param {"ko" | "en"} params.lang
 * @param {any[]} params.posts
 * @param {(patch: Record<string, any>) => void} params.navigate
 * @returns {HTMLElement}
 */
function createMemberCard({ member, lang, posts, navigate }) {
  const name = pickLocalized(member, "name", lang);
  const affil = pickLocalized(member, "affiliation", lang);
  const role = pickLocalized(member, "role", lang);
  const bio = pickLocalized(member, "bio", lang);
  const interests = pickLocalizedArray(member, "interests", lang);

  const authoredPosts = posts.filter(
    (p) => Array.isArray(p.authorIds) && p.authorIds.includes(member.id)
  );
  const recentPosts = authoredPosts.slice(0, 3);

  return el("article", { className: "card" }, [
    el("div", {}, [
      el("div", { className: "member-header" }, [
        el("div", { className: "monogram", "aria-hidden": "true", text: member.monogram }),
        el("div", {}, [
          el("h3", { className: "member-name", text: name }),
          el("p", { className: "member-affil", text: affil }),
        ]),
      ]),
      el("p", { className: "member-role", text: role }),
      el("p", { className: "member-bio", text: bio }),
      interests.length > 0
        ? el(
            "div",
            { className: "tag-list" },
            interests.map((tag) => el("span", { className: "tag", text: tag }))
          )
        : null,
    ]),

    el("div", { className: "member-posts-box" }, [
      el("div", { className: "member-posts-header" }, [
        el("span", {
          className: "member-posts-label",
          text: `${t(lang, "members.recentPosts")} (${authoredPosts.length})`,
        }),
        el("button", {
          type: "button",
          className: "text-link-btn",
          text: t(lang, "members.viewAuthorPosts"),
          onClick: () =>
            navigate({ page: "archive", author: member.id, category: "all", post: "", q: "" }),
        }),
      ]),
      recentPosts.length > 0
        ? el(
            "ul",
            { className: "member-post-list" },
            recentPosts.map((p) =>
              el("li", {}, [
                el("button", {
                  type: "button",
                  className: "member-post-link",
                  text: pickLocalized(p, "title", lang),
                  onClick: () => navigate({ page: "archive", post: p.id }),
                }),
              ])
            )
          )
        : el("p", { className: "member-post-empty", text: t(lang, "members.noPosts") }),
    ]),
  ]);
}

/**
 * 멤버 화면 렌더링 (개인 필진 그리드 + 단체 명의 발행 스택)
 * @param {Object} ctx
 * @param {"ko" | "en"} ctx.lang
 * @param {any[]} ctx.members
 * @param {any[]} ctx.posts
 * @param {(patch: Record<string, any>) => void} ctx.navigate
 * @returns {DocumentFragment}
 */
export function renderMembersView({ lang, members, posts, navigate }) {
  const frag = document.createDocumentFragment();

  const activeMembers = members
    .filter((m) => m.active !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

  const individuals = activeMembers.filter((m) => m.type === "individual");
  const organizations = activeMembers.filter((m) => m.type === "organization");

  frag.appendChild(
    el("section", {}, [
      el("p", { className: "eyebrow", text: t(lang, "members.eyebrow") }),
      el("h1", { className: "page-title", text: t(lang, "members.title") }),
      el("p", { className: "page-lead", text: t(lang, "members.lead") }),
    ])
  );

  frag.appendChild(
    el("section", {}, [
      createSectionHeader(t(lang, "members.individualSection")),
      el(
        "div",
        { className: "card-grid" },
        individuals.map((member) => createMemberCard({ member, lang, posts, navigate }))
      ),
    ])
  );

  if (organizations.length > 0) {
    frag.appendChild(
      el("section", {}, [
        createSectionHeader(t(lang, "members.orgSection")),
        el(
          "div",
          { className: "org-stack" },
          organizations.map((member) => createMemberCard({ member, lang, posts, navigate }))
        ),
      ])
    );
  }

  return frag;
}
