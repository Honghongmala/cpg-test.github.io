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

  const primaryAffiliation = pickLocalized(member, "affiliation", lang);
  const normalizedPrimary = primaryAffiliation.trim().toLowerCase();
  const currentAffiliations = Array.isArray(member.affiliations)
    ? member.affiliations.filter((/** @type {any} */ item) => {
        if (!item || item.current !== true) return false;
        const orgText = pickLocalized(item, "org", lang).trim().toLowerCase();
        return !(normalizedPrimary && orgText === normalizedPrimary);
      })
    : [];

  // 대표 소속 + 추가 현재 소속 1개까지는 카드에 표시, 2개 이상이면 대표 소속만 표시
  const secondaryAffiliation =
    currentAffiliations.length === 1
      ? [
          pickLocalized(currentAffiliations[0], "org", lang),
          pickLocalized(currentAffiliations[0], "position", lang),
        ]
          .filter(Boolean)
          .join(" · ")
      : "";

  return el("article", { className: "member-card" }, [
    el("div", {}, [
      el("div", { className: "member-card-top" }, [
        el("div", { className: "member-monogram", "aria-hidden": "true", text: member.monogram }),
        el("span", { className: "member-count-badge", text: countLabel }),
      ]),
      el("div", { className: "tag", text: pickLocalized(member, "role", lang) }),
      el("h2", {}, [el("a", { href, text: pickLocalized(member, "name", lang) })]),
      el("div", { className: "member-affiliation", text: primaryAffiliation }),
      secondaryAffiliation
        ? el("div", { className: "member-affiliation-sub", text: secondaryAffiliation })
        : null,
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
 * 상세 프로필 CV 섹션 공통 래퍼
 * @param {string} headingId
 * @param {string} eyebrow
 * @param {string} title
 * @param {HTMLElement[]} rows
 */
function buildCvSection(headingId, eyebrow, title, rows) {
  return el("section", { className: "member-cv-section", "aria-labelledby": headingId }, [
    el("div", { className: "section-head" }, [
      el("div", {}, [
        el("div", { className: "eyebrow", text: eyebrow }),
        el("h2", { id: headingId, text: title }),
      ]),
    ]),
    el("div", { className: "cv-list" }, rows),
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
 * 멤버 상세 프로필, 약력 및 기고글 내역 (#/members/:id)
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

  // 외부 프로필 링크 (안전한 http/https/mailto만 렌더링)
  const links = Array.isArray(member.links)
    ? member.links.filter(
        (/** @type {any} */ item) =>
          item &&
          typeof item.url === "string" &&
          /^(https?:\/\/|mailto:)/i.test(item.url) &&
          typeof item.label === "string" &&
          item.label.length > 0
      )
    : [];

  // 상세 약력 섹션 (소속·연구실 / 학력 / 수상 내역)
  /** @type {HTMLElement[]} */
  const cvSections = [];

  const affiliations = Array.isArray(member.affiliations) ? member.affiliations : [];
  if (affiliations.length > 0) {
    const rows = affiliations.map((/** @type {any} */ item) => {
      const periodText = pickLocalized(item, "period", lang);
      const orgText = pickLocalized(item, "org", lang);
      const positionText = pickLocalized(item, "position", lang);
      return el("div", { className: "cv-row" }, [
        el("div", { className: "cv-period", text: periodText }),
        el("div", { className: "cv-main" }, [
          el("div", { className: "cv-title-line" }, [
            el("span", { className: "cv-title", text: orgText || positionText }),
            item.current
              ? el("span", { className: "cv-badge", text: lang === "ko" ? "현재" : "Current" })
              : null,
          ]),
          orgText && positionText ? el("div", { className: "cv-sub", text: positionText }) : null,
        ]),
      ]);
    });
    cvSections.push(
      buildCvSection(
        "cv-affiliations-heading",
        "Affiliations & Labs",
        lang === "ko" ? "소속 및 연구실" : "Affiliations & Labs",
        rows
      )
    );
  }

  const education = Array.isArray(member.education) ? member.education : [];
  if (education.length > 0) {
    const rows = education.map((/** @type {any} */ item) => {
      const periodText = pickLocalized(item, "period", lang);
      const instText = pickLocalized(item, "institution", lang);
      const progText = pickLocalized(item, "program", lang);
      return el("div", { className: "cv-row" }, [
        el("div", { className: "cv-period", text: periodText }),
        el("div", { className: "cv-main" }, [
          el("div", { className: "cv-title-line" }, [
            el("span", { className: "cv-title", text: instText || progText }),
          ]),
          instText && progText ? el("div", { className: "cv-sub", text: progText }) : null,
        ]),
      ]);
    });
    cvSections.push(
      buildCvSection("cv-education-heading", "Education", lang === "ko" ? "학력" : "Education", rows)
    );
  }

  const awards = Array.isArray(member.awards) ? member.awards : [];
  if (awards.length > 0) {
    const rows = awards.map((/** @type {any} */ item) => {
      const dateText = typeof item.date === "string" ? item.date : "";
      const titleText = pickLocalized(item, "title", lang);
      const issuerText = pickLocalized(item, "issuer", lang);
      return el("div", { className: "cv-row" }, [
        el("div", { className: "cv-period", text: dateText }),
        el("div", { className: "cv-main" }, [
          el("div", { className: "cv-title-line" }, [
            el("span", { className: "cv-title", text: titleText }),
          ]),
          issuerText ? el("div", { className: "cv-sub", text: issuerText }) : null,
        ]),
      ]);
    });
    cvSections.push(
      buildCvSection(
        "cv-awards-heading",
        "Honors & Awards",
        lang === "ko" ? "수상 내역" : "Honors & Awards",
        rows
      )
    );
  }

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
          links.length > 0
            ? el(
                "div",
                { className: "member-profile-links" },
                links.map((/** @type {any} */ link) => {
                  const isExternal = /^https?:\/\//i.test(link.url);
                  return el("a", {
                    className: "member-ext-link",
                    href: link.url,
                    ...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {}),
                    text: isExternal ? `${link.label} ↗` : link.label,
                  });
                })
              )
            : null,
        ]),
      ]),
      ...(cvSections.length > 0 ? [el("div", { className: "member-cv-wrap" }, cvSections)] : []),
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
