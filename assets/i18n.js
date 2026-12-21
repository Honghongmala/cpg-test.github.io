// @ts-check
/**
 * 중부경(CPG) 한·영 다국어 사전 및 데이터 폴백(Fallback) 유틸리티
 */

/** @typedef {"ko" | "en"} LangCode */

const DICT = Object.freeze({
  ko: {
    "brand.title": "중부경",
    "brand.aria": "중부경 홈으로 이동",
    "nav.menuAria": "주요 메뉴",
    "nav.home": "홈",
    "nav.about": "소개",
    "nav.members": "멤버",
    "nav.archive": "기고글",
    "ctrl.langBtn": "EN",
    "ctrl.langAria": "영어로 전환 (Switch to English)",
    "ctrl.themeDark": "Dark",
    "ctrl.themeLight": "Light",
    "ctrl.themeToDarkAria": "다크 모드로 전환",
    "ctrl.themeToLightAria": "라이트 모드로 전환",
    "footer.title": "중부경 · ChungPuGyeong (CPG)",
    "footer.copy": "독립 연구자들의 공동 지식 아카이브 및 학술 에디토리얼 저널",

    // Home
    "home.eyebrow": "CHUNGPUGYEONG · ACADEMIC ARCHIVE",
    "home.title": "탐구의 궤적을 기록하는 공동 지식 아카이브",
    "home.lead":
      "수학, 물리·과학, 기술·전자, 야구 분석과 비평적 에세이를 엄밀한 기준으로 아카이빙합니다.",
    "home.featured": "주요 기고글",
    "home.latest": "최신 기고글",
    "home.viewAll": "전체 아카이브 보기 →",
    "home.empty": "아직 공개된 기고글이 없습니다.",

    // About
    "about.eyebrow": "ABOUT CHUNGPUGYEONG",
    "about.title": "엄밀한 추론과 학제 간 사유를 기록합니다",
    "about.lead":
      "중부경(CPG)은 서로 다른 전공 배경을 지닌 세 명의 연구자가 유도 과정, 시스템 분석, 데이터 비평을 장기 보존 가능한 형태로 축적하는 학술 에디토리얼 아카이브입니다.",
    "about.principlesSection": "3대 운영 원칙",
    "about.p1.title": "근거 중심의 서술",
    "about.p1.desc":
      "결론만 요약하지 않고 수식 유도, 전제 조건, 데이터 출처와 오차 한계를 검증 가능한 형태로 투명하게 남깁니다.",
    "about.p2.title": "학제 간 연결",
    "about.p2.desc":
      "수리·물리학, 전자·컴퓨팅 공학, 공공정책과 세이버메트릭스 비평을 교차하며 단일 분과에 갇히지 않는 시각을 지향합니다.",
    "about.p3.title": "모듈형 아카이빙",
    "about.p3.desc":
      "단발성 포스트에 그치지 않고 탐구 진행 상태와 참고문헌을 체계적으로 관리하여 지속 확장 가능한 지식 기반을 구축합니다.",
    "about.categoriesSection": "탐구 영역 체계",
    "about.categoryAction": "기고글 보기 →",

    // Members
    "members.eyebrow": "MEMBERS & EDITORIAL BOARD",
    "members.title": "필진 및 공동 발행 주체",
    "members.lead":
      "중부경의 모든 원고는 개인 필진의 단독·공동 집필 또는 중부경 편집위원회의 공식 공동 연구 명의로 발행됩니다.",
    "members.individualSection": "개인 필진",
    "members.orgSection": "단체 명의 발행",
    "members.recentPosts": "최근 기고글",
    "members.viewAuthorPosts": "모아보기 →",
    "members.noPosts": "아직 발행된 기고글이 없습니다.",

    // Archive List & Reader
    "archive.eyebrow": "ARCHIVE",
    "archive.title": "기고글 아카이브",
    "archive.searchPlaceholder": "제목, 요약, 본문, 태그, 필진, 참고문헌 한·영 통합 검색...",
    "archive.searchAria": "기고글 통합 검색",
    "archive.clearSearch": "검색어 지우기",
    "archive.filterCategory": "CATEGORY · 분야",
    "archive.filterAuthor": "AUTHOR · 작성자",
    "archive.allCategories": "전체",
    "archive.allAuthors": "전체 필진",
    "archive.orgHint": "단체",
    "archive.resetFilters": "필터 초기화",
    "archive.bannerResult": "조건에 맞는 기고글",
    "archive.countUnit": "편",
    "archive.emptyFiltered": "선택한 필터나 검색어와 일치하는 기고글이 없습니다.",
    "archive.backToList": "← 목록으로 돌아가기",
    "archive.untranslatedNotice":
      "이 원고는 아직 영문본이 작성되지 않아 한국어 원문으로 표시됩니다.",
    "archive.references": "참고문헌 (References)",
    "archive.notFound": "요청하신 기고글을 찾을 수 없거나 비공개 상태입니다.",

    // Progress Status
    "progress.planned": "기획",
    "progress.in_progress": "탐구 진행 중",
    "progress.done": "완결",
    "progress.archived": "보존본",

    // Errors & Loading
    "app.loading": "아카이브 데이터를 불러오는 중입니다...",
    "app.loadError": "데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.",
  },

  en: {
    "brand.title": "ChungPuGyeong",
    "brand.aria": "Go to ChungPuGyeong Home",
    "nav.menuAria": "Primary Navigation",
    "nav.home": "Home",
    "nav.about": "About",
    "nav.members": "Members",
    "nav.archive": "Archive",
    "ctrl.langBtn": "KO",
    "ctrl.langAria": "한국어로 전환 (Switch to Korean)",
    "ctrl.themeDark": "Dark",
    "ctrl.themeLight": "Light",
    "ctrl.themeToDarkAria": "Switch to dark mode",
    "ctrl.themeToLightAria": "Switch to light mode",
    "footer.title": "중부경 · ChungPuGyeong (CPG)",
    "footer.copy": "Joint Academic Archive & Editorial Journal by Independent Researchers",

    // Home
    "home.eyebrow": "CHUNGPUGYEONG · ACADEMIC ARCHIVE",
    "home.title": "A Joint Knowledge Archive Tracing Rigorous Inquiry",
    "home.lead":
      "Archiving mathematics, physics & science, tech & electronics, baseball analytics, and critical essays with rigorous standards.",
    "home.featured": "Featured Articles",
    "home.latest": "Latest Articles",
    "home.viewAll": "View Full Archive →",
    "home.empty": "No published articles are available yet.",

    // About
    "about.eyebrow": "ABOUT CHUNGPUGYEONG",
    "about.title": "Documenting Rigorous Derivations and Interdisciplinary Thought",
    "about.lead":
      "ChungPuGyeong (CPG) is an academic editorial archive founded by three researchers from distinct disciplines to preserve derivations, system analyses, and data-driven critiques.",
    "about.principlesSection": "Core Editorial Principles",
    "about.p1.title": "Evidence-Driven Exposition",
    "about.p1.desc":
      "Rather than stating conclusions alone, we document full derivations, assumptions, data sources, and error bounds transparently.",
    "about.p2.title": "Interdisciplinary Synthesis",
    "about.p2.desc":
      "Bridging mathematical physics, electronic & computing systems, public policy, and sabermetrics beyond disciplinary silos.",
    "about.p3.title": "Modular Archiving",
    "about.p3.desc":
      "Managing research progress stages and structured references to build an enduring, cumulative knowledge base.",
    "about.categoriesSection": "Research Domains",
    "about.categoryAction": "Browse Articles →",

    // Members
    "members.eyebrow": "MEMBERS & EDITORIAL BOARD",
    "members.title": "Contributors & Joint Publishing Body",
    "members.lead":
      "Articles in CPG are published either by individual/joint contributors or under the official collective authorship of the CPG Editorial Board.",
    "members.individualSection": "Individual Contributors",
    "members.orgSection": "Collective Publishing Body",
    "members.recentPosts": "Recent Articles",
    "members.viewAuthorPosts": "View all →",
    "members.noPosts": "No published articles yet.",

    // Archive List & Reader
    "archive.eyebrow": "ARCHIVE",
    "archive.title": "Article Archive",
    "archive.searchPlaceholder":
      "Cross-search titles, summaries, full text, tags, authors, references (KO/EN)...",
    "archive.searchAria": "Search articles",
    "archive.clearSearch": "Clear search",
    "archive.filterCategory": "CATEGORY",
    "archive.filterAuthor": "AUTHOR",
    "archive.allCategories": "All",
    "archive.allAuthors": "All Contributors",
    "archive.orgHint": "Board",
    "archive.resetFilters": "Reset filters",
    "archive.bannerResult": "Matching articles",
    "archive.countUnit": "",
    "archive.emptyFiltered": "No articles match the selected filters or search query.",
    "archive.backToList": "← Back to Archive",
    "archive.untranslatedNotice":
      "An English translation is not yet available for this article. Showing the original Korean manuscript.",
    "archive.references": "References",
    "archive.notFound": "The requested article could not be found or is not public.",

    // Progress Status
    "progress.planned": "Planned",
    "progress.in_progress": "In Progress",
    "progress.done": "Completed",
    "progress.archived": "Archived",

    // Errors & Loading
    "app.loading": "Loading archive data...",
    "app.loadError": "Failed to load archive data. Please refresh the page.",
  },
});

