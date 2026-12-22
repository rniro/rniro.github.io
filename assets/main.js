/* 軽量演出: transform / opacity / stroke のみ。外部ライブラリなし。 */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ページ上部のスクロール進捗バー（モーション設定に関係なく有効）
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
    if (!reduced && heroEl) {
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

  // 以下は演出のみ。prefers-reduced-motion では実行しない
  if (reduced) return;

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

  // 図の線・ノードにインデックスを付与
  const figure = document.querySelector(".hero-figure");
  if (figure) {
    figure.classList.add("build-ready");
    figure.querySelectorAll(".diagram-edges path").forEach((el, i) => el.style.setProperty("--i", i));
    figure.querySelectorAll(".diagram-nodes rect").forEach((el, i) => el.style.setProperty("--i", i));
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

  // セクション・フッターの区切り線を左から描画
  document.querySelectorAll(".section, .site-footer").forEach((el) => {
    el.classList.add("line-armed");
    observer.observe(el);
  });
})();
