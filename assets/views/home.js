// @ts-check
import { t } from "../i18n.js";
import { el, createPostCard, createSectionHeader, createEmptyBox } from "../components.js";

/**
 * 홈 화면 렌더링 (히어로 + 조건부 주요 기고글 + 최신 기고글 최대 6편)
 * @param {Object} ctx
 * @param {"ko" | "en"} ctx.lang
 * @param {any[]} ctx.posts
 * @param {Map<string, any>} ctx.categoryMap
 * @param {Map<string, any>} ctx.memberMap
 * @param {(patch: Record<string, any>) => void} ctx.navigate
 * @returns {DocumentFragment}
 */
export function renderHomeView({ lang, posts, categoryMap, memberMap, navigate }) {
  const frag = document.createDocumentFragment();

  const openPost = (/** @type {string} */ postId) =>
    navigate({ page: "archive", post: postId });

  const hero = el("section", { className: "hero-section" }, [
    el("p", { className: "eyebrow", text: t(lang, "home.eyebrow") }),
    el("h1", { className: "page-title", text: t(lang, "home.title") }),
    el("p", { className: "page-lead", text: t(lang, "home.lead") }),
  ]);
  frag.appendChild(hero);

  const featuredPosts = posts.filter((p) => p.featured === true);
  if (featuredPosts.length > 0) {
    const featuredSection = el("section", {}, [
      createSectionHeader(t(lang, "home.featured")),
      el(
        "div",
        { className: "card-grid" },
        featuredPosts.map((post) =>
          createPostCard({ post, lang, categoryMap, memberMap, onOpenPost: openPost })
        )
      ),
    ]);
    frag.appendChild(featuredSection);
  }

  const latestPosts = posts.slice(0, 6);
  const latestSection = el("section", {}, [
    createSectionHeader(t(lang, "home.latest"), {
      label: t(lang, "home.viewAll"),
      onClick: () => navigate({ page: "archive", category: "all", author: "all", post: "", q: "" }),
    }),
    latestPosts.length > 0
      ? el(
          "div",
          { className: "card-grid" },
          latestPosts.map((post) =>
            createPostCard({ post, lang, categoryMap, memberMap, onOpenPost: openPost })
          )
        )
      : createEmptyBox(t(lang, "home.empty")),
  ]);
  frag.appendChild(latestSection);

  return frag;
}
