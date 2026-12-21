// @ts-check
/**
 * 중부경(CPG) 5단계 무손실 학술 렌더링 엔진
 * - 공개 사이트(index.html)와 집필 콘솔(write.html)이 단일 원본으로 공유
 * - 1단계: 단일 패스 보호 스캐너 (Fenced Code → YouTube → Inline Code → Display Math → Inline Math)
 * - 2단계: marked GFM 변환
 * - 3단계: DOMPurify 화이트리스트 정화
 * - 4단계: 이미지 경로 해석(#diagram 보호), 표 스크롤 래퍼, TreeWalker 안전 DOM 주입 및 <p> 블록 언래핑
 * - 5단계: { container, mathErrors } 반환
 */

/**
 * @typedef {Object} MathRenderError
 * @property {string} expr
 * @property {boolean} display
 * @property {string} message
 */

/**
 * @typedef {Object} RenderOptions
 * @property {(rawSrc: string) => string} [resolveImageUrl]
 * @property {string} [lang]
 * @property {any} [markedLib]
 * @property {any} [purifyLib]
 * @property {any} [katexLib]
 */

const ALLOWED_URI_REGEXP =
  /^(?:https?:|mailto:|#|\.{0,2}\/|media\/uploads\/|media\/published\/|\/api\/media\/|blob:)/i;

const FORBID_TAGS = ["script", "style", "iframe", "object", "embed", "form"];

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/**
 * 난수 12자리 16진수 Nonce 생성 (마크다운 문법 기호 _, * 미포함 보장)
 * @returns {string}
 */
function createNonce() {
  const bytes = new Uint8Array(6);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

/**
 * 다양한 YouTube URL 형식에서 11자리 영상 ID를 안전하게 검증·추출
 * 지원: youtu.be/<id>, youtube.com/watch?v=<id>, /embed/<id>, /shorts/<id>
 * @param {string} rawUrl
 * @returns {string | null}
 */
export function extractYoutubeId(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return null;
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
  let candidate = null;

  if (host === "youtu.be") {
    candidate = parsed.pathname.split("/").filter(Boolean)[0] || null;
  } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments[0] === "watch") {
      candidate = parsed.searchParams.get("v");
    } else if (segments[0] === "embed" || segments[0] === "shorts") {
      candidate = segments[1] || null;
    }
  }

  return candidate && YOUTUBE_ID_RE.test(candidate) ? candidate : null;
}

/**
 * 공백 문자 판별
 * @param {string | undefined} ch
 * @returns {boolean}
 */
function isWhitespace(ch) {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r";
}

/**
 * 1단계: 단일 패스 보호 스캐너
 * @param {string} markdown
 * @param {string} nonce
 */
