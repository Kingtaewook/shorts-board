"use strict";

const PROMPT_TEMPLATES = {
  toddler: [
    "Vertical 9:16 illustration for toddlers aged 3 to 5, {subject}",
    "turned into a friendly smiling character with big round eyes and rosy cheeks,",
    "{object} large, round and smiling like a happy friend,",
    "soft rounded shapes everywhere, bright primary colors with pastel sky,",
    "fluffy clouds, smiling sun, simple green hills, cute baby robot waving,",
    "thick soft outlines, plush toy clay style, very simple uncluttered composition,",
    "one clear focal point, warm and safe mood,",
    "no text, no letters, no numbers, no watermark, nothing scary"
  ].join("\n"),
  teen: [
    "Vertical 9:16, {subject}, bold anime-inspired 3D game style,",
    "vivid blue and orange colors, dynamic diagonal composition,",
    "cute robot mascot pointing at {object}, speed lines, dramatic sky,",
    "exciting and playful mood, no text, no letters, no watermark"
  ].join("\n"),
  twenties: [
    "Vertical 9:16, {subject}, sleek minimal 3D render,",
    "pastel gradient background, clean modern card UI aesthetic,",
    "soft studio lighting, generous negative space, {object} floating gently,",
    "calm and stylish mood, no text, no letters, no watermark"
  ].join("\n"),
  thirties: [
    "Vertical 9:16, {subject}, premium editorial infographic illustration,",
    "muted navy and warm beige palette, clear cross-section diagram feeling,",
    "thin guide lines and arrows showing how {object} works,",
    "trustworthy and calm mood, no text, no letters, no watermark"
  ].join("\n"),
  forties: [
    "Vertical 9:16, {subject}, warm documentary illustration,",
    "large clear shapes, high contrast colors, simple uncluttered composition,",
    "{object} very large in the center, thick outlines,",
    "easy to understand at a glance, no text, no letters, no watermark"
  ].join("\n")
};

const AGE_LABELS = {
  toddler: "유아", teen: "10대", twenties: "20대",
  thirties: "30대", forties: "40대+"
};

let topics = [];
let activeFilter = "전체";
let selected = null;
let activeAge = "twenties";
let factorySent = false;
let activeRequest = "대본 완성하기";

const STAGE_LABELS = ["자동 레이더", "뮤즈 보드", "AI 3자 합동 검수", "쇼츠 공장"];

const boardEl = document.getElementById("board");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const updatedEl = document.getElementById("updated");
const detailEl = document.getElementById("detail");
const toastEl = document.getElementById("toast");

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

function renderBoard() {
  const visible = topics.filter(
    (t) => activeFilter === "전체" || t.category === activeFilter
  );
  countEl.textContent = "소재 " + visible.length + "개" +
    (selected ? " · 선택됨: " + selected.title : "");
  emptyEl.hidden = visible.length > 0;
  boardEl.innerHTML = visible.map((t) => `
    <article class="card${selected && selected.id === t.id ? " is-selected" : ""}">
      <div class="card-top">
        <span class="badge badge-${escapeHtml(t.category)}">${escapeHtml(t.category)}</span>
        <span class="score">${t.score}<small>점</small></span>
      </div>
      <h3>${escapeHtml(t.title)}</h3>
      <p class="hook">${escapeHtml(t.hook)}</p>
      <p class="meta"><b>딜레마</b> ${escapeHtml(t.dilemma)}</p>
      <p class="meta"><b>해법 비유</b> ${escapeHtml(t.metaphor)}</p>
      <button class="pick" type="button" data-pick="${escapeHtml(t.id)}">
        ${selected && selected.id === t.id ? "선택됨 · 작업 중" : "이 소재로 만들기"}
      </button>
    </article>`).join("");
}

function buildPrompt(topic, age) {
  const subject = age === "toddler" && topic.toddler_subject_en
    ? topic.toddler_subject_en : topic.subject_en;
  const object = age === "toddler" && topic.toddler_object_en
    ? topic.toddler_object_en : topic.object_en;
  return PROMPT_TEMPLATES[age]
    .replace("{subject}", subject)
    .replace("{object}", object);
}

