// Single source for the shared site header and footer. Render before page scripts.
(() => {
const home = location.pathname === '/';
const parts = {
  header: `<qb-site-header adventure utilities game-root="#game-app">
    <div class="lp-actions" slot="tools">
        <div class="lp-start-wrap">
          <button class="qb-button qb-button--mint lp-start-trigger" id="get-started-trigger" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="get-started-menu">Get Started</button>
          <div class="lp-start-menu" id="get-started-menu" aria-label="Get started" hidden>
            <a href="/16._qubix_unified_sign_in_sign_up/code.html?next=student">Sign In</a>
            <a href="/16._qubix_unified_sign_in_sign_up/code.html?mode=signup">Sign Up</a>
          </div>
        </div>
        <a class="qb-button qb-button--mint" href="/10._qubix_student_welcome_pin_entry/code.html">Join class</a>
    </div>
  </qb-site-header>`,
  footer: '<qb-site-footer></qb-site-footer>'
};
for (const [name, markup] of Object.entries(parts)) {
 const template = document.createElement('template'); template.innerHTML = markup;
 const fragment = template.content;
 if (!home) fragment.querySelectorAll('a[href^="#"]').forEach(a => a.href = '/' + a.getAttribute('href'));
 document.querySelector(`[data-site-${name}]`).replaceWith(fragment);
}
})();
