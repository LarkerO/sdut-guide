window.MathJax = {
  tex: { inlineMath: [["\\(", "\\)"]], displayMath: [["\\[", "\\]"]] },
  options: { ignoreHtmlClass: ".*|", processHtmlClass: "arithmatex" },
  startup: { typeset: false, pageReady: () => MathJax.typesetPromise() }
};

const viewer = document.createElement("dialog");
viewer.className = "guide-viewer";
viewer.setAttribute("aria-label", "图片预览");
viewer.innerHTML = '<button type="button" aria-label="关闭">×</button><img alt="">';
document.body.append(viewer);
viewer.addEventListener("click", () => viewer.close());

document$.subscribe(() => {
  viewer.close();
  const article = document.querySelector(".md-content__inner");
  if (!article) return;
  if (window.MathJax.typesetPromise) {
    MathJax.startup.promise = MathJax.startup.promise.then(() => {
      MathJax.typesetClear();
      return MathJax.typesetPromise([article]);
    });
  }
  for (const img of article.querySelectorAll("img")) {
    if (img.closest("a, button, .no-zoom, .twemoji, .guide-zoom")) continue;
    img.classList.add("guide-zoom");
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "放大查看 " + img.alt);
    img.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        img.click();
      }
    });
    img.addEventListener("click", () => {
      const preview = viewer.querySelector("img");
      preview.src = img.currentSrc || img.src;
      preview.alt = img.alt;
      viewer.showModal();
    });
  }
});