function buildScript(topic, age) {
  if (age === "toddler") {
    const t = topic.toddler;
    return {
      title: "유아 반복교육 대본 틀 (30~45초)",
      steps: [
        ["0~5초 · 인사", "안녕! 나는 " + t.name + "이야. 안녕, 안녕!"],
        ["5~15초 · 소리 반복", t.sound + ", " + t.sound + ", " + t.sound],
        ["15~25초 · 따라 하기", t.action],
        ["25~35초 · 핵심 반복", t.core + ". " + t.core + ". " + t.core],
        ["35~45초 · 칭찬", "잘했어요! 다음에 또 만나요. 안녕! (배우는 것: " + t.learn + ")"]
      ]
    };
  }
  return {
    title: "60초 심화형 대본 틀",
    steps: [
      ["0~5초 · 일상 비유 훅", topic.hook],
      ["5~25초 · 딜레마 2개 차단", topic.dilemma + " — 흔한 오해 1개를 먼저 막고, 두 번째 딜레마를 던진다."],
      ["25~50초 · 역발상 해법 + 비유", "해법의 핵심을 " + topic.metaphor + " 비유로 보여준다. 완성 화면을 먼저, 원리는 뒤에."],
      ["50~60초 · 임팩트 + 열린 질문", "가장 강한 장면으로 닫고, 댓글을 부르는 질문 1개로 끝낸다."]
    ]
  };
}

function checksDone() {
  return Array.from(document.querySelectorAll("[data-check]"))
    .every((box) => box.checked);
}

function currentStage() {
  if (!selected) return 1;          // 소재 고르기 = 뮤즈 보드 단계
  if (!checksDone()) return 2;      // 검수 중
  return 3;                          // 공장 보내기 준비 완료
}

function renderPipeline() {
  const stage = currentStage();
  document.querySelectorAll("#stages li").forEach((li) => {
    const idx = Number(li.dataset.stage);
    const state = li.querySelector(".stage-state");
    li.classList.toggle("is-done", idx < stage || (factorySent && idx === 3));
    li.classList.toggle("is-current", idx === stage && !factorySent);
    state.textContent = factorySent && idx === 3 ? "전송됨"
      : idx < stage ? "완료"
      : idx === stage ? (stage === 3 ? "보낼 준비 완료" : "진행 중")
      : "대기";
  });
  document.getElementById("summary-stage").textContent =
    "현재 단계: " + (factorySent ? "쇼츠 공장 전송됨" : STAGE_LABELS[stage]);
  document.getElementById("summary-selected").textContent = selected
    ? "선택됨: " + selected.title + " · " + AGE_LABELS[activeAge]
    : "선택된 소재 없음";
  const ready = document.getElementById("ready");
  const sendBtn = document.getElementById("send-factory");
  if (!selected) {
    ready.textContent = "소재를 고르면 검수를 시작할 수 있어요.";
    ready.classList.remove("is-ready");
    sendBtn.disabled = true;
  } else if (!checksDone()) {
    const left = document.querySelectorAll("[data-check]:not(:checked)").length;
    ready.textContent = "검수 항목 " + left + "개가 남았어요.";
    ready.classList.remove("is-ready");
    sendBtn.disabled = true;
  } else {
    ready.textContent = factorySent
      ? "공장 패키지를 복사했어요. 쇼츠 공장에 붙여넣으면 돼요."
      : "검수 완료. 공장으로 보낼 준비가 됐어요.";
    ready.classList.add("is-ready");
    sendBtn.disabled = false;
  }
}

function renderDetail() {
  document.querySelectorAll(".age-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.age === activeAge);
  });
  const copyPromptBtn = document.getElementById("copy-prompt");
  const copyScriptBtn = document.getElementById("copy-script");
  if (!selected) {
    document.getElementById("detail-title").textContent = "아직 선택된 소재가 없어요";
    document.getElementById("detail-meta").textContent = "소재 레이더에서 소재를 골라주세요.";
    document.getElementById("prompt").value = "";
    document.getElementById("script-title").textContent = "대본 틀";
    document.getElementById("script").innerHTML =
      "<li><p>소재를 고르면 유아는 반복교육 대본, 그 외 나이대는 60초 심화형 대본 틀이 나와요.</p></li>";
    copyPromptBtn.disabled = true;
    copyScriptBtn.disabled = true;
    renderPipeline();
    return;
  }
  document.getElementById("detail-title").textContent = selected.title;
  document.getElementById("detail-meta").textContent =
    selected.category + " · 추천 " + selected.score + "점 · " + AGE_LABELS[activeAge] + " 스타일";
  document.getElementById("prompt").value = buildPrompt(selected, activeAge);
  const script = buildScript(selected, activeAge);
  document.getElementById("script-title").textContent = script.title;
  document.getElementById("script").innerHTML = script.steps.map(
    ([time, line]) => `<li><span class="time">${escapeHtml(time)}</span><p>${escapeHtml(line)}</p></li>`
  ).join("");
  copyPromptBtn.disabled = false;
  copyScriptBtn.disabled = false;
  toastEl.textContent = "";
  renderPipeline();
}

async function copyText(text, doneMessage) {
  try {
    await navigator.clipboard.writeText(text);
    toastEl.textContent = doneMessage;
  } catch (err) {
    const area = document.getElementById("prompt");
    area.focus();
    area.select();
    toastEl.textContent = "자동 복사가 막혔어요. 길게 눌러 복사해주세요.";
  }
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach((b) =>
      b.classList.toggle("is-active", b === btn));
    renderBoard();
  });
});

