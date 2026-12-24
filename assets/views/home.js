// @ts-check
import { t, pickLocalized } from "../i18n.js";
import { el, createAuthorLinks, getPostBadge, createEmptyBox } from "../components.js";

const HERO_SLIDES = [
  { src: "./assets/hero/hero-1.png", altKo: "자연과학 실험실 전경", altEn: "Natural science laboratory" },
  { src: "./assets/hero/hero-2.png", altKo: "사회과학 정책 연구실 전경", altEn: "Social science policy room" },
  { src: "./assets/hero/hero-3.png", altKo: "기술과학 서버실 전경", altEn: "Technology server room" },
];

const HERO_INTERVAL_MS = 5500;
const RECENT_MAX_COUNT = 5;

/**
 * 홈 화면 렌더링 (슬라이드 Hero + 최근 발행글 5카드 캐러셀 + 스크롤 등장 주제별 탐색)
 * @param {any} ctx
 * @returns {DocumentFragment}
 */
export function renderHomeView({ lang, posts, categories, categoryMap, memberMap }) {
  const frag = document.createDocumentFragment();
  const recentPosts = (posts || []).slice(0, RECENT_MAX_COUNT);
  const supportsIO = typeof IntersectionObserver !== "undefined";

  // 1) 메인 배너 (3장 슬라이드 + 반투명 검은 판 + 아래→위 텍스트 애니메이션 + 화살표/일시정지)
  const slideLayers = HERO_SLIDES.map((slide, idx) => {
    const layer = el("div", {
      className: idx === 0 ? "hero-slide is-active" : "hero-slide",
      role: "img",
      "aria-label": lang === "en" ? slide.altEn : slide.altKo,
      "aria-hidden": idx === 0 ? "false" : "true",
    });
    layer.style.backgroundImage = `url("${slide.src}")`;
    return layer;
  });

  const dotButtons = HERO_SLIDES.map((_, idx) =>
    el("button", {
      type: "button",
      className: idx === 0 ? "hero-dot is-active" : "hero-dot",
      dataset: { slideIndex: String(idx) },
      "aria-label": lang === "en" ? `Slide ${idx + 1}` : `${idx + 1}번 배너`,
      "aria-pressed": idx === 0 ? "true" : "false",
    })
  );

  frag.appendChild(
    el("section", { className: "hero hero-slider", id: "homeHeroSlider" }, [
      el("div", { className: "hero-slides", "aria-live": "off" }, slideLayers),
      el("div", { className: "hero-overlay", "aria-hidden": "true" }),
      el("div", { className: "wrap hero-content" }, [
        el("div", { className: "eyebrow hero-anim hero-anim-1", text: t(lang, "home.eyebrow") }),
        el("h1", { className: "hero-anim hero-anim-2" }, [
          t(lang, "home.heroTitle1"),
          el("br"),
          t(lang, "home.heroTitle2"),
        ]),
        el("p", { className: "hero-copy hero-anim hero-anim-3", text: t(lang, "home.heroCopy") }),
        el("div", { className: "hero-links hero-anim hero-anim-4" }, [
          el("a", { href: "#/about", text: t(lang, "home.linkAbout") }),
          el("a", { href: "#/members", text: t(lang, "home.linkMembers") }),
          el("a", { href: "#/playground", text: t(lang, "home.linkPlayground") }),
          el("a", { href: "#/publications", text: t(lang, "home.linkArchive") }),
        ]),
        el("div", { className: "hero-controls hero-anim hero-anim-4" }, [
          el("div", { className: "hero-dots", role: "group", "aria-label": "Slides" }, dotButtons),
          el("div", { className: "hero-ctrl-btns" }, [
            el("button", {
              type: "button",
              id: "heroPrevBtn",
              className: "hero-ctrl-btn",
              "aria-label": lang === "en" ? "Previous slide" : "이전 사진",
              title: lang === "en" ? "Previous slide" : "이전 사진",
              text: "‹",
            }),
            el("button", {
              type: "button",
              id: "heroPauseBtn",
              className: "hero-ctrl-btn hero-pause-btn",
              "aria-label": lang === "en" ? "Pause slideshow" : "슬라이드 일시정지",
              title: lang === "en" ? "Pause slideshow" : "슬라이드 일시정지",
              dataset: { paused: "0", lang },
              text: "❚❚",
            }),
            el("button", {
              type: "button",
              id: "heroNextBtn",
              className: "hero-ctrl-btn",
              "aria-label": lang === "en" ? "Next slide" : "다음 사진",
              title: lang === "en" ? "Next slide" : "다음 사진",
              text: "›",
            }),
          ]),
        ]),
      ]),
    ])
  );

  // 2) 최근 발행글 5개 카드 캐러셀 (호버 줌인·빛 스쳐감 + 스포트라이트 + 순차 등장 + 진행률 바)
  let recentSectionBody;
  if (recentPosts.length > 0) {
    const readMoreLabel = t(lang, "home.readMore").replace(/\s*↗\s*$/, "");

    const cards = recentPosts.map((post, idx) => {
      const slug = post.slug || post.id;
      const badge = getPostBadge(post, categoryMap, lang, false);
      const hasSafeImage =
        typeof post.image === "string" &&
        post.image.length > 0 &&
        /^(https?:|\/|\.\/|media\/)/i.test(post.image);

      const visual = el(
        "div",
        {
          className: hasSafeImage ? "recent-card-visual has-image" : "recent-card-visual",
          "aria-hidden": "true",
        },
        [
          el("span", {
            className: "visual-caption",
            text: `CPG / ${String(post.categoryId || "").toUpperCase()}`,
          }),
        ]
      );

      if (hasSafeImage) {
        visual.style.backgroundImage = `url("${post.image.replace(/"/g, "%22")}")`;
      }

      const cardEl = el("article", { className: "recent-card" }, [
        el(
          "a",
          {
            className: "recent-card-visual-link",
            href: `#/posts/${encodeURIComponent(slug)}`,
            tabIndex: -1,
          },
          [visual]
        ),
        el("div", { className: "recent-card-body" }, [
          el("div", {}, [
            el("div", { className: "tag", text: badge }),
            el("div", { className: "meta" }, [
              `${post.date} · `,
              createAuthorLinks(post.authorIds, memberMap, lang),
            ]),
            el("h3", {}, [
              el("a", {
                href: `#/posts/${encodeURIComponent(slug)}`,
                text: pickLocalized(post, "title", lang),
              }),
            ]),
            el("p", { text: pickLocalized(post, "summary", lang) }),
          ]),
          el("a", { className: "text-link recent-read-more", href: `#/posts/${encodeURIComponent(slug)}` }, [
            el("span", { text: readMoreLabel }),
            el("span", { className: "read-more-arrow", "aria-hidden": "true", text: "↗" }),
          ]),
        ]),
      ]);
      cardEl.style.setProperty("--card-index", String(idx));
      return cardEl;
    });

    recentSectionBody = el("div", { className: "recent-carousel-wrap", id: "recentCarouselWrap" }, [
      el(
        "div",
        {
          className: supportsIO ? "recent-track is-reveal-ready" : "recent-track is-visible is-reveal-done",
          id: "recentPostsTrack",
        },
        cards
      ),
      recentPosts.length > 1
        ? el("div", { className: "recent-progress-track", "aria-hidden": "true" }, [
            el("div", { className: "recent-progress-fill", id: "recentProgressFill" }),
          ])
        : null,
    ]);
  } else {
    recentSectionBody = createEmptyBox(t(lang, "home.empty"));
  }

  // 3) 주제별 탐색 (화면 진입 시 옆에서 순차 등장)
  const visibleCategories = categories
    .filter((c) => c.visible !== false)
    .slice()
    .sort((a, b) => a.order - b.order);

  const dirItems = visibleCategories.map((cat, idx) => {
    const item = el("a", { className: "dir-item", href: `#/fields?field=${encodeURIComponent(cat.id)}` }, [
      el("div", { className: "dir-num", text: cat.num }),
      el("h4", { text: pickLocalized(cat, "name", lang) }),
      el("p", { text: pickLocalized(cat, "description", lang) }),
    ]);
    item.style.setProperty("--dir-index", String(idx));
    return item;
  });

  frag.appendChild(
    el("main", { className: "wrap" }, [
      el("section", { "aria-labelledby": "featured-heading" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "Recent Publications" }),
            el("h2", { id: "featured-heading", text: t(lang, "home.featuredTitle") }),
          ]),
          el("div", { className: "recent-head-right" }, [
            el("span", { className: "section-note", text: t(lang, "home.featuredNote") }),
            recentPosts.length > 1
              ? el("div", { className: "carousel-nav-group" }, [
                  el("button", {
                    type: "button",
                    id: "recentPrevBtn",
                    className: "carousel-nav-btn",
                    "aria-label": lang === "en" ? "Previous articles" : "이전 글 보기",
                    text: "←",
                  }),
                  el("button", {
                    type: "button",
                    id: "recentNextBtn",
                    className: "carousel-nav-btn",
                    "aria-label": lang === "en" ? "Next articles" : "다음 글 보기",
                    text: "→",
                  }),
                ])
              : null,
          ]),
        ]),
        recentSectionBody,
      ]),
      el("section", { className: "home-directory", "aria-labelledby": "fields-heading" }, [
        el("div", { className: "section-head" }, [
          el("div", {}, [
            el("div", { className: "eyebrow", text: "Areas of Interest" }),
            el("h2", { id: "fields-heading", text: t(lang, "home.fieldsTitle") }),
          ]),
          el("span", { className: "section-note", text: t(lang, "home.fieldsNote") }),
        ]),
        el(
          "div",
          {
            className: supportsIO ? "dir-grid is-reveal-ready" : "dir-grid is-visible",
            id: "homeDirGrid",
          },
          dirItems
        ),
      ]),
    ])
  );

  return frag;
}

