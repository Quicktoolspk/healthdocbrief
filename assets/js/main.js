// HealthDocBrief — small UI helpers (no dependencies)
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  var topicSearch = document.getElementById('topic-search');
  var topicGrid = document.getElementById('topic-grid');
  var topicEmpty = document.getElementById('topic-empty');
  if (topicSearch && topicGrid && topicEmpty) {
    var topicCards = topicGrid.querySelectorAll('.topic-card');
    topicSearch.addEventListener('input', function () {
      var query = topicSearch.value.trim().toLowerCase();
      var visibleCount = 0;
      topicCards.forEach(function (card) {
        var matches = card.textContent.toLowerCase().indexOf(query) !== -1;
        card.hidden = !matches;
        if (matches) visibleCount++;
      });
      topicEmpty.hidden = visibleCount > 0;
    });
  }
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var subject = '[' + f.get('topic') + '] ' + (f.get('subject') || 'Message from HealthDocBrief website');
      var body = 'Name: ' + f.get('name') + '\nEmail: ' + f.get('email') + '\n\n' + f.get('message');
      window.location.href = 'mailto:contact.healthdocbrief@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  // ---- Table of contents + reading time (article pages) ----
  var body = document.querySelector('.article-body');
  if (body) {
    var toc = document.getElementById('toc-list');
    var heads = body.querySelectorAll('h2[id], h2:not(.no-toc)');
    if (toc) {
      var n = 0;
      body.querySelectorAll('h2').forEach(function (h) {
        if (h.closest('.takeaways, .see-doctor, .sources, .related')) return;
        if (!h.id) { n++; h.id = 'section-' + n; }
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent;
        li.appendChild(a); toc.appendChild(li);
      });
    }
    var words = (body.innerText || '').trim().split(/\s+/).length;
    var mins = Math.max(1, Math.round(words / 220));
    document.querySelectorAll('[data-reading-time]').forEach(function (el) { el.textContent = mins + ' min read'; });
  }

  // ---- Cookie consent (stores choice; load analytics/ads only after "accepted") ----
  var KEY = 'hdb-consent';
  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  window.hdbOnConsent = function () {
    // TODO (after Search Console/analytics/AdSense are approved):
    // load Google Analytics / AdSense scripts here. This runs only when the visitor accepted.
  };
  var banner = document.getElementById('consent');
  var choice = getChoice();
  if (choice === 'accepted') { window.hdbOnConsent(); }
  else if (banner && !choice) { banner.hidden = false; }
  if (banner) {
    banner.querySelector('.accept').addEventListener('click', function () { setChoice('accepted'); banner.hidden = true; window.hdbOnConsent(); });
    banner.querySelector('.decline').addEventListener('click', function () { setChoice('declined'); banner.hidden = true; });
  }
})();
