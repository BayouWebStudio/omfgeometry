/* OMF Monolith | shared partials, lightbox & helpers
   Renders the masthead and footer into [data-masthead] / [data-colophon].
   Loads artist data and exposes window.OMF.{init, loadArtists, cleanName, imgURL, city, openLightbox}.
*/
(function(){
  const ROOT = '/';

  function el(html){ const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  function renderMasthead(active){
    const html = `
      <header class="masthead">
        <div class="masthead__top">
          <div class="masthead__meta" style="white-space:nowrap">
            <a href="${ROOT}magazine.html" style="color:var(--gilt)">Issue 001</a>
            <a href="${ROOT}magazine.html#issue-002">Issue 002 Soon</a>
          </div>
          <a href="${ROOT}index.html" class="masthead__brand">
            <div class="masthead__brand-mark">
              <img class="masthead__logo" src="${ROOT}images/omf-logo.png" alt="OMF Geometry logo">
              <div>
                <div class="masthead__title"><b>OMF</b> <i>Geometry</i></div>
                <div class="masthead__sub">A Journal of Geometric Tattoo</div>
              </div>
            </div>
          </a>
          <div class="masthead__meta masthead__meta--right">
            <a href="https://instagram.com/omfgeometry" target="_blank" rel="noopener">Instagram</a>
            <a href="${ROOT}submit.html">Submit</a>
          </div>
        </div>
        <nav class="masthead__nav" aria-label="Primary">
          <a href="${ROOT}index.html" data-nav="home">Front Page</a>
          <a href="${ROOT}magazine.html" data-nav="magazine">Magazine</a>
          <a href="${ROOT}directory.html" data-nav="directory">Directory</a>
          <a href="${ROOT}map.html" data-nav="map">Atlas</a>
          <a href="${ROOT}blog/index.html" data-nav="blog">Journal</a>
          <a href="${ROOT}submit.html" data-nav="submit">Submit</a>
          <a href="${ROOT}about.html" data-nav="about">About</a>
        </nav>
      </header>`;
    const node = el(html);
    if(active) node.querySelector(`[data-nav="${active}"]`)?.classList.add('active');
    return node;
  }

  function renderColophon(){
    return el(`
      <footer class="colophon">
        <div class="colophon__inner">
          <div>
            <div class="colophon__brand">OMF <em>Geometry</em></div>
            <p class="colophon__tag">An ongoing record of geometric tattoo work — sacred geometry, dotwork, mandala, blackwork — curated by hand by Raúl Wesche and OMF Editorial.</p>
          </div>
          <div>
            <h4>Sections</h4>
            <ul>
              <li><a href="${ROOT}index.html">Front Page</a></li>
              <li><a href="${ROOT}magazine.html">Magazine</a></li>
              <li><a href="${ROOT}directory.html">Directory (130 Artists)</a></li>
              <li><a href="${ROOT}map.html">World Atlas</a></li>
              <li><a href="${ROOT}blog/index.html">Journal &amp; Interviews</a></li>
            </ul>
          </div>
          <div>
            <h4>Take Part</h4>
            <ul>
              <li><a href="${ROOT}submit.html">Submit for Directory / Issue 002</a></li>
              <li><a href="https://instagram.com/omfgeometry" target="_blank" rel="noopener">Tag @omfgeometry on Instagram</a></li>
              <li><a href="${ROOT}about.html">About OMF Geometry</a></li>
              <li><a href="${ROOT}llms.txt">AI &amp; Research Index (llms.txt)</a></li>
            </ul>
          </div>
          <div>
            <h4>Print Editions</h4>
            <ul>
              <li><a href="${ROOT}magazine.html" style="color:var(--gilt)">Issue 001 · In Print ($22)</a></li>
              <li><a href="${ROOT}magazine.html#issue-002" style="color:var(--text-soft)">Issue 002 · In Production</a></li>
            </ul>
          </div>
        </div>
        <div class="colophon__legal">
          <span>© ${new Date().getFullYear()} OMF Geometry</span>
          <span>Studio Family: <a href="https://wesche.com" style="color:inherit">Raúl Wesche</a> · <a href="https://vesica.studio" style="color:inherit">Vesica Studio</a> · <a href="https://eternowebstudio.com" style="color:inherit">Eterno Web Studio</a></span>
          <span>Set in Cormorant · Inter Tight · Space Mono</span>
        </div>
      </footer>`);
  }

  // Reusable Lightbox for magazine spreads & artwork previews
  let lbEl = null;
  function ensureLightbox(){
    if(lbEl) return lbEl;
    lbEl = el(`
      <div id="omf-lightbox" role="dialog" aria-modal="true" style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(10,9,8,0.94);backdrop-filter:blur(8px);padding:24px;align-items:center;justify-content:center;flex-direction:column;gap:14px;">
        <button type="button" id="omf-lb-close" aria-label="Close preview" style="position:absolute;top:20px;right:24px;background:transparent;border:1px solid rgba(245,241,232,0.28);color:#f5f1e8;font:700 11px/1 'Space Mono',monospace;letter-spacing:0.2em;text-transform:uppercase;padding:10px 16px;cursor:pointer;">Close ✕</button>
        <img id="omf-lb-img" src="" alt="" style="max-height:80vh;max-width:92vw;object-fit:contain;box-shadow:0 24px 80px rgba(0,0,0,0.75);border:1px solid rgba(245,241,232,0.14);">
        <div style="text-align:center;max-width:640px;">
          <div id="omf-lb-title" style="font:italic 400 24px/1.2 'Cormorant Garamond',serif;color:#f5f1e8;"></div>
          <div id="omf-lb-cap" style="margin-top:6px;font:400 12px/1.5 'Space Mono',monospace;color:#8a8278;letter-spacing:0.08em;"></div>
        </div>
      </div>`);
    document.body.appendChild(lbEl);
    function close(){ lbEl.style.display = 'none'; }
    lbEl.addEventListener('click', (e)=>{ if(e.target === lbEl) close(); });
    lbEl.querySelector('#omf-lb-close').addEventListener('click', close);
    document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && lbEl.style.display === 'flex') close(); });
    return lbEl;
  }

  function openLightbox(src, title, caption){
    const box = ensureLightbox();
    box.querySelector('#omf-lb-img').src = src;
    box.querySelector('#omf-lb-img').alt = title || '';
    box.querySelector('#omf-lb-title').textContent = title || '';
    box.querySelector('#omf-lb-cap').textContent = caption || '';
    box.style.display = 'flex';
  }

  // Clean weird emoji/symbols from artist names
  function cleanName(n){ return (n||'').replace(/[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu,'').replace(/[•●▪ૐ]/g,'').trim() || 'Untitled'; }
  function imgURL(p){ if(!p) return ''; if(p.startsWith('http')) return p; const sub = location.pathname.split('/').filter(Boolean).length > 1 || /\/(artists|blog)\//.test(location.pathname); return (sub?'../':'') + p.replace(/^\//,''); }

  function city(loc){
    if(!loc) return '';
    return loc.split(',')[0].trim();
  }

  async function loadArtists(){
    const inSub = location.pathname.split('/').filter(Boolean).length > 1 || /\/(artists|blog)\//.test(location.pathname);
    const url = inSub ? '../data/artists_v2.json' : 'data/artists_v2.json';
    const r = await fetch(url).catch(()=>null);
    if(!r || !r.ok) return [];
    const data = await r.json();
    const COUNTRY_FIX = {
      'Brasil':'Brazil','Pennsylvania':'United States','Alberta':'Canada',
      'Algorithm Tattoo & Fine Arts':'United States','Domfront 61700':'France',
      'Israël':'Israel','USA':'United States','UK':'United Kingdom'
    };
    return data.map(a => ({
      ...a,
      name: cleanName(a.name),
      country: COUNTRY_FIX[a.country] || a.country || 'Unknown',
      image: imgURL(a.image),
      gallery: (a.gallery||[]).map(imgURL),
      city: city(a.location),
    }));
  }

  function init(active){
    const m = document.querySelector('[data-masthead]');
    if(m) m.replaceWith(renderMasthead(active));
    const c = document.querySelector('[data-colophon]');
    if(c) c.replaceWith(renderColophon());
    // Auto-bind [data-lightbox] triggers
    document.querySelectorAll('[data-lightbox]').forEach(node => {
      node.style.cursor = 'zoom-in';
      node.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(node.getAttribute('data-lightbox'), node.getAttribute('data-title'), node.getAttribute('data-caption'));
      });
    });
  }

  window.OMF = { init, loadArtists, cleanName, imgURL, city, openLightbox };
})();