/**
 * UI 문자열 조회
 * @param {LangCode} lang
 * @param {keyof typeof DICT["ko"]} key
 * @returns {string}
 */
export function t(lang, key) {
  const table = DICT[lang] || DICT.ko;
  return table[key] ?? DICT.ko[key] ?? String(key);
}

/**
 * 객체의 한·영 필드 조회 (영문 비어 있을 시 한국어로 자동 폴백)
 * @param {Record<string, any>} item
 * @param {string} baseKey
 * @param {LangCode} lang
 * @returns {string}
 */
export function pickLocalized(item, baseKey, lang) {
  if (!item) return "";
  const koVal = typeof item[`${baseKey}Ko`] === "string" ? item[`${baseKey}Ko`].trim() : "";
  const enVal = typeof item[`${baseKey}En`] === "string" ? item[`${baseKey}En`].trim() : "";
  if (lang === "en") {
    return enVal || koVal;
  }
  return koVal || enVal;
}

/**
 * 배열형 한·영 필드 조회 (interestsKo / interestsEn 등)
 * @param {Record<string, any>} item
 * @param {string} baseKey
 * @param {LangCode} lang
 * @returns {string[]}
 */
export function pickLocalizedArray(item, baseKey, lang) {
  if (!item) return [];
  const koArr = Array.isArray(item[`${baseKey}Ko`]) ? item[`${baseKey}Ko`] : [];
  const enArr = Array.isArray(item[`${baseKey}En`]) ? item[`${baseKey}En`] : [];
  if (lang === "en") {
    return enArr.length > 0 ? enArr : koArr;
  }
  return koArr.length > 0 ? koArr : enArr;
}

/**
 * 원고 본문 마크다운 및 폴백 상태 조회
 * @param {{ bodyMdKo?: string, bodyMdEn?: string }} post
 * @param {LangCode} lang
 * @returns {{ markdown: string, contentLang: LangCode, isFallbackKo: boolean }}
 */
export function pickPostBody(post, lang) {
  const koMd = typeof post.bodyMdKo === "string" ? post.bodyMdKo : "";
  const enMd = typeof post.bodyMdEn === "string" ? post.bodyMdEn : "";

  if (lang === "en") {
    if (enMd.trim().length > 0) {
      return { markdown: enMd, contentLang: "en", isFallbackKo: false };
    }
    return { markdown: koMd, contentLang: "ko", isFallbackKo: true };
  }
  return { markdown: koMd, contentLang: "ko", isFallbackKo: false };
}
