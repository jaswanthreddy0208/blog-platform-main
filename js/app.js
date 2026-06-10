/* ============================================================
   app.js — Render function and application boot
   ============================================================ */

/**
 * Re-renders the entire app into #app.
 * Called whenever state changes.
 */
function render() {
  const root = document.getElementById('app');
  if (root) root.innerHTML = buildApp();
}

/* ── Boot ───────────────────────────────────────────────── */

(function boot() {
  initState();
  render();
})();