/**
 * 홈 화면 인터랙션 마운트 (배너 슬라이드 · 카드 캐러셀/진행률/페이드/순차 등장 · 주제별 탐색 등장)
 * @returns {() => void} 페이지 이탈 시 정리(cleanup) 함수
 */
export function mountHomeInteractions() {
  /** @type {Array<() => void>} */
  const cleanups = [];

  // 1. 메인 배너 슬라이드쇼
  const sliderEl = document.getElementById("homeHeroSlider");
  if (sliderEl) {
    const slides = Array.from(sliderEl.querySelectorAll(".hero-slide"));
    const dots = Array.from(sliderEl.querySelectorAll(".hero-dot"));
    const prevBtn = document.getElementById("heroPrevBtn");
    const nextBtn = document.getElementById("heroNextBtn");
    const pauseBtn = document.getElementById("heroPauseBtn");

    let currentIdx = 0;
    let isPaused = false;
    /** @type {number | null} */
    let timerId = null;

    const showSlide = (/** @type {number} */ nextIndex) => {
      const total = slides.length;
      if (total === 0) return;
      currentIdx = (nextIndex + total) % total;
      slides.forEach((s, i) => {
        const active = i === currentIdx;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach((d, i) => {
        const active = i === currentIdx;
        d.classList.toggle("is-active", active);
        d.setAttribute("aria-pressed", String(active));
      });
    };

    const stopTimer = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const startTimer = () => {
      stopTimer();
      if (isPaused || slides.length <= 1) return;
      timerId = window.setInterval(() => showSlide(currentIdx + 1), HERO_INTERVAL_MS);
    };

    const onPrev = () => {
      showSlide(currentIdx - 1);
      startTimer();
    };
    const onNext = () => {
      showSlide(currentIdx + 1);
      startTimer();
    };
    const onTogglePause = () => {
      isPaused = !isPaused;
      if (pauseBtn) {
        const isEn = pauseBtn.dataset.lang === "en";
        pauseBtn.dataset.paused = isPaused ? "1" : "0";
        pauseBtn.textContent = isPaused ? "▶" : "❚❚";
        const label = isPaused
          ? isEn
            ? "Play slideshow"
            : "슬라이드 재생"
          : isEn
          ? "Pause slideshow"
          : "슬라이드 일시정지";
        pauseBtn.setAttribute("aria-label", label);
        pauseBtn.setAttribute("title", label);
      }
      if (isPaused) stopTimer();
      else startTimer();
    };

    prevBtn?.addEventListener("click", onPrev);
    nextBtn?.addEventListener("click", onNext);
    pauseBtn?.addEventListener("click", onTogglePause);

    dots.forEach((dot, idx) => {
      const onDotClick = () => {
        showSlide(idx);
        startTimer();
      };
      dot.addEventListener("click", onDotClick);
      cleanups.push(() => dot.removeEventListener("click", onDotClick));
    });

    startTimer();
    cleanups.push(() => {
      stopTimer();
      prevBtn?.removeEventListener("click", onPrev);
      nextBtn?.removeEventListener("click", onNext);
      pauseBtn?.removeEventListener("click", onTogglePause);
    });
  }

  // 2. 최근 발행글 캐러셀 (화살표 · 진행률 바 · 양끝 페이드 마스크 · 스크롤 순차 등장)
  const carouselWrap = document.getElementById("recentCarouselWrap");
  const track = document.getElementById("recentPostsTrack");
  const progressFill = document.getElementById("recentProgressFill");
  const recentPrev = /** @type {HTMLButtonElement | null} */ (document.getElementById("recentPrevBtn"));
  const recentNext = /** @type {HTMLButtonElement | null} */ (document.getElementById("recentNextBtn"));

  if (track) {
    const syncCarouselUI = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (recentPrev) recentPrev.disabled = track.scrollLeft <= 2;
      if (recentNext) recentNext.disabled = track.scrollLeft >= maxScroll - 2;

      if (carouselWrap) {
        carouselWrap.classList.toggle("has-left-fade", track.scrollLeft > 4);
        carouselWrap.classList.toggle("has-right-fade", maxScroll > 4 && track.scrollLeft < maxScroll - 4);
      }

      if (progressFill) {
        if (maxScroll <= 0) {
          progressFill.style.width = "100%";
        } else {
          const visibleRatio = track.clientWidth / track.scrollWidth;
          const scrollRatio = track.scrollLeft / maxScroll;
          const pct = (visibleRatio + (1 - visibleRatio) * scrollRatio) * 100;
          progressFill.style.width = `${Math.min(100, Math.max(12, pct)).toFixed(1)}%`;
        }
      }
    };

    const getStep = () => {
      const firstCard = track.querySelector(".recent-card");
      if (!firstCard) return 340;
      const gap = parseFloat(window.getComputedStyle(track).columnGap || "20") || 20;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const onPrevCards = () => track.scrollBy({ left: -getStep(), behavior: "smooth" });
    const onNextCards = () => track.scrollBy({ left: getStep(), behavior: "smooth" });

    recentPrev?.addEventListener("click", onPrevCards);
    recentNext?.addEventListener("click", onNextCards);
    track.addEventListener("scroll", syncCarouselUI, { passive: true });
    window.addEventListener("resize", syncCarouselUI, { passive: true });
    syncCarouselUI();

    cleanups.push(() => {
      recentPrev?.removeEventListener("click", onPrevCards);
      recentNext?.removeEventListener("click", onNextCards);
      track.removeEventListener("scroll", syncCarouselUI);
      window.removeEventListener("resize", syncCarouselUI);
    });

    // 스크롤 진입 시 카드 순차 등장 후 호버 지연 제거
    if (track.classList.contains("is-reveal-ready")) {
      /** @type {number | null} */
      let revealDoneTimer = null;
      const triggerReveal = () => {
        track.classList.add("is-visible");
        revealDoneTimer = window.setTimeout(() => {
          track.classList.add("is-reveal-done");
        }, 850);
      };

      if (typeof IntersectionObserver !== "undefined") {
        const recentObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                triggerReveal();
                recentObserver.disconnect();
                break;
              }
            }
          },
          { threshold: 0.12 }
        );
        recentObserver.observe(track);
        cleanups.push(() => {
          recentObserver.disconnect();
          if (revealDoneTimer !== null) window.clearTimeout(revealDoneTimer);
        });
      } else {
        triggerReveal();
      }
    }
  }

  // 3. 주제별 탐색 스크롤 진입 시 옆에서 촤라락 등장
  const dirGrid = document.getElementById("homeDirGrid");
  if (dirGrid && dirGrid.classList.contains("is-reveal-ready")) {
    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              dirGrid.classList.add("is-visible");
              observer.disconnect();
              break;
            }
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(dirGrid);
      cleanups.push(() => observer.disconnect());
    } else {
      dirGrid.classList.add("is-visible");
    }
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
