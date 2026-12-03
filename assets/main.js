/* 軽量ビルド演出: transform / opacity / stroke のみ。外部ライブラリなし。 */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  // 見出しを1文字ずつ span に分け、枠線→塗りつぶしで組み上がらせる
  const buildTargets = document.querySelectorAll("h1, .feature-title, .game-title, .work-item h3");
  buildTargets.forEach((el) => {
    const text = el.textContent.trim();
    if (!text) return;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    [...text].forEach((ch, i) => {
      if (ch === " ") {
        el.appendChild(document.createTextNode(" "));
        return;
      }
      const span = document.createElement("span");
      span.className = "build-char";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--i", i);
      span.textContent = ch;
      el.appendChild(span);
    });
  });

  // ヒーロー名にピクセルブロックの足場を重ねる
  const heroTitle = document.querySelector("h1");
  if (heroTitle) {
    const field = document.createElement("div");
    field.className = "pixel-build";
    field.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 32; i++) {
      const block = document.createElement("i");
      block.style.setProperty("--i", i % 8);
      block.style.setProperty("--row", Math.floor(i / 8));
      field.appendChild(block);
    }
    heroTitle.appendChild(field);
  }

  // 図の線・ノードにインデックスを付与
  const figure = document.querySelector(".hero-figure");
  if (figure) {
    figure.classList.add("build-ready");
    figure.querySelectorAll(".diagram-edges path").forEach((el, i) => el.style.setProperty("--i", i));
    figure.querySelectorAll(".diagram-nodes rect").forEach((el, i) => el.style.setProperty("--i", i));
  }

  // スクロールで各要素が組み上がる（IntersectionObserver のみ）
  const revealTargets = document.querySelectorAll(
    ".section-label, .statement, .about-body, .about-meta, .feature, .work-item, .game, .hero-facts, .site-footer"
  );
  revealTargets.forEach((el) => {
    el.classList.add("reveal");
    const siblings = [...el.parentElement.children].filter((n) => n.classList.contains("reveal"));
    el.style.setProperty("--d", Math.max(0, siblings.indexOf(el)));
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  revealTargets.forEach((el) => observer.observe(el));
  if (figure) observer.observe(figure);
})();
