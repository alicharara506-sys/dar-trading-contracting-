// Entry point: styles, then the WebGL gallery. Without WebGL the server-rendered list stays as the page.
import './base.css';
import './projects.css';

const page = document.querySelector('.pj');
if (page) void import('./gallery.js').then(m => m.mountProjects(/** @type {HTMLElement} */ (page)));
