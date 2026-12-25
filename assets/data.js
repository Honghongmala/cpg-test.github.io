// @ts-check
/**
- 중부경(CPG) 기본 내장 데이터 및 구/신 스키마 정규화 모듈
- - ./data/*.json 로드 실패 시 로컬 preview 폴백 데이터로 동작
 */

export const NAV_ITEMS = Object.freeze([
  { id: "home", href: "#/", ko: "홈", en: "Home" },
  { id: "about", href: "#/about", ko: "소개", en: "About" },
  { id: "members", href: "#/members", ko: "멤버", en: "Members" },
  { id: "fields", href: "#/fields", ko: "관심 분야", en: "Fields" },
  { id: "journal", href: "#/journal", ko: "기술 저널", en: "Technology Journal" },
  { id: "projects", href: "#/projects", ko: "프로젝트", en: "Projects" },
  { id: "publications", href: "#/publications", ko: "아카이브", en: "Archive" },
  { id: "baseball", href: "#/baseball", ko: "야구", en: "Baseball" },
  { id: "playground", href: "#/playground", ko: "놀이터", en: "Playground" },
]);

export const DEFAULT_CATEGORIES = [
  {
    id: "natural-science",
    order: 1,
    visible: true,
    num: "01 / FIELD",
    nameKo: "자연과학",
    nameEn: "Natural Science",
    descriptionKo: "수학, 물리학 등 자연 법칙과 수리적 구조 탐구",
    descriptionEn: "Mathematics, physics, and the laws of nature",
  },
  {
    id: "social-science",
    order: 2,
    visible: true,
    num: "02 / FIELD",
    nameKo: "사회과학",
    nameEn: "Social Science",
    descriptionKo: "정치, 행정, 정책, 경제 및 사회 제도 분석",
    descriptionEn: "Politics, public policy, administration, and social systems",
  },
  {
    id: "tech-science",
    order: 3,
    visible: true,
    num: "03 / FIELD",
    nameKo: "기술과학",
    nameEn: "Applied Tech & Science",
    descriptionKo: "공학, 전자, 반도체, 컴퓨팅과 첨단 기술 원리",
    descriptionEn: "Engineering, electronics, semiconductors, and computing",
  },
  {
    id: "stories",
    order: 4,
    visible: true,
    num: "04 / FIELD",
    nameKo: "이야기",
    nameEn: "Stories",
    descriptionKo: "에세이, 서평, 일상의 관찰과 자유로운 기록",
    descriptionEn: "Essays, book reviews, and everyday reflections",
  },
];

