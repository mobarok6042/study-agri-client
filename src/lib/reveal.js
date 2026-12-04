// Fades elements in as they scroll into view. Any element with the class "reveal" gets
// "is-visible" once it is on screen. Elements rendered later (on route changes) are picked up too.
export function startReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );

  const watch = (node) => {
    if (node.matches?.(".reveal:not(.is-visible)")) observer.observe(node);
    node.querySelectorAll?.(".reveal:not(.is-visible)").forEach((el) => observer.observe(el));
  };

  watch(document.body);
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) watch(node);
      });
    }
  }).observe(document.body, { childList: true, subtree: true });
}
