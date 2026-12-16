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
      <h2>${escapeHtml(t.title)}</h2>
      <p class="hook">${escapeHtml(t.hook)}</p>
      <p class="meta"><b>딜레마</b> ${escapeHtml(t.dilemma)}</p>
      <p class="meta"><b>해법 비유</b> ${escapeHtml(t.metaphor)}</p>
      <button class="pick" type="button" data-pick="${escapeHtml(t.id)}">
        ${selected && selected.id === t.id ? "선택됨 · 아래에서 만들기" : "이 소재로 만들기"}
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

function renderDetail() {
  if (!selected) { detailEl.hidden = true; return; }
  detailEl.hidden = false;
  document.getElementById("detail-title").textContent = selected.title;
  document.getElementById("detail-meta").textContent =
    selected.category + " · 추천 " + selected.score + "점 · " + AGE_LABELS[activeAge] + " 스타일";
  document.querySelectorAll(".age-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.age === activeAge);
  });
  document.getElementById("prompt").value = buildPrompt(selected, activeAge);
  const script = buildScript(selected, activeAge);
  document.getElementById("script-title").textContent = script.title;
  document.getElementById("script").innerHTML = script.steps.map(
    ([time, line]) => `<li><span class="time">${escapeHtml(time)}</span><p>${escapeHtml(line)}</p></li>`
  ).join("");
  toastEl.textContent = "";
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
  renderBoard();
  renderDetail();
  detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("ages").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-age]");
  if (!btn) return;
  activeAge = btn.dataset.age;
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

fetch("data/topics.json")
  .then((res) => {
    if (!res.ok) throw new Error("topics.json " + res.status);
    return res.json();
  })
  .then((data) => {
    topics = data.topics || [];
    updatedEl.textContent = data.updated ? data.updated + " 기준 소재" : "";
    renderBoard();
  })
  .catch(() => {
    countEl.textContent = "소재를 불러오지 못했어요. 로컬 서버나 GitHub Pages에서 열어주세요.";
  });