export const DEFAULT_MEMBERS = [
  {
    id: "member-hyk",
    order: 1,
    active: true,
    type: "individual",
    monogram: "HYG",
    nameKo: "하윤기",
    nameEn: "Yungi Ha",
    affiliationKo: "경상국립대학교 수학물리학부",
    affiliationEn: "School of Mathematics and Physics, Gyeongsang National University",
    roleKo: "공동 창립자 · 수리·물리 아카이빙",
    roleEn: "Co-Founder · Mathematics & Physics",
    bioKo: "수학적 구조와 물리 법칙의 엄밀한 유도 과정을 기록합니다.",
    bioEn: "Documenting mathematical structures and rigorous physical derivations.",
    interestsKo: ["미적분학", "디스플레이공학", "전자기학"],
    interestsEn: ["Calculus", "Display Engineering", "Electromagnetism"],
    email: "",
  },
  {
    id: "member-pjs",
    order: 2,
    active: true,
    type: "individual",
    monogram: "PJS",
    nameKo: "박준수",
    nameEn: "Junsu Park",
    affiliationKo: "중앙대학교 공공인재학부",
    affiliationEn: "School of Public Service, Chung-Ang University",
    roleKo: "공동 창립자 · 비평·분석 아카이빙",
    roleEn: "Co-Founder · Critique & Analysis",
    bioKo: "사회·제도 분석과 스포츠 데이터 비평을 탐구합니다.",
    bioEn: "Exploring institutional analysis and sports data critique.",
    interestsKo: ["정책학", "한국정치", "지방자치"],
    interestsEn: ["Public Policy", "Korean Politics", "Local Governance"],
    email: "",
  },
  {
    id: "member-kth",
    order: 3,
    active: true,
    type: "individual",
    monogram: "KTH",
    nameKo: "김태휘",
    nameEn: "Taehwi Kim",
    affiliationKo: "부산대학교 첨단융합학부",
    affiliationEn: "School of Transdisciplinary Engineering, Pusan National University",
    roleKo: "공동 창립자 · 기술·전자 아카이빙",
    roleEn: "Co-Founder · Technology & Electronics",
    bioKo: "전자 시스템, 컴퓨팅 아키텍처와 공학적 구현을 기록합니다.",
    bioEn: "Documenting electronic systems, computing architecture, and engineering.",
    interestsKo: ["인공지능", "네트워크 과학", "논리회로"],
    interestsEn: ["Artificial Intelligence", "Network Science", "Logic Circuits"],
    email: "",
  },
  {
    id: "cpg-team",
    order: 99,
    active: true,
    type: "organization",
    monogram: "CPG",
    nameKo: "중부경",
    nameEn: "ChungPuGyeong",
    affiliationKo: "공식 공동 발행 주체",
    affiliationEn: "Official Joint Publishing Body",
    roleKo: "단체 명의 공동 연구 및 공식 에디토리얼",
    roleEn: "Collective Research & Official Editorials",
    bioKo: "중부경 구성원들이 공동으로 집필·검토하여 발행하는 공식 연구 기록입니다.",
    bioEn: "Official research records jointly authored and reviewed by CPG members.",
    interestsKo: ["공동연구", "편집노트", "아카이브"],
    interestsEn: ["Joint Research", "Editorial Notes", "Archive"],
    email: "",
  },
];
export const PLAYGROUND_APPS = [
  {
    slug: "emblem-banner",
    url: "./assets/playground/emblem-banner.html",
    date: "2026-12-07",
    authorIds: ["member-hyk"],
    category: "Interactive Utility · Graphics",
    swatches: [],
    titleKo: "대학 · 기관 UI 엠블럼 배너 제작기",
    titleEn: "University & Institution UI Emblem Banner Generator",
    summaryKo: "제목은 거창한데 그냥 나무위키에서 서성한 이런거 대학군 검색하면 사진 나오는거 있제? 그런거 만드는겨 ㅋ",
    summaryEn: "The title sounds grand, but it’s really just like those charts you see on Namuwiki—you know, the ones that group universities together like the Seo-Seong-Han cluster? Yeah, I’m just making something like that. lol",
  },
  // ← 여기에 새 항목 추가
  {
    slug: "my-app",
    url: "./assets/playground/cpu_gpu_comparison.html",
    date: "2026-12-25",
    authorIds: ["member-hyk"], // 실제 ID (member-hyk, member-pjs, member-kth 등)
    category: "Interactive Tool",
    swatches: [],
    titleKo: "각종 칩 성능 비교",
    titleEn: "Various Chips Specifications Comparison",
    summaryKo: "준비 중 입니다.",
    summaryEn: "Comming soon",
  },
];
export const PROJECTS = [
  {
    titleKo: "[예시 프로젝트] 중부경 (CPG) 공동 지식 아카이브 및 저널 플랫폼 구축",
    titleEn: "[Placeholder] ChungPuGyeong (CPG) Collective Archive & Editorial Platform",
    status: "In Progress",
    descriptionKo:
      "학술 저널의 명료함과 현대 에디토리얼 디자인을 결합한 3인 공동 연구·기고 아카이브 구축 작업.",
    descriptionEn:
      "Building a three-member collective knowledge archive combining academic clarity with modern editorial design.",
    noteKo: "※ 실제 진행 중인 공동 및 개별 프로젝트 내역으로 교체하여 사용하세요.",
    noteEn: "※ Replace with your actual collective or individual projects.",
  },
  {
    titleKo: "[예시 항목] KBO 경기 기록 및 규칙 해설 데이터 노트",
    titleEn: "[Placeholder] KBO Game Records & Rulebook Notes",
    status: "Planning",
    descriptionKo:
      "야구 규칙의 경계 사례 정리 및 통계 데이터 분석을 체계적으로 기록하기 위한 아카이브 구상.",
    descriptionEn:
      "Planning a structured archive for baseball rulebook edge cases and statistical analysis.",
  },
];

