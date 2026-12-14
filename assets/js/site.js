/* ==========================================================================
   WrindhaOS — shared site behaviour
   Progressive enhancement only: every link and section works without JS.
   ========================================================================== */
(function () {
  "use strict";

  /* Header elevation ------------------------------------------------------ */
  var header = document.querySelector("[data-header]");
  if (header) {
    var updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* Mobile navigation ----------------------------------------------------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  var panel = document.querySelector("[data-nav-panel]");

  if (toggle && panel) {
    var openIcon = toggle.querySelector("[data-icon-open]");
    var closeIcon = toggle.querySelector("[data-icon-close]");

    var setOpen = function (open) {
      panel.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      if (openIcon) openIcon.hidden = open;
      if (closeIcon) closeIcon.hidden = !open;
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panel.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setOpen(false);
    });
  }

  /* Screenshot gallery ---------------------------------------------------- */
  document.querySelectorAll("[data-gallery]").forEach(function (gallery) {
    var track = gallery.querySelector("[data-gallery-track]");
    var prev = gallery.querySelector("[data-gallery-prev]");
    var next = gallery.querySelector("[data-gallery-next]");
    if (!track || !prev || !next) return;

    var step = function () {
      var card = track.querySelector(".screen-card");
      if (!card) return Math.round(track.clientWidth * 0.8);
      var styles = window.getComputedStyle(track);
      var gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
      return card.getBoundingClientRect().width + gap;
    };

    var sync = function () {
      var max = track.scrollWidth - track.clientWidth;
      var overflow = max > 4;
      prev.disabled = !overflow || track.scrollLeft <= 2;
      next.disabled = !overflow || track.scrollLeft >= max - 2;
    };

    prev.addEventListener("click", function () {
      track.scrollBy({ left: -step(), behavior: "smooth" });
    });

    next.addEventListener("click", function () {
      track.scrollBy({ left: step(), behavior: "smooth" });
    });

    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    // The initial button state is set in markup; measuring is deferred until
    // the user scrolls or resizes so it never forces layout during page load.
  });

  /* Reveal on scroll ------------------------------------------------------ */
  var revealItems = document.querySelectorAll("[data-reveal]");
  if (revealItems.length) {
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );

      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    }
  }

  /* Current year ---------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });

  /* Privacy-safe download intent ------------------------------------------ */
  /* Emits a DOM event only. No cookies, identifiers or network requests. A
     future analytics snippet can listen for "wrindha:download" once a
     measurement ID and consent approach are agreed. */
  document.querySelectorAll('a[data-event="download_click"]').forEach(function (link) {
    link.addEventListener("click", function () {
      window.dispatchEvent(
        new CustomEvent("wrindha:download", {
          detail: {
            location: link.getAttribute("data-event-location") || "",
            href: link.href
          }
        })
      );
    });
  });
})();
