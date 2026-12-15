// Table of contents + scroll highlight for legal pages.
(function () {
  var toc = document.querySelector(".legal-toc");
  if (!toc) return;
  var blocks = document.querySelectorAll(".legal-block[id]");
  if (!toc.children.length) {
    blocks.forEach(function (b) {
      var h = b.querySelector("h2");
      if (!h) return;
      var a = document.createElement("a");
      a.href = "#" + b.id;
      a.textContent = h.textContent;
      toc.appendChild(a);
    });
  }
  var links = toc.querySelectorAll("a");
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  blocks.forEach(function (b) { io.observe(b); });
})();