export const DEFAULT_POSTS = [
  {
    id: "sample-technology-analysis",
    slug: "sample-technology-analysis",
    date: "2026-11-20",
    status: "published",
    postType: "journal",
    authorIds: ["member-2"],
    categoryId: "tech-science",
    journalType: "Analysis",
    projectStatus: null,
    subtopic: "Semiconductor & Electronics",
    pubType: "individual",
    image: "",
    tags: ["반도체", "디스플레이", "아키텍처", "예시"],
    titleKo: "[예시 아티클] 제품 사양 너머의 동작 원리를 기록하는 방법에 대하여",
    titleEn: "[Sample Article] Documenting Operating Principles Beyond Product Specifications",
    summaryKo:
      "이 글은 중부경(CPG) 에디토리얼 레이아웃, 표(Table), 작성자 프로필 연동, 그리고 참고문헌 링크 기능을 확인하기 위한 자리표시자 예시입니다.",
    summaryEn:
      "This placeholder article demonstrates the ChungPuGyeong (CPG) editorial layout, tables, author attribution links, and clickable reference citations.",
    bodyMdKo: String.raw`
이 화면은 별도의 서버 없이도 브라우저 뒤로 가기, 앞으로 가기, 새로고침 및 고유 URL 접근을 지원하는 에디토리얼 뷰어입니다.

## 1. 사양표 너머의 물리적 원리

기술 저널 및 탐구 기록에서는 단순히 제조사가 발표한 스펙을 나열하는 대신, **소자의 물리적 동작 원리와 설계상의 트레이드오프**를 차분히 분석하는 데 초점을 맞춥니다.

| 구분 | 수광형 구조 (예: LCD) | 자발광 구조 (예: OLED) |
| :--- | :--- | :--- |
| **광원 제어** | 백라이트 + 액정 광변조 | 유기 발광층 전류 밀도 직접 제어 |
| **명암비 특성** | 백라이트 누설광 영향 존재 | 픽셀 단위 완전 소등 가능 |
| **핵심 구동 요소** | 소스 드라이버 IC 및 감마 전압 | 화소 보상 회로 및 박막 트랜지스터 |

## 2. 검증 가능한 출처의 기록

> 모든 기술 분석과 학술 기록은 근거가 되는 1차 자료와 표준 문서를 명확히 남길 때 비로소 장기적인 아카이브로서의 가치를 갖습니다.

하단의 참고문헌(References & Sources) 영역을 통해 공식 기술 문서와 표준 규격 출처로 직접 연결할 수 있습니다.
`,
    bodyMdEn: String.raw`
This view provides a dedicated editorial reading layout with browser back, forward, refresh, and direct URL support.

## 1. Physical Principles Beyond Spec Sheets

Rather than listing surface-level marketing specifications, entries in the Technology Journal examine **underlying physical mechanisms and architectural trade-offs**.

| Architecture | Transmissive (e.g., LCD) | Emissive (e.g., OLED) |
| :--- | :--- | :--- |
| **Luminance Control** | Backlight + liquid crystal modulation | Direct current density modulation |
| **Contrast Behavior** | Limited by backlight leakage | Pixel-level true black state |
| **Driving Focus** | Source driver IC & gamma calibration | Pixel compensation & TFT stability |

## 2. Verifiable Citations

> Technical and academic notes gain lasting value when anchored to primary documentation and verifiable standards.

Each article supports structured citations linking directly to official technical documentation and primary sources.
`,
    references: [
      { title: "[예시 출처] IEEE Xplore Digital Library (공식 문서 링크 예시)", url: "https://ieeexplore.ieee.org/" },
      { title: "[예시 출처] GitHub Pages Documentation", url: "https://docs.github.com/en/pages" },
    ],
  },
  {
    id: "sample-physics-math-modeling",
    slug: "sample-physics-math-modeling",
    date: "2026-11-18",
    status: "published",
    postType: "general",
    authorIds: ["member-1"],
    categoryId: "natural-science",
    journalType: null,
    projectStatus: null,
    subtopic: "Mathematical Physics",
    pubType: "individual",
    image: "",
    tags: ["물리학", "수학", "미분방정식", "단진자", "수식", "예시"],
    titleKo: "[예시 아티클] 물리 현상의 수리적 근사와 비선형 보정: 단진자 주기를 중심으로",
    titleEn: "[Sample Article] Mathematical Approximation in Physics: Nonlinear Period Correction of a Pendulum",
    summaryKo:
      "미소 각도 근사가 유효한 영역과 진폭이 커질 때 나타나는 타원 적분 기반 주기 보정 공식을 통해 수학과 물리학 수식 조판 기능을 확인하는 예시 문서입니다.",
    summaryEn:
      "A placeholder entry demonstrating inline and display LaTeX typesetting through small-angle approximation and elliptic integral corrections.",
    bodyMdKo: String.raw`
물리학에서 복잡한 자연 현상을 다룰 때는 먼저 지배 방정식을 세운 뒤, 적절한 무차원 매개변수를 기준으로 근사를 수행합니다.

## 1. 운동 방정식과 미소 각도 근사

길이 $L$인 질량 없는 줄에 매달린 단진자의 각변위를 $\theta(t)$라 하면, 복원 토크에 의한 운동 방정식은 다음과 같습니다.

$$\frac{d^2\theta}{dt^2} + \frac{g}{L}\sin\theta = 0$$

진폭 $\theta_0$가 충분히 작을 때 $\sin\theta \approx \theta$로 선형화하면, 주기는 진폭과 무관한 등시성 공식 $T_0 = 2\pi\sqrt{L/g}$로 단순화됩니다.

## 2. 대진폭 영역에서의 급수 전개

진폭이 커지면 선형 근사의 오차가 누적되며, 제1종 완전 타원 적분(Complete Elliptic Integral)을 급수로 전개하여 다음과 같이 보정할 수 있습니다.

$$T(\theta_0) = 2\pi\sqrt{\frac{L}{g}} \left( 1 + \frac{1}{16}\theta_0^2 + \frac{11}{3072}\theta_0^4 + \mathcal{O}(\theta_0^6) \right)$$

이처럼 수리적 전개를 통해 근사의 한계와 오차의 크기를 정량적으로 파악할 수 있습니다.
`,
    bodyMdEn: String.raw`
Modeling physical systems typically begins with governing differential equations followed by controlled approximations in small dimensionless parameters.

## 1. Equation of Motion and Small-Angle Approximation

For a simple pendulum of length $L$ at angular displacement $\theta(t)$, the equation of motion is given by:

$$\frac{d^2\theta}{dt^2} + \frac{g}{L}\sin\theta = 0$$

When the amplitude $\theta_0$ is small, applying $\sin\theta \approx \theta$ yields the isochronous period $T_0 = 2\pi\sqrt{L/g}$.

## 2. Series Expansion at Larger Amplitudes

Beyond the linear regime, expanding the complete elliptic integral of the first kind produces the amplitude-dependent correction:

$$T(\theta_0) = 2\pi\sqrt{\frac{L}{g}} \left( 1 + \frac{1}{16}\theta_0^2 + \frac{11}{3072}\theta_0^4 + \mathcal{O}(\theta_0^6) \right)$$
`,
    references: [
      {
        title: "[예시 출처] NIST Digital Library of Mathematical Functions (Elliptic Integrals)",
        url: "https://dlmf.nist.gov/19",
      },
    ],
  },
  {
    id: "sample-baseball-analytics",
    slug: "sample-baseball-analytics",
    date: "2026-11-15",
    status: "published",
    postType: "baseball",
    authorIds: ["member-3"],
    categoryId: "stories",
    journalType: null,
    projectStatus: null,
    subtopic: "Baseball Rules & Analytics",
    pubType: "individual",
    image: "",
    tags: ["야구", "KBO", "규칙", "데이터분석", "예시"],
    titleKo: "[예시 아티클] 야구 규칙의 경계 사례와 경기 상황별 득점 기대치 이해하기",
    titleEn: "[Sample Article] Rulebook Edge Cases and Base-Out Run Expectancy",
    summaryKo:
      "야구 경기에서 발생하는 복합 규칙 상황의 판정 기준과, 아웃 카운트 및 주자 배치를 활용한 정량적 경기 분석 방법론을 다룬 예시 글입니다.",
    summaryEn:
      "A placeholder entry illustrating rulebook edge-case analysis and quantitative base-out run expectancy modeling.",
    bodyMdKo: String.raw`
야구는 엄격한 규칙 체계 위에서 매 타석 이산적인 상태 전이가 일어나는 스포츠입니다.

## 1. 규칙의 경계 사례 정리
- **어필 플레이(Appeal Play):** 누의 공과(Miss a Base)나 리터치(Retouch) 위반 시 수비 측의 정식 어필 절차와 시효 기준
- **보크(Balk) 및 투구 동작 규정:** 주자가 있을 때 투수의 세트 포지션 정지 의무와 견제 동작의 일관성
- **3피트 라인(Three-Foot Lane) 수비 방해:** 타자주자의 주루 경로 이탈 여부와 송구 방해 판정 기준

## 2. 상태 공간 기반 득점 기대치 (RE24)
3개의 아웃 상태($0, 1, 2$)와 8가지 주자 배치의 조합으로 이루어진 총 $24$개의 이산 상태에서 이닝 종료 시점까지의 평균 득점을 산출하면, 개별 플레이가 팀 득점에 기여한 순가치($\Delta \text{RE} + \text{Runs}$)를 정량화할 수 있습니다.
`,
    bodyMdEn: String.raw`
Baseball unfolds through discrete state transitions governed by a detailed rulebook.

## 1. Rulebook Edge Cases
- **Appeal Plays:** Procedures and timing windows for missed bases or premature tag-ups.
- **Balk Regulations:** Set-position pause requirements and pickoff movement rules with runners on base.
- **Three-Foot Lane Interference:** Evaluating runner path deviations during throws to first base.

## 2. Base-Out Run Expectancy (RE24)
Modeling each half-inning across the $3 \times 8 = 24$ discrete base-out configurations allows analysts to isolate the run value ($\Delta \text{RE} + \text{Runs}$) of every plate appearance.
`,
    references: [
      { title: "[예시 출처] KBO 공식 야구규칙 안내 페이지", url: "https://www.koreabaseball.com/" },
    ],
  },
  {
    id: "sample-collected-edition-01",
    slug: "sample-collected-edition-01",
    date: "2026-11-01",
    status: "published",
    postType: "general",
    authorIds: ["member-1"],
    categoryId: "natural-science",
    journalType: null,
    projectStatus: null,
    subtopic: "Collected Edition · Vol. 01",
    pubType: "edition",
    image: "",
    tags: ["수학", "물리학", "합본", "중부경", "예시"],
    titleKo: "[예시 정기간행물 합본] 중부경 (CPG) 탐구 노트 모음 제1호 (Placeholder)",
    titleEn: "[Sample Collected Edition] ChungPuGyeong (CPG) Inquiry Notes Vol. 01 (Placeholder)",
    summaryKo:
      "세 멤버가 개별적으로 발행한 아티클들을 주제별로 엮어내는 정기간행물 합본(Collected Edition) 표시 방식을 보여주기 위한 예시 항목입니다.",
    summaryEn:
      "A placeholder demonstrating how periodic collected editions appear alongside individual articles in the Publications archive.",
    bodyMdKo:
      "중부경(ChungPuGyeong, CPG)은 고정된 월간 발행 일정에 얽매이지 않고 세 명의 필진이 각자의 글을 준비하는 대로 수시로 발행하며, 일정 분량이 모이면 선별된 아티클을 묶어 합본(Collected Edition)으로 정리합니다.",
    bodyMdEn:
      "Rather than enforcing a rigid monthly schedule, ChungPuGyeong (CPG) publishes individual articles whenever any member's work is ready and periodically gathers selected works into collected editions.",
    references: [],
  },
];