boardEl.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-pick]");
  if (!btn) return;
  selected = topics.find((t) => t.id === btn.dataset.pick) || null;
  factorySent = false;
  document.querySelectorAll("[data-check]").forEach((box) => {
    box.checked = false;
    box.disabled = !selected;
  });
  document.getElementById("factory-toast").textContent = "";
  renderBoard();
  renderDetail();
  if (window.innerWidth < 1100) {
    detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

document.getElementById("ages").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-age]");
  if (!btn) return;
  activeAge = btn.dataset.age;
  factorySent = false;
  const ageBox = document.querySelector('[data-check="age"]');
  if (ageBox) ageBox.checked = false;
  renderDetail();
});

document.getElementById("copy-prompt").addEventListener("click", () => {
  copyText(document.getElementById("prompt").value, "프롬프트를 복사했어요.");
});

document.getElementById("copy-script").addEventListener("click", () => {
  if (!selected) return;
  const script = buildScript(selected, activeAge);
  const text = selected.title + " — " + script.title + "\n\n" +
    script.steps.map(([time, line]) => time + "\n" + line).join("\n\n");
  copyText(text, "대본 틀을 복사했어요.");
});

document.getElementById("checks").addEventListener("change", () => {
  factorySent = false;
  renderPipeline();
});

document.getElementById("send-factory").addEventListener("click", async () => {
  if (!selected || !checksDone()) return;
  const script = buildScript(selected, activeAge);
  const pkg = [
    "[쇼츠 공장 패키지]",
    "소재: " + selected.title,
    "나이대: " + AGE_LABELS[activeAge],
    "",
    "그래픽 프롬프트:",
    buildPrompt(selected, activeAge),
    "",
    script.title + ":",
    script.steps.map(([time, line]) => time + "\n" + line).join("\n\n"),
    "",
    "검수: 사실 확인 / 나이대 적합 / 훅 강도 완료"
  ].join("\n");
  try {
    await navigator.clipboard.writeText(pkg);
    factorySent = true;
    document.getElementById("factory-toast").textContent = "공장 패키지를 복사했어요.";
  } catch (err) {
    document.getElementById("factory-toast").textContent =
      "자동 복사가 막혔어요. 프롬프트와 대본을 각각 복사해주세요.";
  }
  renderPipeline();
});

function buildRequest() {
  const note = document.getElementById("request-note").value.trim();
  const ageLabel = AGE_LABELS[activeAge];
  const title = selected
    ? "[뮤즈 요청] " + activeRequest + " - " + selected.title + " (" + ageLabel + ")"
    : "[뮤즈 요청] " + activeRequest + " - 자유 요청 (" + ageLabel + ")";
  const lines = [
    "## 요청",
    activeRequest,
    "",
    "## 하고 싶은 말",
    note || "(없음)",
    "",
    "## 나이대",
    ageLabel
  ];
  if (selected) {
    const script = buildScript(selected, activeAge);
    lines.push(
      "",
      "## 선택한 소재",
      "- 제목: " + selected.title,
      "- 카테고리: " + selected.category + " · 추천 " + selected.score + "점",
      "- 훅: " + selected.hook,
      "- 딜레마: " + selected.dilemma,
      "- 해법 비유: " + selected.metaphor,
      "",
      "## 그래픽 프롬프트",
      "```text",
      buildPrompt(selected, activeAge),
      "```",
      "",
      "## " + script.title,
      script.steps.map(([time, line]) => "- **" + time + "** " + line).join("\n")
    );
  } else {
    lines.push("", "## 선택한 소재", "(소재 미선택 — 자유 요청)");
  }
  lines.push("", "---", "쇼츠 공장 대시보드에서 보낸 실행 요청입니다. 검수가 아니라 실행해주세요.");
  return { title, body: lines.join("\n") };
}

document.getElementById("request-types").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-request]");
  if (!btn) return;
  activeRequest = btn.dataset.request;
  document.querySelectorAll(".request-btn").forEach((b) =>
    b.classList.toggle("is-active", b === btn));
});

document.getElementById("send-muse").addEventListener("click", () => {
  const { title, body } = buildRequest();
  const url = "https://github.com/Kingtaewook/shorts-board/issues/new" +
    "?title=" + encodeURIComponent(title) +
    "&body=" + encodeURIComponent(body) +
    "&labels=" + encodeURIComponent("muse-request");
  window.open(url, "_blank", "noopener");
  document.getElementById("request-toast").textContent =
    "GitHub 이슈 작성 화면을 열었어요. 제출만 누르면 뮤즈가 실행해요.";
});

