// Chrome or Mac: one page, the details for the edition the reader picks.
//
// Without this script both editions show, one after the other, and every link
// still works. With it, a pair of tabs shows one at a time. The choice comes
// from ?for=chrome|mac (so the store listing and the release notes can link
// straight to theirs), then from a #chrome / #mac anchor, else Chrome.
(function () {
  var tablist = document.querySelector(".edition-tabs");
  if (!tablist) return;
  var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
  var names = tabs.map(function (tab) { return tab.getAttribute("aria-controls"); });

  function initial() {
    var param = new URLSearchParams(location.search).get("for");
    if (names.indexOf(param) >= 0) return param;
    var hash = location.hash.replace("#", "");
    if (names.indexOf(hash) >= 0) return hash;
    return names[0];
  }

  function select(name, focus) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute("aria-controls") === name;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("on", on);
      if (on && focus) tab.focus();
    });
    var url = new URL(location.href);
    url.searchParams.set("for", name);
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  tablist.hidden = false;
  select(initial(), false);

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(tab.getAttribute("aria-controls"), false); });
    tab.addEventListener("keydown", function (event) {
      var step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      var next = tabs[(i + step + tabs.length) % tabs.length];
      select(next.getAttribute("aria-controls"), true);
    });
  });

  // "Chrome で使う" / "Mac で使う" elsewhere on the page: switch, then scroll,
  // instead of reloading the page.
  Array.prototype.forEach.call(document.querySelectorAll("[data-edition-link]"), function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      select(link.getAttribute("data-edition-link"), false);
      document.getElementById("get").scrollIntoView({ behavior: "smooth" });
    });
  });
})();