function tokenizeProtectedRegions(markdown, nonce) {
  const src = markdown.replace(/\r\n?/g, "\n");
  const len = src.length;
  /** @type {Array<{ kind: "B"|"C"|"E"|"M", code?: string, lang?: string, title?: string, videoId?: string, expr?: string, display?: boolean }>} */
  const tokens = [];
  let out = "";
  let i = 0;

  /**
   * @param {"B"|"C"|"E"|"M"} kind
   * @param {Omit<typeof tokens[number], "kind">} payload
   */
  const pushToken = (kind, payload) => {
    const idx = tokens.length;
    tokens.push({ kind, ...payload });
    return `CPG${nonce}${kind}${idx}Z`;
  };

  while (i < len) {
    const atLineStart = i === 0 || src[i - 1] === "\n";

    // [우선순위 1] Fenced Code Block (줄 시작 ``` 또는 ~~~, 최대 3칸 들여쓰기 허용)
    if (atLineStart) {
      const lineRest = src.slice(i);
      const fenceMatch = lineRest.match(/^( {0,3})(`{3,}|~{3,})([^\n]*)(?:\n|$)/);
      if (fenceMatch) {
        const fenceSeq = fenceMatch[2];
        const fenceChar = fenceSeq[0];
        const infoString = fenceMatch[3].trim();
        if (!(fenceChar === "`" && infoString.includes("`"))) {
          const contentStart = i + fenceMatch[0].length;
          const closeRe = new RegExp(
            `^(?: {0,3})${fenceChar}{${fenceSeq.length},}[ \\t]*(?=\\n|$)`,
            "m"
          );
          const restAfterOpen = src.slice(contentStart);
          const closeMatch = closeRe.exec(restAfterOpen);

          let codeContent;
          let nextIndex;
          if (closeMatch) {
            codeContent = restAfterOpen.slice(0, closeMatch.index);
            const afterFencePos = contentStart + closeMatch.index + closeMatch[0].length;
            nextIndex = src[afterFencePos] === "\n" ? afterFencePos + 1 : afterFencePos;
          } else {
            codeContent = restAfterOpen;
            nextIndex = len;
          }
          if (codeContent.endsWith("\n")) {
            codeContent = codeContent.slice(0, -1);
          }

          const lang = infoString.split(/\s+/)[0] || "";
          const placeholder = pushToken("B", { code: codeContent, lang });
          out += `\n\n${placeholder}\n\n`;
          i = nextIndex;
          continue;
        }
      }

      // [우선순위 2] 안전 YouTube 디렉티브: ^::youtube[제목](URL)
      const ytMatch = lineRest.match(/^::youtube\[([^\]]+)\]\(([^)\s]+)\)[ \t]*(?=\n|$)/);
      if (ytMatch) {
        const videoId = extractYoutubeId(ytMatch[2]);
        if (videoId) {
          const placeholder = pushToken("E", { title: ytMatch[1].trim(), videoId });
          out += `\n\n${placeholder}\n\n`;
          const afterYt = i + ytMatch[0].length;
          i = src[afterYt] === "\n" ? afterYt + 1 : afterYt;
          continue;
        }
      }
    }

    // 이스케이프된 백슬래시 시퀀스 처리 (\$, \`, \\ 등 보호)
    if (src[i] === "\\") {
      const next = src[i + 1];
      if (next === "$") {
        out += "$";
        i += 2;
        continue;
      }
      if (next === "\\" || next === "`") {
        out += src.slice(i, i + 2);
        i += 2;
        continue;
      }
    }

    // [우선순위 3] Inline Code (`...`, 다중 백틱 지원 → 내부 $PATH 수식 오인 차단)
    if (src[i] === "`") {
      let tickCount = 0;
      while (src[i + tickCount] === "`") tickCount += 1;
      const openEnd = i + tickCount;

      let searchPos = openEnd;
      let foundEnd = -1;
      while (searchPos < len) {
        const idx = src.indexOf("`", searchPos);
        if (idx === -1) break;
        let closeCount = 0;
        while (src[idx + closeCount] === "`") closeCount += 1;
        if (closeCount === tickCount) {
          foundEnd = idx;
          break;
        }
        searchPos = idx + closeCount;
      }

      if (foundEnd !== -1) {
        let rawCode = src.slice(openEnd, foundEnd).replace(/\n/g, " ");
        if (
          rawCode.length >= 2 &&
          rawCode.startsWith(" ") &&
          rawCode.endsWith(" ") &&
          rawCode.trim().length > 0
        ) {
          rawCode = rawCode.slice(1, -1);
        }
        out += pushToken("C", { code: rawCode });
        i = foundEnd + tickCount;
        continue;
      } else {
        out += src.slice(i, openEnd);
        i = openEnd;
        continue;
      }
    }

    // [우선순위 4-A] Display Math: $$...$$
    if (src[i] === "$" && src[i + 1] === "$") {
      let searchPos = i + 2;
      let closeIdx = -1;
      while (searchPos < len - 1) {
        if (src[searchPos] === "\\" && src[searchPos + 1] === "$") {
          searchPos += 2;
          continue;
        }
        if (src[searchPos] === "$" && src[searchPos + 1] === "$") {
          closeIdx = searchPos;
          break;
        }
        searchPos += 1;
      }
      if (closeIdx !== -1) {
        const expr = src.slice(i + 2, closeIdx).trim();
        out += pushToken("M", { expr, display: true });
        i = closeIdx + 2;
        continue;
      }
    }

    // [우선순위 4-B] Display Math: \[...\]
    if (src[i] === "\\" && src[i + 1] === "[") {
      const closeIdx = src.indexOf("\\]", i + 2);
      if (closeIdx !== -1) {
        const expr = src.slice(i + 2, closeIdx).trim();
        out += pushToken("M", { expr, display: true });
        i = closeIdx + 2;
        continue;
      }
    }

    // [우선순위 5-A] Inline Math: \(...\) (문단 경계 \n\n 초과 금지)
    if (src[i] === "\\" && src[i + 1] === "(") {
      const closeIdx = src.indexOf("\\)", i + 2);
      const paraBreak = src.indexOf("\n\n", i + 2);
      if (closeIdx !== -1 && (paraBreak === -1 || closeIdx < paraBreak)) {
        const expr = src.slice(i + 2, closeIdx).trim();
        if (expr.length > 0) {
          out += pushToken("M", { expr, display: false });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // [우선순위 5-B] Inline Math: $...$
    if (src[i] === "$" && src[i + 1] !== "$") {
      const firstChar = src[i + 1];
      if (firstChar !== undefined && !isWhitespace(firstChar)) {
        let cursor = i + 1;
        let closeIdx = -1;
        while (cursor < len) {
          if (src[cursor] === "\n" && src[cursor + 1] === "\n") break;
          if (src[cursor] === "\\" && cursor + 1 < len) {
            cursor += 2;
            continue;
          }
          if (src[cursor] === "$") {
            const prevChar = src[cursor - 1];
            const afterChar = src[cursor + 1];
            const followedByDigit = afterChar !== undefined && afterChar >= "0" && afterChar <= "9";
            const isDoubleDollar = afterChar === "$";
            if (!isWhitespace(prevChar) && !followedByDigit && !isDoubleDollar) {
              closeIdx = cursor;
            }
            break;
          }
          cursor += 1;
        }

        if (closeIdx !== -1) {
          const expr = src.slice(i + 1, closeIdx);
          if (expr.length > 0) {
            out += pushToken("M", { expr, display: false });
            i = closeIdx + 1;
            continue;
          }
        }
      }
    }

    out += src[i];
    i += 1;
  }

  return { protectedMd: out, tokens };
}

/**
 * <p> 내부에 블록 요소(PRE, FIGURE, DIV.cpg-math-block)가 들어간 경우 유효한 HTML5 형제 노드로 분리·언래핑
 * @param {HTMLElement} container
 */
function unwrapBlocksFromParagraphs(container) {
  const isBlockTokenNode = (/** @type {Node} */ node) =>
    node.nodeType === Node.ELEMENT_NODE &&
    /** @type {HTMLElement} */ (node).matches("pre, figure.cpg-video, div.cpg-math-block");

  const paragraphs = Array.from(container.querySelectorAll("p"));
  for (const p of paragraphs) {
    const childNodes = Array.from(p.childNodes);
    if (!childNodes.some(isBlockTokenNode)) continue;

    const frag = document.createDocumentFragment();
    /** @type {Node[]} */
    let inlineBuffer = [];

    const flushInlineBuffer = () => {
      while (
        inlineBuffer.length > 0 &&
        ((inlineBuffer[0].nodeType === Node.ELEMENT_NODE &&
          /** @type {HTMLElement} */ (inlineBuffer[0]).tagName === "BR") ||
          (inlineBuffer[0].nodeType === Node.TEXT_NODE && !inlineBuffer[0].textContent?.trim()))
      ) {
        inlineBuffer.shift();
      }
      while (
        inlineBuffer.length > 0 &&
        ((inlineBuffer[inlineBuffer.length - 1].nodeType === Node.ELEMENT_NODE &&
          /** @type {HTMLElement} */ (inlineBuffer[inlineBuffer.length - 1]).tagName === "BR") ||
          (inlineBuffer[inlineBuffer.length - 1].nodeType === Node.TEXT_NODE &&
            !inlineBuffer[inlineBuffer.length - 1].textContent?.trim()))
      ) {
        inlineBuffer.pop();
      }

      if (inlineBuffer.length > 0) {
        const newP = document.createElement("p");
        for (const n of inlineBuffer) newP.appendChild(n);
        frag.appendChild(newP);
        inlineBuffer = [];
      }
    };

    for (const child of childNodes) {
      if (isBlockTokenNode(child)) {
        flushInlineBuffer();
        frag.appendChild(child);
      } else {
        inlineBuffer.push(child);
      }
    }
    flushInlineBuffer();

    p.replaceWith(frag);
  }
}

/**
 * 마크다운 문자열을 학술 본문 DOM 컨테이너로 무손실 렌더링
 * @param {string} markdown
 * @param {RenderOptions} [options]
 * @returns {{ container: HTMLDivElement, mathErrors: MathRenderError[] }}
 */
export function renderMarkdown(markdown = "", options = {}) {
  const markedLib = options.markedLib || globalThis.marked;
  const purifyLib = options.purifyLib || globalThis.DOMPurify;
  const katexLib = options.katexLib || globalThis.katex;
  const resolveImageUrl = options.resolveImageUrl || ((src) => src);

  if (!markedLib || !purifyLib || !katexLib) {
    throw new Error("필수 렌더링 라이브러리(marked, DOMPurify, katex)가 로드되지 않았습니다.");
  }

  /** @type {MathRenderError[]} */
  const mathErrors = [];
  const container = document.createElement("div");
  container.className = "article-body cpg-prose";
  if (options.lang) {
    container.setAttribute("lang", options.lang);
  }

  const rawMd = typeof markdown === "string" ? markdown : "";
  if (!rawMd.trim()) {
    return { container, mathErrors };
  }

  // [1단계] 단일 패스 보호 스캐너
  const nonce = createNonce();
  const { protectedMd, tokens } = tokenizeProtectedRegions(rawMd, nonce);

  // [2단계] GFM 마크다운 변환
  const unsafeHtml = /** @type {string} */ (
    markedLib.parse(protectedMd, { gfm: true, breaks: true })
  );

  // [3단계] DOMPurify XSS 정화
  const cleanHtml = purifyLib.sanitize(unsafeHtml, {
    ALLOWED_URI_REGEXP,
    FORBID_TAGS,
  });

  container.innerHTML = cleanHtml;

  // 외부 링크 보안 속성 보강
  container.querySelectorAll("a[href]").forEach((anchor) => {
    const href = anchor.getAttribute("href") || "";
    if (/^https?:\/\//i.test(href)) {
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer");
    }
  });

  // 표 가로 넘침 스크롤 래퍼 적용
  container.querySelectorAll("table").forEach((table) => {
    if (table.parentElement?.classList.contains("cpg-table-wrap")) return;
    const wrapper = document.createElement("div");
    wrapper.className = "cpg-table-wrap";
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  });

  // [4단계-A] 이미지 경로 해석 및 #diagram 다크모드 보호 클래스 부착
  container.querySelectorAll("img").forEach((img) => {
    const originalSrc = img.getAttribute("src") || "";
    if (originalSrc.endsWith("#diagram")) {
      img.classList.add("cpg-diagram");
    }
    img.setAttribute("src", resolveImageUrl(originalSrc));
    img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
  });

  // [4단계-B] TreeWalker 기반 텍스트 노드 안전 치환
  const tokenPattern = new RegExp(`CPG${nonce}([BCME])(\\d+)Z`, "g");
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  /** @type {Text[]} */
  const targetTextNodes = [];

  let currentNode = walker.nextNode();
  while (currentNode) {
    if (currentNode.nodeValue && currentNode.nodeValue.includes(`CPG${nonce}`)) {
      targetTextNodes.push(/** @type {Text} */ (currentNode));
    }
    currentNode = walker.nextNode();
  }

  for (const textNode of targetTextNodes) {
    const text = textNode.nodeValue || "";
    tokenPattern.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    let match = tokenPattern.exec(text);

    while (match) {
      if (match.index > lastIdx) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }

      const tokenIdx = Number(match[2]);
      const token = tokens[tokenIdx];

      if (!token) {
        frag.appendChild(document.createTextNode(match[0]));
      } else if (token.kind === "C") {
        const codeEl = document.createElement("code");
        codeEl.className = "notranslate";
        codeEl.setAttribute("translate", "no");
        codeEl.textContent = token.code ?? "";
        frag.appendChild(codeEl);
      } else if (token.kind === "B") {
        const preEl = document.createElement("pre");
        preEl.className = "notranslate";
        preEl.setAttribute("translate", "no");
        const codeEl = document.createElement("code");
        if (token.lang) {
          codeEl.className = `language-${token.lang}`;
          codeEl.dataset.lang = token.lang;
        }
        codeEl.textContent = token.code ?? "";
        preEl.appendChild(codeEl);
        frag.appendChild(preEl);
      } else if (token.kind === "E" && token.videoId) {
        const figure = document.createElement("figure");
        figure.className = "cpg-video";

        const ratio = document.createElement("div");
        ratio.className = "cpg-video-ratio";

        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${token.videoId}`;
        iframe.title = token.title || "YouTube video";
        iframe.setAttribute(
          "sandbox",
          "allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
        );
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.loading = "lazy";
        iframe.allowFullscreen = true;

        ratio.appendChild(iframe);
        figure.appendChild(ratio);

        if (token.title) {
          const caption = document.createElement("figcaption");
          caption.className = "cpg-video-caption";
          caption.textContent = token.title;
          figure.appendChild(caption);
        }
        frag.appendChild(figure);
      } else if (token.kind === "M") {
        const isDisplay = Boolean(token.display);
        const expr = token.expr ?? "";
        const mathEl = document.createElement(isDisplay ? "div" : "span");
        mathEl.className = isDisplay
          ? "cpg-math-block notranslate"
          : "cpg-math-inline notranslate";
        mathEl.setAttribute("translate", "no");

        try {
          katexLib.render(expr, mathEl, {
            displayMode: isDisplay,
            throwOnError: true,
            strict: "warn",
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          mathErrors.push({ expr, display: isDisplay, message });
          mathEl.className = "cpg-math-error notranslate";
          mathEl.title = message;
          mathEl.textContent = isDisplay ? `$$${expr}$$` : `$${expr}$`;
        }
        frag.appendChild(mathEl);
      }

      lastIdx = match.index + match[0].length;
      match = tokenPattern.exec(text);
    }

    if (lastIdx < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
    textNode.replaceWith(frag);
  }

  // [4단계-C] <p> 내부 블록 토큰 언래핑
  unwrapBlocksFromParagraphs(container);

  // [5단계] 결과 반환
  return { container, mathErrors };
}
