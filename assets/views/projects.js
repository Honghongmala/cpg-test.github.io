// @ts-check
import { t, pickLocalized } from "../i18n.js";
import { el, createEmptyBox } from "../components.js";

/**
 * 프로젝트 페이지 (#/projects)
 * @param {any} ctx
 * @param {string} selectedStatus
 */
export function renderProjectsView({ lang, projects }, selectedStatus) {
  const active = selectedStatus || "all";
  const filtered = active === "all" ? projects : projects.filter((p) => p.status === active);
  const statuses = ["all", "Planning", "In Progress", "Completed", "Archived"];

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
            text: s === "all" ? "All" : s,
          })
        )
      ),
      el(
        "div",
        {},
        filtered.length > 0
          ? filtered.map((p) => {
              const noteText = pickLocalized(p, "note", lang);
              return el("article", { className: "project-row" }, [
                el("div", {}, [
                  el("h2", { className: "project-title", text: pickLocalized(p, "title", lang) }),
                  el("p", { text: pickLocalized(p, "description", lang) }),
                  noteText ? el("div", { className: "meta", style: "margin-top:8px;", text: noteText }) : null,
                ]),
                el("span", { className: "status-badge", text: p.status }),
              ]);
            })
          : [createEmptyBox(t(lang, "projects.empty"))]
      ),
    ])
  );
  return frag;
}
