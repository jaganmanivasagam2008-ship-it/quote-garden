// The browser calls our Flask backend; Flask alone contacts the external quotes API.
async function api(url) {
  try {
    const response = await fetch(url);
    const data = await response.json().catch(() => null);
    return { ok: response.ok, data };
  } catch (_) {
    return { ok: false, data: { error: "Cannot reach the server. Please check that it is running." } };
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
  const result = await api("/api/quote");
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
  const result = await api("/api/history");
  if (result.ok) showHistory(result.data);
  else { message.textContent = result.data?.error || "Could not load history."; message.className = "error"; }
})();
