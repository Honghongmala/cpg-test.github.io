// @ts-check
/**
 * 중부경(CPG) 한·영 다국어 사전 및 구/신 데이터 폴백 유틸리티
 */

/** @typedef {"ko" | "en"} LangCode */

const DICT = Object.freeze({
  ko: {
    "brand.name": "중부경",
    "skip.link": "본문으로 바로가기",
    "search.label": "사이트 전체 검색",
    "search.placeholder": "제목, 작성자, 본문, 요약, 분야, 키워드로 검색합니다…",
    "search.empty": "일치하는 검색 결과가 없습니다.",
    "search.btnLabel": "검색",
    "search.btnTitle": "검색 (Ctrl+K)",
    "lang.switchLabel": "Switch to English",
    "lang.switchTitle": "Switch to English",
    "footer.members": "멤버",
    "footer.playground": "놀이터",
    "footer.archive": "아카이브",
    "footer.contact": "연락처",
    "author.fallback": "중부경",

    "home.eyebrow": "CHUNGPUGYEONG (CPG) · Independent Research Collective & Editorial Archive",
    "home.heroTitle1": "세 사람의 시선으로 탐구하고,",
    "home.heroTitle2": "이해의 과정을 기록합니다.",
    "home.heroCopy": "중부경(ChungPuGyeong, CPG)은 아 그냥 사람이 중앙대, 부산대, 경상국립대 학생이라 그럼 ㅋㅋ",
    "home.linkAbout": "중부경 (CPG) 소개 →",
    "home.linkMembers": "멤버 프로필 보기 →",
    "home.linkPlayground": "놀이터 바로가기 →",
    "home.linkArchive": "전체 아카이브 보기 →",
    "home.featuredTitle": "최근 발행글",
    "home.featuredNote": "새 글이 추가되면 자동으로 업데이트됩니다.",
    "home.readMore": "전문 읽기 ↗",
    "home.viewMore": "글 더 보기 →",
    "home.empty": "아직 발행된 글이 없습니다.",
    "home.fieldsTitle": "주제별 탐색",
    "home.fieldsNote": "각 영역의 독립 페이지로 이동합니다.",

    "about.title": "중부경 (ChungPuGyeong · CPG)에 대하여",
    "about.p1":
      "중부경(ChungPuGyeong, 약칭 CPG)은 서로 다른 지적 호기심을 가진 세 명의 구성원이 함께 운영하는 독립 지식 아카이브이자 에디토리얼 저널입니다. 단일 전공이나 고정된 직함에 얽매이지 않고, 수학과 물리학에서 전자공학, 기술 산업, 야구, 그리고 일상의 관찰까지 폭넓은 주제를 각자의 문법으로 탐구합니다.",
    "about.p2":
      "세 개의 시선이 하나의 기록으로 모이듯, 각 멤버는 고유한 탐구 영역을 맡아 개별 아티클을 기고하면서도 하나의 일관된 편집 기준 아래 지식을 축적합니다. 각 글에는 작성자가 명시되어 있어, 필진별 사고의 궤적과 기고 이력을 함께 따라갈 수 있습니다.",
    "about.p3":
      "완성된 결과물만큼이나 배움과 탐구의 과정—질문, 실험, 실패한 시도, 수정, 그리고 새로운 발견—을 기록하는 데 가치를 둡니다.",
    "about.linkMembers": "세 명의 멤버 프로필 확인하기 ↗",
    "about.linkPlayground": "놀이터(인터랙티브 실험실) 둘러보기 ↗",

    "members.title": "중부경 (CPG) 멤버 프로필",
    "members.note": "각 멤버를 클릭하면 상세 프로필과 기고 글 내역을 볼 수 있습니다.",
    "members.orgSection": "단체 명의 발행",
    "members.viewProfile": "약력 및 기고 글 보기 →",
    "members.notFound": "요청하신 멤버 정보를 찾을 수 없습니다",
    "members.returnList": "멤버 목록으로 돌아가기 ↗",
    "members.backList": "← 전체 멤버 목록으로",
    "members.emptyAuthored": "아직 기고된 글이 없습니다.",

    "playground.title": "중부경 (CPG) 놀이터",
    "playground.note":
      "중부경(CPG) 멤버들이 직접 제작한 인터랙티브 웹 도구와 실험작을 바로 사용해볼 수 있는 공간입니다.",
    "playground.launch": "도구 실행하기 →",
    "playground.newTab": "새 탭 전체화면 ↗",
    "playground.openFullscreen": "새 탭에서 전체화면 열기 ↗",
    "playground.notFound": "요청하신 놀이터 콘텐츠를 찾을 수 없습니다",
    "playground.returnList": "놀이터 목록으로 돌아가기 ↗",
    "playground.backList": "← 놀이터 목록으로",

    "fields.title": "네 가지 탐구 영역",
    "fields.all": "전체",
    "fields.empty": "선택한 분야에 발행된 글이 아직 없습니다.",

    "journal.title": "기술 저널리즘 및 심층 분석",
    "journal.note": "반도체 · 디스플레이 · 모바일 · 컴퓨팅 · AI",
    "journal.all": "전체 유형",
    "journal.type.News": "소식",
    "journal.type.Analysis": "분석",
    "journal.type.Review": "리뷰",
    "journal.type.Insight": "인사이트",
    "journal.empty": "해당 유형의 기술 저널 글이 아직 없습니다.",

    "publications.title": "발행 아카이브",
    "publications.note": "개별 아티클과 정기간행물 합본을 구분하여 열람할 수 있습니다.",
    "publications.tabAll": "전체 발행물",
    "publications.tabIndividual": "개별 아티클",
    "publications.tabEdition": "정기간행물 합본",
    "publications.empty": "해당 분류의 발행물이 아직 없습니다.",
    "publications.resetAuthor": "작성자 필터 해제",

    "projects.title": "프로젝트 및 활동 아카이브",
    "projects.note": "진행 상태별로 분류하여 열람할 수 있습니다.",
    "projects.all": "전체",
    "projects.status.Planning": "기획 중",
    "projects.status.In Progress": "진행 중",
    "projects.status.Completed": "완료",
    "projects.empty": "해당 상태의 프로젝트가 없습니다.",

    "baseball.title": "야구 기록, 규칙 및 데이터 분석",
    "baseball.telemetry":
      "실시간 KBO 경기 스코어, 이닝별 득점, 볼카운트(BSO) 및 주자 상황은 신뢰할 수 있는 외부 데이터 API 또는 서버리스 프록시가 연결될 때만 표시됩니다. 현재는 정적 기록 및 분석 아카이브 모드로 운영됩니다.",
    "baseball.listTitle": "야구 관련 글 및 분석",
    "baseball.empty": "등록된 야구 아티클이 아직 없습니다.",

    "contact.title": "연락 및 공동 편집부 안내",
    "contact.lead":
      "발행된 글에 대한 의견이나 학술적·기술적 교류를 원하시면 아래 공동 연락처 또는 각 멤버 프로필 페이지를 통해 메시지를 남겨주세요.",
    "contact.copy": "이메일 복사",
    "contact.copied": "복사되었습니다 ✓",
    "contact.linkMembers": "멤버별 프로필 및 연락처 확인 ↗",

    "article.notFound": "요청하신 글을 찾을 수 없습니다",
    "article.returnList": "아카이브 목록으로 돌아가기 ↗",
    "article.backList": "← 아카이브 목록으로",
    "article.bylineLink": "작성자 프로필 및 기고 목록 ↗",
    "article.untranslated":
      "As an English version of this manuscript has not yet been prepared, it is presented here in the original Korean.",
    "article.renderError":
      "본문 렌더러(marked, DOMPurify, katex)를 불러오지 못했습니다. index.html의 스크립트 로드를 확인해 주세요.",

    "progress.planned": "기획",
    "progress.in_progress": "탐구 진행 중",
    "progress.done": "완결",
  },
  en: {
    "brand.name": "ChungPuGyeong",
    "skip.link": "Skip to main content",
    "search.label": "Search all articles",
    "search.placeholder": "Search by title, author, body text, summary, field, or keyword…",
    "search.empty": "No matching results found.",
    "search.btnLabel": "Search",
    "search.btnTitle": "Search (Ctrl+K)",
    "lang.switchLabel": "한국어로 전환",
    "lang.switchTitle": "한국어로 전환",
    "footer.members": "Members",
    "footer.playground": "Playground",
    "footer.archive": "Archive",
    "footer.contact": "Contact",
    "author.fallback": "ChungPuGyeong",

    "home.eyebrow": "CHUNGPUGYEONG (CPG) · Independent Research Collective & Editorial Archive",
    "home.heroTitle1": "Exploring across three perspectives,",
    "home.heroTitle2": "and documenting inquiry.",
    "home.heroCopy":
      "ChungPuGyeong (CPG) is just a group of Chung-ang University, Pusan National University and Gyeongsang National University students. lol",
    "home.linkAbout": "About ChungPuGyeong (CPG) →",
    "home.linkMembers": "Meet the 3 Members →",
    "home.linkPlayground": "Explore Playground →",
    "home.linkArchive": "Browse all publications →",
    "home.featuredTitle": "Recent Publications",
    "home.featuredNote": "Automatically updated upon new publication.",
    "home.readMore": "Read full article ↗",
    "home.viewMore": "View more posts →",
    "home.empty": "No articles published yet.",
    "home.fieldsTitle": "Explore by Field",
    "home.fieldsNote": "Navigate to each dedicated section.",

    "about.title": "About ChungPuGyeong (CPG)",
    "about.p1":
      "ChungPuGyeong (abbreviated CPG) is an independent knowledge archive and editorial journal operated by three members with distinct intellectual pursuits. Rather than restricting itself to a single discipline, it explores mathematics, physics, electronics, technology, baseball, and everyday observations.",
    "about.p2":
      "Bringing three distinct perspectives into a unified record, each member contributes independent articles in their domain under a shared editorial standard. Every publication is attributed to its author so readers can follow each member's trajectory of inquiry.",
    "about.p3":
      "We value documenting the process of learning and exploration—questions, experiments, failed approaches, revisions, and discoveries—just as much as finished results.",
    "about.linkMembers": "View the 3 Member Profiles ↗",
    "about.linkPlayground": "Visit Playground ↗",

    "members.title": "ChungPuGyeong (CPG) Members",
    "members.note": "Select a member to view their profile and authored works.",
    "members.orgSection": "Collective Publishing Body",
    "members.viewProfile": "CV & Articles →",
    "members.notFound": "Member Profile Not Found",
    "members.returnList": "Return to Members ↗",
    "members.backList": "← Back to Members",
    "members.emptyAuthored": "No articles authored by this member yet.",

    "playground.title": "ChungPuGyeong (CPG) Playground",
    "playground.note": "Interactive web utilities and experiments built by ChungPuGyeong (CPG) members.",
    "playground.launch": "Launch Tool →",
    "playground.newTab": "New Tab Fullscreen ↗",
    "playground.openFullscreen": "Open Fullscreen in New Tab ↗",
    "playground.notFound": "Playground App Not Found",
    "playground.returnList": "Return to Playground ↗",
    "playground.backList": "← Back to Playground",

    "fields.title": "Four Fields of Interest",
    "fields.all": "All",
    "fields.empty": "No published articles in this field yet.",

    "journal.title": "Technology Journalism & Analysis",
    "journal.note": "Semiconductors · Displays · Mobile · Computing · AI",
    "journal.all": "All Types",
    "journal.type.News": "News",
    "journal.type.Analysis": "Analysis",
    "journal.type.Review": "Review",
    "journal.type.Insight": "Insight",
    "journal.empty": "No journal articles of this type yet.",

    "publications.title": "Published Archive",
    "publications.note": "Browse individual articles and collected journal editions.",
    "publications.tabAll": "All Publications",
    "publications.tabIndividual": "Individual Articles",
    "publications.tabEdition": "Collected Editions",
    "publications.empty": "No publications in this category yet.",
    "publications.resetAuthor": "Clear author filter",

    "projects.title": "Projects & Activities",
    "projects.note": "Filter by current project status.",
    "projects.all": "All",
    "projects.status.Planning": "Planning",
    "projects.status.In Progress": "In Progress",
    "projects.status.Completed": "Completed",
    "projects.empty": "No projects under this status.",

    "baseball.title": "Baseball Records, Rules & Analytics",
    "baseball.telemetry":
      "Live KBO game scores, inning-by-inning linescores, ball-strike-out counts, and base-runner states are displayed only when connected to a verified serverless proxy. Currently running in static archive mode.",
    "baseball.listTitle": "Baseball Writings & Analysis",
    "baseball.empty": "No baseball articles published yet.",

    "contact.title": "Contact & Editorial Board",
    "contact.lead":
      "For feedback on published articles or academic and technical discussions, reach out via our collective email or individual member profiles.",
    "contact.copy": "Copy Email",
    "contact.copied": "Copied ✓",
    "contact.linkMembers": "View Member Profiles ↗",

    "article.notFound": "Article Not Found",
    "article.returnList": "Return to Publications ↗",
    "article.backList": "← Back to Publications",
    "article.bylineLink": "Author profile & posts ↗",
    "article.untranslated":
      "An English translation is not yet available for this article. Showing the original Korean manuscript.",
    "article.renderError":
      "Required rendering libraries (marked, DOMPurify, katex) are not loaded. Check script tags in index.html.",

    "progress.planned": "Planned",
    "progress.in_progress": "In Progress",
    "progress.done": "Completed",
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
 * 객체의 한·영 필드 조회 (flat `nameKo`/`nameEn` 및 nested `name: { ko, en }` 동시 지원)
 * @param {Record<string, any>} item
 * @param {string} baseKey
 * @param {LangCode} lang
 * @returns {string}
 */
export function pickLocalized(item, baseKey, lang) {
  if (!item) return "";
  const nested = item[baseKey];
  const koVal =
    typeof item[`${baseKey}Ko`] === "string"
      ? item[`${baseKey}Ko`].trim()
      : nested && typeof nested === "object" && typeof nested.ko === "string"
      ? nested.ko.trim()
      : "";
  const enVal =
    typeof item[`${baseKey}En`] === "string"
      ? item[`${baseKey}En`].trim()
      : nested && typeof nested === "object" && typeof nested.en === "string"
      ? nested.en.trim()
      : "";
  return lang === "en" ? enVal || koVal : koVal || enVal;
}

/**
 * 배열형 한·영 필드 조회
 * @param {Record<string, any>} item
 * @param {string} baseKey
 * @param {LangCode} lang
 * @returns {string[]}
 */
export function pickLocalizedArray(item, baseKey, lang) {
  if (!item) return [];
  const koArr = Array.isArray(item[`${baseKey}Ko`]) ? item[`${baseKey}Ko`] : [];
  const enArr = Array.isArray(item[`${baseKey}En`]) ? item[`${baseKey}En`] : [];
  if (lang === "en") return enArr.length > 0 ? enArr : koArr;
  return koArr.length > 0 ? koArr : enArr;
}

/**
 * 원고 본문 마크다운 및 영문 미번역 폴백 상태 조회
 * @param {Record<string, any>} post
 * @param {LangCode} lang
 * @returns {{ markdown: string, contentLang: LangCode, isFallbackKo: boolean }}
 */
export function pickPostBody(post, lang) {
  const nested = post?.body && typeof post.body === "object" ? post.body : null;
  const koMd =
    typeof post?.bodyMdKo === "string"
      ? post.bodyMdKo
      : nested && typeof nested.ko === "string"
      ? nested.ko
      : "";
  const enMd =
    typeof post?.bodyMdEn === "string"
      ? post.bodyMdEn
      : nested && typeof nested.en === "string"
      ? nested.en
      : "";

  if (lang === "en") {
    if (enMd.trim().length > 0) {
      return { markdown: enMd, contentLang: "en", isFallbackKo: false };
    }
    return { markdown: koMd, contentLang: "ko", isFallbackKo: true };
  }
  return { markdown: koMd, contentLang: "ko", isFallbackKo: false };
}