const DEFAULT_CAT_NUM = new Map(DEFAULT_CATEGORIES.map((c) => [c.id, c.num]));

/**
- 한·영 텍스트 안전 추출 (flat `keyKo`/`keyEn`, nested `{ ko, en }`, 단일 문자열 지원)
- @param {any} raw
- @param {string} baseKey
- @returns {{ ko: string, en: string }}
 */
function normalizeBiText(raw, baseKey) {
  const nested = raw?.[baseKey];
  const fallbackStr = typeof nested === "string" ? nested.trim() : "";
  const flatKo = typeof raw?.[`${baseKey}Ko`] === "string" ? raw[`${baseKey}Ko`].trim() : "";
  const flatEn = typeof raw?.[`${baseKey}En`] === "string" ? raw[`${baseKey}En`].trim() : "";
  const nestedKo =
    nested && typeof nested === "object" && typeof nested.ko === "string" ? nested.ko.trim() : "";
  const nestedEn =
    nested && typeof nested === "object" && typeof nested.en === "string" ? nested.en.trim() : "";
  const ko = flatKo || nestedKo || fallbackStr;
  const en = flatEn || nestedEn || ko;
  return { ko, en };
}

/**
- 외부 링크 URL 안전성 검사 (http/https/mailto만 허용)
- @param {any} value
- @returns {string}
 */
