// @ts-check
import { t, pickLocalized } from "../i18n.js";
import { el, createEmptyBox, createAuthorLinks, formatProjectStatus } from "../components.js";

/**
 * 프로젝트 글의 상태 정규화 (projectStatus 우선, 없으면 progressStatus 매핑)
 * @param {any} post
 * @returns {string}
 */
function resolvePostProjectStatus(post) {
  if (post.projectStatus) return post.projectStatus;
  if (post.progressStatus === "planned") return "Planning";
  if (post.progressStatus === "done") return "Completed";
  return "In Progress";
}

/**
 * 프로젝트 페이지 (#/projects) — 집필 스튜디오 프로젝트 글 + 기존 정적 프로젝트 목록 통합
 * @param {any} ctx
 * @param {string} selectedStatus
 */
export function renderProjectsView({ lang, projects, posts, memberMap }, selectedStatus) {
  const active = selectedStatus || "all";
  const statuses = ["all", "Planning", "In Progress", "Completed"];

  const postProjects = (posts || [])
    .filter((p) => p.postType === "project")
    .map((p) => ({
      isPost: true,
      post: p,
      status: resolvePostProjectStatus(p),
    }));

  const staticProjects = (projects || [])
    .filter((p) => p.status !== "Archived")
    .map((p) => ({
      isPost: false,
      project: p,
      status: p.status || "Planning",
    }));

  const combined = [...postProjects, ...staticProjects];
  const filtered = active === "all" ? combined : combined.filter((item) => item.status === active);

  const frag = document.createDocumentFragment();
  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("div", { className: "section-head" }, [
        el("div", {}, [
          el("div", { className: "eyebrow", text: "Projects & Activities" }),
          el("h1", { className: "page-h1", text: t(lang, "projects.title") }),
        ]),
        el("span", { className: "section-note", text: t(lang, "projects.note") }),
      ]),
      el(
        "div",
        { className: "filter-bar" },
        statuses.map((s) =>
          el("a", {
            className: active === s ? "filter-btn active" : "filter-btn",
            href: s === "all" ? "#/projects" : `#/projects?status=${encodeURIComponent(s)}`,
            text: s === "all" ? t(lang, "projects.all") : formatProjectStatus(s, lang),
          })
        )
      ),
      el(
        "div",
        {},
        filtered.length > 0
          ? filtered.map((item) => {
              if (item.isPost) {
                const p = item.post;
                const slug = p.slug || p.id;
                return el("article", { className: "project-row" }, [
                  el("div", {}, [
                    el("h2", { className: "project-title" }, [
                      el("a", {
                        href: `#/posts/${encodeURIComponent(slug)}`,
                        text: pickLocalized(p, "title", lang),
                      }),
                    ]),
                    el("p", { text: pickLocalized(p, "summary", lang) }),
                    el("div", { className: "meta", style: "margin-top:8px;" }, [
                      `${p.date} · `,
                      createAuthorLinks(p.authorIds, memberMap, lang),
                    ]),
                  ]),
                  el("span", { className: "status-badge", text: formatProjectStatus(item.status, lang) }),
                ]);
              }

              const p = item.project;
              const noteText = pickLocalized(p, "note", lang);
              return el("article", { className: "project-row" }, [
                el("div", {}, [
                  el("h2", { className: "project-title", text: pickLocalized(p, "title", lang) }),
                  el("p", { text: pickLocalized(p, "description", lang) }),
                  noteText ? el("div", { className: "meta", style: "margin-top:8px;", text: noteText }) : null,
                ]),
                el("span", { className: "status-badge", text: formatProjectStatus(item.status, lang) }),
              ]);
            })
          : [createEmptyBox(t(lang, "projects.empty"))]
      ),
    ])
  );
  return frag;
}
