const pageMap = {
  home: "index.html",
  spec: "spec.html",
  adopt: "adopt.html",
  faq: "faq.html",
};

const currentPage = document.body.dataset.page;
const currentHref = pageMap[currentPage];

if (currentHref) {
  for (const link of document.querySelectorAll(".site-nav a")) {
    if (link.getAttribute("href") === currentHref) {
      link.setAttribute("aria-current", "page");
    }
  }
}
