/* 軽量ビルド演出: transform / opacity / stroke のみ。外部ライブラリなし。 */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  const mobile = window.matchMedia("(max-width: 640px)").matches;

  // 起動時ピクセルワイプ（斜めにブロックが消えて中身が現れる。transform のみ）
  const boot = document.createElement("div");
  boot.className = "boot";
  boot.setAttribute("aria-hidden", "true");
  const bootCols = mobile ? 6 : 12;
  const bootRows = mobile ? 10 : 8;
  boot.style.setProperty("--cols", bootCols);
  boot.style.setProperty("--rows", bootRows);
  for (let r = 0; r < bootRows; r++) {
    for (let c = 0; c < bootCols; c++) {
      const block = document.createElement("i");
      block.style.setProperty("--d", r + c);
      boot.appendChild(block);
    }
  }
  document.body.appendChild(boot);
  setTimeout(() => boot.remove(), 1600);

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

  // 見出しを1文字ずつ span に分け、表示時に枠線→塗りつぶしで組み上がらせる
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
    el.classList.add("build-target");
    observer.observe(el);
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
    // 線の上をデータが流れる破線レイヤー（stroke のみ）
    const edges = figure.querySelector(".diagram-edges");
    if (edges) {
      const flow = edges.cloneNode(true);
      flow.classList.remove("diagram-edges");
      flow.classList.add("diagram-flow");
      edges.after(flow);
    }
    observer.observe(figure);
  }

  // スクロールで各要素が組み上がる
  const revealTargets = document.querySelectorAll(
    ".section-label, .statement, .about-body, .about-meta, .feature, .work-entry, .work-item, .game, .lab-intro, .lab-spec, .hero-facts, .site-footer"
  );
  revealTargets.forEach((el) => {
    el.classList.add("reveal");
    const siblings = [...el.parentElement.children].filter((n) => n.classList.contains("reveal"));
    el.style.setProperty("--d", Math.max(0, siblings.indexOf(el)));
    observer.observe(el);
  });

  // セクション・フッターの区切り線を左から描画（JS・アニメ許可時のみ。それ以外は通常ボーダー）
  document.querySelectorAll(".section, .site-footer").forEach((el) => {
    el.classList.add("line-armed");
    observer.observe(el);
  });

  // ヒーローに漂うピクセル（transform のみ、低速）
  const hero = document.querySelector(".hero");
  if (hero) {
    const ambient = document.createElement("div");
    ambient.className = "pixel-ambient";
    ambient.setAttribute("aria-hidden", "true");
    const count = mobile ? 6 : 14;
    for (let i = 0; i < count; i++) {
      const block = document.createElement("i");
      block.style.setProperty("--x", (i * 37) % 97);
      block.style.setProperty("--y", (i * 61) % 83);
      block.style.setProperty("--d", i * (mobile ? 1.4 : 0.7));
      ambient.appendChild(block);
    }
    hero.appendChild(ambient);

    // スマホだけに軽いスクロール誘導を出す
    if (mobile) {
      const cue = document.createElement("div");
      cue.className = "scroll-cue";
      cue.setAttribute("aria-hidden", "true");
      cue.innerHTML = "<span>SCROLL</span><i></i>";
      hero.appendChild(cue);
    }
  }

  // セクション間に流れるテープ（2枚複製でシームレス）
  const about = document.getElementById("about");
  if (about) {
    const ticker = document.createElement("div");
    ticker.className = "ticker";
    ticker.setAttribute("aria-hidden", "true");
    const items =
      "SERVER OPS / DOCKER / VIRTUAL MACHINES / VIRTUAL NETWORKS / AI AGENTS / MINECRAFT / ";
    ticker.innerHTML = `<div class="ticker-track"><span>${items}</span><span>${items}</span></div>`;
    about.before(ticker);
  }

  // ページ上部のスクロール進捗バー
  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<i></i>";
  document.body.appendChild(progress);
  const heroEl = document.querySelector(".hero");
  const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  const navSections = navLinks
    .map((link) => ({ link, sec: document.querySelector(link.hash) }))
    .filter(({ sec }) => sec);
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.firstElementChild.style.setProperty("--p", value);
    // ヒーローの緩やかなパララックス（transform のみ・上限つき）
    if (heroEl) {
      heroEl.style.setProperty("--hpar", Math.min(window.scrollY, 700) * 0.06 + "px");
    }
    // ナビの現在地（header 直下を通過した最後のセクション）
    // 基準線は scroll-padding-top と揃える（ナビから飛んだ着地位置でそのセクションが点灯する）
    const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 96;
    let currentId = "";
    navSections.forEach(({ link, sec }) => {
      if (sec.getBoundingClientRect().top <= line + 1) currentId = link.hash.slice(1);
    });
    // ページ最下部では最終セクションが基準線に届かないため強制
    if (
      navSections.length &&
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
    ) {
      currentId = navSections[navSections.length - 1].link.hash.slice(1);
    }
    navLinks.forEach((link) => {
      const on = link.hash.slice(1) === currentId;
      link.classList.toggle("is-current", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );
  update();
})();
