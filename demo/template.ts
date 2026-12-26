import { head, masthead } from '../src/report.js';
import { scenarios } from '../src/scenarios.js';

const repo = 'https://github.com/alexkolovsky/checkout-inspector';
const campaign =
  'utm_source=checkout-inspector&amp;utm_medium=referral&amp;utm_campaign=checkout-inspector';
const external = 'target="_blank" rel="noopener noreferrer"';

const styles = `
a {color:inherit;text-underline-offset:4px;text-decoration-color:var(--muted)}
a:hover {text-decoration-color:currentColor}
a:focus-visible {outline:3px solid #e16a36;outline-offset:4px}
@media(min-width:761px){.workspace {align-items:start}}
#download {display:inline-flex;align-items:center;gap:9px;border-color:var(--muted)}
#download:hover,.primary:hover {background:var(--accent);color:var(--paper);border-color:var(--accent)}
#download[hidden],#help[hidden],#export[hidden] {display:none}
#export {display:flex;align-items:center;gap:10px 16px;flex-wrap:wrap}
#export p {color:var(--muted);font-size:13px;margin:0;flex:1 1 175px}
#help {display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px 40px;align-items:center;margin-top:36px;padding:30px 0;border-top:1px solid var(--line)}
#help small {color:var(--accent);font-weight:bold;letter-spacing:1.2px}
#help h2 {font:normal clamp(27px,3vw,36px)/1.15 Georgia,serif;letter-spacing:-.03em;margin:10px 0}
#help p {max-width:64ch;margin:0;color:var(--muted);font-size:15px}
.links {display:flex;align-items:center;flex-direction:column;gap:14px;font-size:14px}
.primary {display:inline-block;text-decoration:none;background:var(--ink);color:var(--paper);font-weight:650;padding:13px 18px;border-radius:3px}
footer {display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;border-top:1px solid var(--line);margin-top:12px;padding:20px 0;font-size:14px}
footer div {display:flex;gap:18px;flex-wrap:wrap}
footer small {color:var(--muted)}
@media(max-width:760px){
 #help {display:block;padding:22px 0;margin-top:20px}
 .links {align-items:start;margin-top:18px}
 #export {margin-bottom:10px}
}
@media print {#export,#help,footer{display:none}}
`;

export const page = `${head(true).replace('</style>', styles + '</style>')}<body><main>${masthead}
<h1>One order, two conversions<span>?</span></h1>
<nav aria-label="Sample scenarios"><small>Test cases</small>${scenarios.map((s) => `<button>${s.title}</button>`).join('')}</nav>
<div class="workspace"><div class="input">
<div class="tools"><label for="capture">Purchase JSON</label><button id="load">Load file ↑</button><input type="file" accept=".json,application/json" id="file" hidden></div>
<textarea id="capture" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="privacy"></textarea>
<p class="privacy" id="privacy">Paste redacted test data. Analysis runs in this tab. Remove personal details and credentials first.</p>
</div>
<div>
<div id="results" role="status" aria-live="polite"></div>
<div id="export" hidden>
<button id="download" type="button"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 1v9m-4-4 4 4 4-4M2 11v3h12v-3"/></svg>Download HTML report</button>
<p>IDs use aliases. Review amounts before sharing.</p>
</div>
</div></div>
<aside id="help" aria-labelledby="topic" hidden>
<div><small>Next check</small><h2 id="topic"></h2><p id="advice"></p></div>
<div class="links">
<a class="primary" href="https://kolovsky.dev/contact/?project=checkout-inspector&amp;${campaign}&amp;utm_content=demo_contact" ${external}>Discuss a tracking issue with Alex ↗</a>
<a id="case" ${external}></a>
</div>
</aside>
<footer><small>By Alex Kolovskiy · MIT license</small><div><a href="${repo}/tree/main/src" ${external}>View source ↗</a><a href="${repo}" ${external}>Star on GitHub ↗</a></div></footer>
</main>`;