function normalizeSafeUrl(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return /^(https?:\/\/|mailto:)/i.test(trimmed) ? trimmed : "";
}

/**
- 카테고리 정규화 (data/categories.json 또는 기존 FIELDS_META 호환)
- @param {any} raw
- @param {number} idx
 */
export function normalizeCategory(raw, idx) {
  const id = String(raw?.id || "").trim();
  const order = Number.isFinite(raw?.order) ? Number(raw.order) : idx + 1;
  return {
    id,
    order,
    visible: raw?.visible !== false,
    num: raw?.num || DEFAULT_CAT_NUM.get(id) || `${String(order).padStart(2, "0")} / FIELD`,
    nameKo: raw?.nameKo ?? raw?.ko ?? id,
    nameEn: raw?.nameEn ?? raw?.en ?? raw?.nameKo ?? id,
    descriptionKo: raw?.descriptionKo ?? raw?.desc_ko ?? "",
    descriptionEn: raw?.descriptionEn ?? raw?.desc_en ?? "",
  };
}

/**
- 멤버 정규화 (data/members.json 또는 기존 MEMBERS 호환 + 상세 약력 필드 지원)
- @param {any} raw
- @param {number} idx
 */
export function normalizeMember(raw, idx) {
  const id = String(raw?.id || `member-${idx + 1}`).trim();
  const interestsKo = Array.isArray(raw?.interestsKo)
    ? raw.interestsKo
    : Array.isArray(raw?.fields)
    ? raw.fields
    : [];
  const interestsEn = Array.isArray(raw?.interestsEn) ? raw.interestsEn : interestsKo;

  const affiliations = Array.isArray(raw?.affiliations)
    ? raw.affiliations
        .filter((/** @type {any} */ item) => item && typeof item === "object")
        .map((/** @type {any} */ item) => {
          const org = normalizeBiText(item, "org");
          const position = normalizeBiText(item, "position");
          const period = normalizeBiText(item, "period");
          return {
            orgKo: org.ko,
            orgEn: org.en,
            positionKo: position.ko,
            positionEn: position.en,
            periodKo: period.ko,
            periodEn: period.en,
            current: item.current === true,
          };
        })
        .filter(
          (/** @type {any} */ item) =>
            item.orgKo || item.orgEn || item.positionKo || item.positionEn
        )
    : [];

  const education = Array.isArray(raw?.education)
    ? raw.education
        .filter((/** @type {any} */ item) => item && typeof item === "object")
        .map((/** @type {any} */ item) => {
          const institution = normalizeBiText(item, "institution");
          const program = normalizeBiText(item, "program");
          const period = normalizeBiText(item, "period");
          return {
            institutionKo: institution.ko,
            institutionEn: institution.en,
            programKo: program.ko,
            programEn: program.en,
            periodKo: period.ko,
            periodEn: period.en,
          };
        })
        .filter(
          (/** @type {any} */ item) =>
            item.institutionKo || item.institutionEn || item.programKo || item.programEn
        )
    : [];

  const awards = Array.isArray(raw?.awards)
    ? raw.awards
        .filter((/** @type {any} */ item) => item && typeof item === "object")
        .map((/** @type {any} */ item) => {
          const title = normalizeBiText(item, "title");
          const issuer = normalizeBiText(item, "issuer");
          return {
            date: typeof item.date === "string" ? item.date.trim() : "",
            titleKo: title.ko,
            titleEn: title.en,
            issuerKo: issuer.ko,
            issuerEn: issuer.en,
          };
        })
        .filter((/** @type {any} */ item) => item.titleKo || item.titleEn)
    : [];

  const links = Array.isArray(raw?.links)
    ? raw.links
        .filter((/** @type {any} */ item) => item && typeof item === "object")
        .map((/** @type {any} */ item) => ({
          label: typeof item.label === "string" ? item.label.trim() : "",
          url: normalizeSafeUrl(item.url),
        }))
        .filter((/** @type {any} */ item) => item.url.length > 0 && item.label.length > 0)
    : [];

  return {
    id,
    order: Number.isFinite(raw?.order) ? Number(raw.order) : idx + 1,
    active: raw?.active !== false,
    type: raw?.type === "organization" ? "organization" : "individual",
    monogram: raw?.monogram || `M${idx + 1}`,
    nameKo: raw?.nameKo ?? raw?.name?.ko ?? id,
    nameEn: raw?.nameEn ?? raw?.name?.en ?? raw?.nameKo ?? id,
    roleKo: raw?.roleKo ?? raw?.role?.ko ?? "",
    roleEn: raw?.roleEn ?? raw?.role?.en ?? raw?.roleKo ?? "",
    affiliationKo: raw?.affiliationKo ?? raw?.affiliation?.ko ?? "",
    affiliationEn: raw?.affiliationEn ?? raw?.affiliation?.en ?? raw?.affiliationKo ?? "",
    bioKo: raw?.bioKo ?? raw?.bio?.ko ?? "",
    bioEn: raw?.bioEn ?? raw?.bio?.en ?? raw?.bioKo ?? "",
    interestsKo,
    interestsEn,
    email: typeof raw?.email === "string" ? raw.email : "",
    affiliations,
    education,
    awards,
    links,
  };
}

