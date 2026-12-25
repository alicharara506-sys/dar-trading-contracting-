// Entry point: styles, then the WebGL gallery. Without WebGL the server-rendered list stays as the page.
import './base.css';
import './projects.css';

/** True when the browser can create a WebGL context (tested without keeping one alive). */
function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext(); // release the probe context straight away
    return true;
  } catch {
    return false;
  }
}

const page = document.querySelector('.pj');
if (page && hasWebGL()) {
  // The clipped static list is hidden while the gallery runs: drop its images before the browser starts
  // fetching them (it would download a second copy of every photo, and full-size ones at that). If the
  // gallery chunk fails to load or start, the images are put back so the plain list still shows them.
  const listImgs = [...page.querySelectorAll('.pj-list img')].map(img => {
    const saved = [img.getAttribute('src'), img.getAttribute('srcset')];
    img.removeAttribute('srcset'); img.removeAttribute('src');
    return () => { if (saved[1]) img.setAttribute('srcset', saved[1]); if (saved[0]) img.setAttribute('src', saved[0]); };
  });
  const restoreList = () => listImgs.forEach(fn => fn());
  // the gallery is the big chunk: only fetch it where WebGL works. A failed load or init leaves the static list.
  import('./gallery.js')
    .then(m => { if (!m.mountProjects(/** @type {HTMLElement} */ (page))) restoreList(); })
    .catch(restoreList);
}
