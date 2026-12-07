// Set this to your Formspree form URL to collect responses.
const submissionEndpoint = "";
const storageKey = "teacher-reading-notebook-v1";
const articleIds = ["ai", "vr"];
const get = id => document.getElementById(id);

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

const draft = { name: "", active: articleIds[0], tracks: {}, comments: "", submittedAt: null, ...readDraft() };
if (!articleIds.includes(draft.active)) draft.active = articleIds[0];

function saveDraft() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(draft));
  } catch {
    // The open page and the downloadable copy are still available.
  }
}

const tabs = Array.from(document.querySelectorAll("[data-article]"));
const summary = get("summary");
const summaryTab = get("summary-tab");
const signIn = get("sign-in");
const nameField = get("teacher-name");
const comments = get("comments");
const editor = get("editor");
const stem = get("stem");
const response = get("response");
const status = get("submission-status");
let selectedSentence = "";
let previousFocus;
let sending = false;

function openNotebook() {
  signIn.hidden = true;
  document.querySelector(".notebook").classList.add("is-open");
  get("activity").hidden = false;
  get("reader").textContent = draft.name;
  render();
}

function render() {
  if (summary) {
    summary.hidden = true;
    summaryTab.setAttribute("aria-pressed", "false");
    get("reading-article").hidden = false;
    get("finish").hidden = false;
    get("next-summary").hidden = draft.active !== articleIds.at(-1);
  }
  const article = articles[draft.active];
  const track = draft.tracks[draft.active];
  for (const tab of tabs) {
    const id = tab.dataset.article;
    const saved = Boolean(draft.tracks[id]);
    tab.setAttribute("aria-pressed", String(id === draft.active));
    tab.querySelector("[aria-hidden]").textContent = saved ? " ✓" : "";
    tab.querySelector(".visually-hidden").textContent = saved ? ", track saved" : "";
  }

  get("source").textContent = article.source;
  get("article-title").textContent = article.title;
  get("source-link").href = article.url;
  const paragraphs = article.paragraphs.map(sentences => {
    const paragraph = document.createElement("div");
    for (const sentence of sentences) {
      const button = document.createElement("button");
      const isTracked = sentence === track?.sentence;
      button.type = "button";
      button.className = "sentence";
      button.textContent = sentence;
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-pressed", String(isTracked));
      button.addEventListener("click", () => editTrack(sentence, button));
      paragraph.append(button);
    }
    return paragraph;
  });
  get("passage").replaceChildren(...paragraphs);
  get("track").hidden = !track;
  get("saved-sentence").textContent = track?.sentence ?? "";
  get("saved-response").textContent = track ? `${track.stem} ${track.response}` : "";

  const other = articleIds.find(id => id !== draft.active);
  const next = get("next-article");
  next.hidden = !track || Boolean(draft.tracks[other]);
  next.textContent = other === "ai" ? "Open AI lesson planning" : "Open virtual reality";
  next.onclick = () => selectArticle(other);
  renderProgress();
}

function renderProgress() {
  const count = articleIds.filter(id => draft.tracks[id]).length;
  get("progress").textContent = `${count} of 2 tracks saved`;
  const help = get("submit-help");
  if (count < articleIds.length) {
    help.textContent = "Save a track for each article to submit.";
  } else {
    help.textContent = submissionEndpoint ? "" : "Submitting downloads a copy you can share with your facilitator.";
  }
  get("submit").disabled = sending || count !== articleIds.length || Boolean(draft.submittedAt);
  get("download").hidden = !draft.submittedAt;
}

function selectArticle(id) {
  if (sending || (id === draft.active && summary?.hidden !== false)) return;
  draft.active = id;
  saveDraft();
  render();
  get("article-title").focus();
}

function openSummary() {
  if (sending || !summary.hidden) return;
  for (const tab of tabs) tab.setAttribute("aria-pressed", "false");
  summaryTab.setAttribute("aria-pressed", "true");
  get("reading-article").hidden = true;
  get("finish").hidden = true;
  summary.hidden = false;
  get("summary-title").focus();
}