document.getElementById("copy-pickle").addEventListener("click", async () => {
  const { title, body } = buildRequest();
  const toast = document.getElementById("request-toast");
  try {
    await navigator.clipboard.writeText(title + "\n\n" + body);
    toast.textContent = "피클용으로 복사했어요. 피클에 붙여넣으면 돼요.";
  } catch (err) {
    const area = document.getElementById("request-note");
    area.focus();
    area.select();
    toast.textContent = "자동 복사가 막혔어요. 뮤즈 실행 요청으로 보내주세요.";
  }
});

const resultsEl = document.getElementById("results");
const resultsStatusEl = document.getElementById("results-status");
const resultsEmptyEl = document.getElementById("results-empty");
const refreshResultsBtn = document.getElementById("refresh-results");

function formatIssueDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ko-KR", {
    month: "long", day: "numeric", weekday: "short"
  }) + " " + date.toLocaleTimeString("ko-KR", {
    hour: "numeric", minute: "2-digit"
  });
}

async function loadResults() {
  refreshResultsBtn.disabled = true;
  resultsStatusEl.textContent = "요청 목록을 불러오는 중이에요.";
  try {
    const url = "https://api.github.com/repos/Kingtaewook/shorts-board/issues" +
      "?labels=muse-request&state=all&sort=created&direction=desc&per_page=10";
    const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error("GitHub API " + res.status);
    const issues = (await res.json())
      .filter((issue) => !issue.pull_request)
      .slice(0, 10);
    resultsEmptyEl.hidden = issues.length > 0;
    resultsEl.innerHTML = issues.map((issue) => {
      const done = issue.state === "closed";
      return `<li class="result-item">
        <span class="result-badge ${done ? "is-done" : "is-waiting"}">${done ? "완료" : "대기 중"}</span>
        <div class="result-main">
          <a class="result-title" href="${escapeHtml(issue.html_url)}" target="_blank" rel="noopener">${escapeHtml(issue.title)}</a>
          <p class="result-date">${escapeHtml(formatIssueDate(issue.created_at))} 요청${done && issue.closed_at ? " · " + escapeHtml(formatIssueDate(issue.closed_at)) + " 완료" : ""}</p>
        </div>
      </li>`;
    }).join("");
    const waiting = issues.filter((issue) => issue.state === "open").length;
    resultsStatusEl.textContent = issues.length === 0
      ? "아직 요청이 없어요."
      : "최근 요청 " + issues.length + "개 · 대기 중 " + waiting + "개 · 완료 " + (issues.length - waiting) + "개";
  } catch (err) {
    resultsEl.innerHTML = "";
    resultsEmptyEl.hidden = true;
    resultsStatusEl.textContent =
      "요청 목록을 불러오지 못했어요. 잠시 뒤 새로고침을 눌러주세요.";
  } finally {
    refreshResultsBtn.disabled = false;
  }
}

refreshResultsBtn.addEventListener("click", loadResults);
loadResults();

document.getElementById("today").textContent =
  new Date().toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", weekday: "long"
  });
renderDetail();

fetch("data/topics.json")
  .then((res) => {
    if (!res.ok) throw new Error("topics.json " + res.status);
    return res.json();
  })
  .then((data) => {
    topics = data.topics || [];
    updatedEl.textContent = data.updated ? data.updated + " 기준 소재" : "";
    document.getElementById("summary-topics").textContent = "오늘 소재 " + topics.length + "개";
    renderBoard();
    renderPipeline();
  })
  .catch(() => {
    countEl.textContent = "소재를 불러오지 못했어요. 로컬 서버나 GitHub Pages에서 열어주세요.";
    document.getElementById("summary-topics").textContent = "소재 불러오기 실패";
  });

/* PWA: 앱 설치 */
(function setupInstall() {
  const installBtn = document.getElementById("install-app");
  const guide = document.getElementById("install-guide");
  if (!installBtn || !guide) return;

  const isStandalone = window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  if (isStandalone) return; // 이미 앱으로 실행 중

  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
  let deferredPrompt = null;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    installBtn.hidden = false;
  });

  if (isIos) {
    // iOS 사파리는 설치 프롬프트가 없어 안내 문구로 대신한다
    installBtn.hidden = false;
  }

  installBtn.addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (choice.outcome === "accepted") {
        installBtn.hidden = true;
        guide.hidden = true;
      }
      return;
    }
    guide.textContent = isIos
      ? "사파리 아래 공유 버튼을 누르고 '홈 화면에 추가'를 선택하면 앱처럼 설치돼요."
      : "브라우저 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 선택하면 앱처럼 설치돼요.";
    guide.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    installBtn.hidden = true;
    guide.hidden = true;
    deferredPrompt = null;
  });
})();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      // 서비스 워커가 막혀도 대시보드 자체는 그대로 동작한다
    });
  });
}
