{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
// 오늘(한국 날짜) 기준으로 남은 날을 적는다. 사이트는 일주일에 한 번만 새로 만들어지기 때문이다
const today = new Intl.DateTimeFormat("sv-SE", {timeZone: "Asia/Seoul"}).format(new Date());
for (const e of $$("[data-end]")) {
  const left = Math.round((Date.parse(e.dataset.end) - Date.parse(today)) / 864e5), wait = Math.round((Date.parse(e.dataset.start) - Date.parse(today)) / 864e5);
  e.textContent = left < 0 ? "행사 종료" : wait > 0 ? `${wait}일 뒤 시작` : left ? `${left}일 남음` : "오늘까지";
  e.classList.toggle("off", left < 0); e.classList.toggle("last", left >= 0 && left <= 1 && wait <= 0);
  if (left < 0) e.closest(".mart")?.classList.add("off");
}
// 스토어 배너: 오늘 진행 중인 공지가 있으면 그 내용으로 바꾼다
const store = $(".store");
if (store) {
  const n = JSON.parse(store.dataset.notices).find(n => n.start <= today && today <= n.until);
  if (n) {
    const [, m, d] = n.until.split("-").map(Number);
    store.classList.add("on"); store.title = [n.title, n.text].filter(Boolean).join("\n"); if (n.url) store.href = n.url;
    $("b", store).textContent = n.title;
    $("small", store).textContent = (n.open ? "" : `${n.until === today ? "오늘" : `${m}/${d}`}까지 · `) + store.dataset.label;
    if (n.wide) {       // 공지 그림을 배너 전체에 깔고, 비워 둔 쪽에 문구를 적는다
      store.classList.add("pic", n.side, n.ink); store.style.backgroundImage = `url("${n.wide}")`;
    }
    if (n.image) {      // 넓은 화면에서는 원래 그림도 위쪽 오른쪽에 보여 준다
      const big = store.cloneNode(false), pic = new Image(), tag = document.createElement("span");
      pic.src = n.image; pic.alt = store.title; tag.textContent = `${store.dataset.name} · ${store.dataset.label}`;
      big.className = "promo"; big.removeAttribute("style"); big.append(pic, tag); ($(".fan") || $(".top .w")).append(big);
      $(".fan")?.removeAttribute("aria-hidden");
    }
  }
}
// 코너별로 보기
const tools = $(".tools");
if (tools) tools.onclick = ev => {
  const b = ev.target.closest("button"); if (!b) return;
  $$("button", tools).forEach(x => x.setAttribute("aria-pressed", x === b));
  $$("#list .item").forEach(i => i.hidden = !!b.value && i.dataset.a !== b.value);
};
// 전단 크게 보기
const box = $("dialog");
if (box) {
  const shots = $$(".pages button"), img = $("img", box); let at = 0;
  const show = n => { at = (n + shots.length) % shots.length; img.src = shots[at].dataset.full; img.alt = $("img", shots[at]).alt; img.parentNode.scrollTo(0, 0); };
  shots.forEach((b, n) => b.onclick = () => { show(n); box.showModal(); });
  $("#x").onclick = img.onclick = () => box.close();
  $("#prev").onclick = () => show(at - 1); $("#next").onclick = () => show(at + 1);
  box.onkeydown = e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); };
}
// 모든 마트에서 상품 찾기
const form = $("form.search");
if (form) {
  const out = $("#found"), list = $("#found .items"), title = $("#found h2"), el = (t, text, cls) => { const e = document.createElement(t); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const find = () => {
    const words = form.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    out.hidden = !words.length; list.replaceChildren(); if (!words.length) return;
    const hits = window.ITEMS.filter(i => (!i.e || i.e >= today) && words.every(w => (i.n + " " + i.m).toLowerCase().includes(w)));
    title.textContent = hits.length ? `'${form.q.value.trim()}' 검색 결과 ${hits.length}개` : `'${form.q.value.trim()}'은(는) 이번 주 전단에 없습니다`;
    for (const i of hits.slice(0, 60)) {
      const card = el("article", "", "item"), fig = el("figure"), img = el("img"), d = el("div"), a = el("a", i.m, "m");
      img.src = i.i; img.alt = ""; img.loading = "lazy"; fig.append(img); if (i.b) fig.append(el("em", i.b));
      a.href = i.u; d.append(a, el("h3", i.n)); if (i.s) d.append(el("small", i.s)); if (i.c) d.append(el("small", i.c, "c"));
      d.append(el("strong", i.p ? i.p + "원" : "가격은 매장에서")); card.append(fig, d); list.append(card);
    }
  };
  form.onsubmit = e => { e.preventDefault(); find(); if (!out.hidden) out.scrollIntoView(); };
  form.q.oninput = find;
}
}
