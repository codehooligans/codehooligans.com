// Email is stored ROT13-shifted and assembled at runtime so it never
// appears as plain text in the page source, cutting down on scraper bots.
function rot13(str) {
  return str.replace(/[a-zA-Z]/g, function (c) {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const encoded = "cnhy@pbqrubbyvtnaf.pbz";
  const email = rot13(encoded);
  document.querySelectorAll(".email-link").forEach(function (link) {
    link.href = "mailto:" + email;
  });

  const yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Sections act like separate pages: only the one named in the URL hash is
  // shown, and <body data-section> switches the theme to match. Without JS,
  // every section stays visible as one long page.
  const sections = Array.from(document.querySelectorAll(".section"));
  const navLinks = document.querySelectorAll(".site-nav a");
  const ids = sections.map(function (s) { return s.id; });
  document.documentElement.classList.add("js");

  function showSection(id, moveFocus) {
    if (!ids.includes(id)) id = ids[0];

    sections.forEach(function (s) {
      s.hidden = s.id !== id;
    });
    navLinks.forEach(function (a) {
      if (a.dataset.nav === id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.body.dataset.section = id;

    if (moveFocus) {
      window.scrollTo(0, 0);
      const heading = document.querySelector("#" + id + " h2");
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  // Hash links would normally jump-scroll to the section; take over so the
  // page swaps content and stays at the top, while keeping history working.
  document.addEventListener("click", function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    if (!ids.includes(id)) return;
    e.preventDefault();
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    showSection(id, true);
  });

  window.addEventListener("popstate", function () {
    showSection(location.hash.slice(1), true);
  });

  // A direct link like /#enjoy makes the browser jump to that anchor before
  // this runs; reset so the page opens at the top with the banner visible.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  showSection(location.hash.slice(1), false);
  window.scrollTo(0, 0);
  window.addEventListener("load", function () { window.scrollTo(0, 0); });
});