function editTrack(sentence, trigger) {
  if (sending) return;
  const current = draft.tracks[draft.active];
  const sameSentence = current?.sentence === sentence;
  selectedSentence = sentence;
  previousFocus = trigger;
  get("selected-sentence").textContent = sentence;
  stem.value = sameSentence ? current.stem : "";
  response.value = sameSentence ? current.response : "";
  response.setCustomValidity("");
  editor.showModal();
  stem.focus();
}

function clearSubmission() {
  draft.submittedAt = null;
  status.textContent = "";
  saveDraft();
  renderProgress();
}

function buildSubmission(submittedAt) {
  return {
    name: draft.name,
    submittedAt,
    tracks: articleIds.map(id => ({ article: articles[id].title, ...draft.tracks[id] })),
    additionalThoughts: draft.comments.trim()
  };
}

function downloadCopy(submission) {
  const sections = submission.tracks.map((track, index) =>
    `Article ${index + 1}: ${track.article}\n\nSelected sentence\n${track.sentence}\n\nResponse\n${track.stem} ${track.response}`
  );
  if (submission.additionalThoughts) sections.push("Additional thoughts\n" + submission.additionalThoughts);
  const text = `Teacher Reading Notebook\n${submission.name}\n\n${sections.join("\n\n—\n\n")}\n`;
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  const filename = submission.name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  link.href = url;
  link.download = `reading-tracks${filename ? "-" + filename : ""}.txt`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

signIn.addEventListener("submit", event => {
  event.preventDefault();
  nameField.value = nameField.value.trim();
  if (!nameField.reportValidity()) return;
  draft.name = nameField.value;
  saveDraft();
  openNotebook();
  get("article-title").focus();
});

for (const tab of tabs) tab.addEventListener("click", () => selectArticle(tab.dataset.article));
summaryTab?.addEventListener("click", openSummary);
get("next-summary")?.addEventListener("click", openSummary);
get("edit-track").addEventListener("click", event => editTrack(draft.tracks[draft.active].sentence, event.currentTarget));
get("cancel").addEventListener("click", () => editor.close());
editor.addEventListener("close", () => {
  if (previousFocus?.isConnected) previousFocus.focus();
  else get("passage").querySelector('[aria-pressed="true"]')?.focus();
});
response.addEventListener("input", () => response.setCustomValidity(""));
get("track-form").addEventListener("submit", event => {
  event.preventDefault();
  const answer = response.value.trim();
  if (!answer) {
    response.setCustomValidity("Write a short response to your selected sentence.");
    response.reportValidity();
    return;
  }
  draft.tracks[draft.active] = { sentence: selectedSentence, stem: stem.value, response: answer };
  clearSubmission();
  render();
  editor.close();
});

comments.addEventListener("input", () => {
  draft.comments = comments.value;
  clearSubmission();
});

get("finish").addEventListener("submit", async event => {
  event.preventDefault();
  if (get("submit").disabled) return;
  const submission = buildSubmission(new Date().toISOString());

  if (submissionEndpoint) {
    sending = true;
    comments.disabled = true;
    status.textContent = "Submitting your tracks…";
    renderProgress();
    try {
      const data = {
        name: submission.name,
        submittedAt: submission.submittedAt,
        additionalThoughts: submission.additionalThoughts
      };
      submission.tracks.forEach((track, index) => {
        const prefix = `Article ${index + 1}`;
        data[prefix] = track.article;
        data[`${prefix} sentence`] = track.sentence;
        data[`${prefix} response`] = `${track.stem} ${track.response}`;
      });
      const result = await fetch(submissionEndpoint, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(20000)
      });
      if (!result.ok) throw new Error("Submission failed");
      status.textContent = "Your two tracks were submitted.";
    } catch {
      status.textContent = "We couldn’t confirm your submission. Your tracks are still here. Please try again.";
      return;
    } finally {
      sending = false;
      comments.disabled = false;
      renderProgress();
    }
  } else {
    downloadCopy(submission);
    status.textContent = "Your copy is ready to share with your facilitator.";
  }

  draft.submittedAt = submission.submittedAt;
  saveDraft();
  renderProgress();
});

get("download").addEventListener("click", () => downloadCopy(buildSubmission(draft.submittedAt)));

nameField.value = draft.name;
comments.value = draft.comments;
if (draft.name) {
  openNotebook();
  if (draft.submittedAt) status.textContent = submissionEndpoint ? "Your two tracks were submitted." : "Your copy is ready to share with your facilitator.";
}
