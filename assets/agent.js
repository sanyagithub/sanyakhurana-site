// The chat box on the Build page. It sends the question to /api/ask and shows what was searched, the answer and the pages.
(() => {
  const box = document.getElementById("ask");
  const form = box.querySelector("form");
  const log = box.querySelector(".chat");
  const button = form.querySelector("button");
  const asked = [];
  box.hidden = false;

  // Each visitor has 5 answers, counted in their own browser. After that, the email address takes the form's place.
  const LIMIT = 5;
  const used = () => Number(localStorage.getItem("questions") || 0);
  const checkLimit = () => {
    const over = used() >= LIMIT;
    form.hidden = box.querySelector(".examples").hidden = over;
    box.querySelector(".limit").hidden = !over;
  };
  checkLimit();

  // Text is always added as text, never as HTML.
  const add = (parent, tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    parent.append(el);
    return el;
  };
  const link = (parent, href, text) => { add(parent, "a", "", text).href = href; };

  async function send(question) {
    if (!question || button.disabled || used() >= LIMIT) return;
    button.disabled = true;
    form.question.value = "";
    add(log, "p", "asked", question);
    const wait = add(log, "p", "searched", "Searching the website…");
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, earlier: asked }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      wait.textContent = `Searched the website for ${data.searches.map((s) => `“${s}”`).join(", then ")}`;
      const reply = add(log, "div", "reply", "");
      add(reply, "p", "", data.answer);
      const pages = add(reply, "p", "pages", data.found ? "Read more: " : "");
      if (!data.found) link(pages, "/work-with-me/", "Write to Sanya");
      data.sources.forEach((s, i) => { if (i) pages.append(", "); link(pages, s.url, s.title); });
      asked.push(question);
      localStorage.setItem("questions", used() + 1);
      checkLimit();
    } catch (e) {
      wait.textContent = `${e instanceof SyntaxError || e instanceof TypeError ? "The assistant is not available right now." : e.message} `;
      link(wait, "/work-with-me/", "Write to Sanya");
      form.question.value = question;
    }
    button.disabled = false;
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); send(form.question.value.trim()); });
  box.querySelector(".examples").addEventListener("click", (e) => { if (e.target.matches("button")) send(e.target.textContent); });
})();
