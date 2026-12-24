const HISTORY_KEY = "quote-garden-history";

async function api(url) {
  try {
    const response = await fetch(url);
    const data = await response.json().catch(() => null);
    return { ok: response.ok, data };
  } catch (_) {
    return { ok: false, data: { error: "Cannot reach the server. Please check that it is running." } };
  }

  async function pagesApi(path) {
    if (path === "/api/history") {
      const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return { ok: true, data: history };
    }

    try {
      const response = await fetch("https://dummyjson.com/quotes/random");
      if (!response.ok) throw new Error("Quote API request failed");
      const quote = await response.json();
      if (!quote.quote || !quote.author) throw new Error("Invalid quote response");
      const item = {
        text: quote.quote,
        author: quote.author,
        fetched_at: new Date().toISOString().slice(0, 19).replace("T", " ")
      };
      const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      const unique = [item, ...history.filter(entry => entry.text !== item.text || entry.author !== item.author)].slice(0, 10);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(unique));
      return { ok: true, data: { quote: item, history: unique } };
    } catch (_) {
      return { ok: false, data: { error: "We could not get a new quote right now. Please try again." } };
    }
  }

  async function appApi(path) {
    if (location.protocol === "http:" || location.protocol === "https:") {
      if (location.hostname.endsWith("github.io")) return pagesApi(path);
    }
    return api(path);
  }
}
const nextButton = document.getElementById("next");
const message = document.getElementById("message");
const historyList = document.getElementById("history");
function showQuote(quote) {
  if (!quote) return;
  document.getElementById("quote-text").textContent = `“${quote.text}”`;
  document.getElementById("quote-author").textContent = quote.author;
  document.getElementById("quote").hidden = false;
}
function showHistory(quotes) {
  historyList.replaceChildren();
  if (!quotes || quotes.length === 0) {
    const item = document.createElement("li");
    item.className = "empty";
    item.textContent = "No saved quotes yet. Click New quote to begin.";
    historyList.appendChild(item);
    return;
  }
  for (const quote of quotes) {
    const item = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `“${quote.text}”`;
    const author = document.createElement("small");
    author.textContent = `${quote.author}${quote.fetched_at ? ` · ${quote.fetched_at}` : ""}`;
    item.append(text, author);
    historyList.appendChild(item);
  }
}
async function getQuote() {
  nextButton.disabled = true;
  nextButton.textContent = "Finding a quote…";
  message.textContent = "";
  message.className = "";
  const result = await appApi("/api/quote");
  if (result.ok) showQuote(result.data.quote);
  else {
    message.textContent = result.data?.error || "Something went wrong. Please try again.";
    message.className = "error";
  }
  if (result.data?.history) showHistory(result.data.history);
  nextButton.disabled = false;
  nextButton.textContent = "New quote";
}
nextButton.addEventListener("click", getQuote);
(async function loadHistory() {
  const result = await appApi("/api/history");
  if (result.ok) showHistory(result.data);
  else { message.textContent = result.data?.error || "Could not load history."; message.className = "error"; }
})();