/**
- 게시글 정규화 (data/published-posts.json 또는 기존 DEFAULT_POSTS 호환)
- @param {any} raw
 */
export function normalizePost(raw) {
  const id = String(raw?.id || raw?.slug || "").trim();
  const slug = String(raw?.slug || raw?.id || "").trim();
  const authorIds = Array.isArray(raw?.authorIds)
    ? raw.authorIds.filter(Boolean)
    : raw?.authorId
    ? [String(raw.authorId)]
    : [];
  const tags = Array.isArray(raw?.tags)
    ? raw.tags
    : Array.isArray(raw?.keywords)
    ? raw.keywords
    : [];

  const rawCategoryId = String(raw?.categoryId || raw?.field || "natural-science").trim();
  let postType = typeof raw?.postType === "string" ? raw.postType.trim() : "";
  if (!["general", "journal", "project", "baseball"].includes(postType)) {
    if (rawCategoryId === "baseball") postType = "baseball";
    else if (raw?.journalType) postType = "journal";
    else postType = "general";
  }

  return {
    id,
    slug,
    date: String(raw?.date || ""),
    status: raw?.status || "published",
    featured: true,
    postType,
    categoryId: rawCategoryId,
    authorIds,
    journalType: raw?.journalType || null,
    projectStatus: raw?.projectStatus || null,
    subtopic: raw?.subtopic || "",
    pubType: raw?.pubType || "individual",
    image: typeof raw?.image === "string" ? raw.image : "",
    progressStatus: raw?.progressStatus === "archived" ? "done" : raw?.progressStatus || "",
    tags,
    titleKo: raw?.titleKo ?? raw?.title?.ko ?? slug,
    titleEn: raw?.titleEn ?? raw?.title?.en ?? raw?.titleKo ?? slug,
    summaryKo: raw?.summaryKo ?? raw?.summary?.ko ?? "",
    summaryEn: raw?.summaryEn ?? raw?.summary?.en ?? raw?.summaryKo ?? "",
    bodyMdKo: raw?.bodyMdKo ?? raw?.body?.ko ?? "",
    bodyMdEn: raw?.bodyMdEn ?? raw?.body?.en ?? "",
    bodyPlainKo: raw?.bodyPlainKo ?? "",
    bodyPlainEn: raw?.bodyPlainEn ?? "",
    references: Array.isArray(raw?.references) ? raw.references : [],
  };
}
