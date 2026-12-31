// 첫 화면의 전단 석 장: 새로 고칠 때마다 다른 마트로 바꾼다. 같은 계열(롯데마트·맥스·슈퍼)은 한 장만 넣는다
{
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const draw = () => { const seen = new Set(); return mix([...FAN]).filter(f => !seen.has(f.m) && seen.add(f.m)).slice(0, 3).map(f => f.i); };
  let last = ""; try { last = localStorage.getItem("fan") || ""; } catch {}
  let pick = draw();
  const key = p => [...p].sort().join();
  for (let n = 0; n < 30 && key(pick) === last; n++) pick = draw();      // 바로 앞과 같은 조합은 피한다
  try { localStorage.setItem("fan", key(pick)); } catch {}
  for (const src of pick) { const img = new Image(); img.src = src; img.alt = ""; document.querySelector(".fan").append(img); }
}
