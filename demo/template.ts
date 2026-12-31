import { head, masthead } from '../src/report.js';
import { icon } from '../src/icons.js';
import { scenarios } from '../src/scenarios.js';
import { css } from './styles.js';

const repo = 'https://github.com/alexkolovsky/checkout-inspector';
const campaign =
  'utm_source=checkout-inspector&amp;utm_medium=referral&amp;utm_campaign=checkout-inspector';
const external = 'target="_blank" rel="noopener noreferrer"';

const symbols = ['split', 'merge', 'ga4'] as const;
export const page = `${head(css)}<body>
<header><div class="bar">${masthead}
<a href="${repo}" ${external}>GitHub ${icon('external')}</a>
</div></header>
<main>
<nav aria-label="Sample scenarios"><span>Test cases</span>
${scenarios.map((s, i) => `<button>${icon(symbols[i]!)}${s.title}</button>`).join('')}
</nav>
<div class="workspace">
<section class="input">
<div class="tools"><label for="capture">${icon('code')}Purchase JSON</label>
<button id="load">${icon('upload')}Load file</button>
<input type="file" accept=".json,application/json" id="file" hidden></div>
<div class="editor">
<pre id="numbers" aria-hidden="true"></pre><pre id="highlight" aria-hidden="true"></pre>
<textarea id="capture" spellcheck="false" wrap="off" autocapitalize="off" autocomplete="off" aria-describedby="privacy"></textarea>
</div>
<p id="privacy">${icon('lock')}Remove personal data and credentials before pasting.</p>
</section>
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
<a class="primary" href="https://kolovskiy.com/contact/?project=checkout-inspector&amp;${campaign}&amp;utm_content=demo_contact" ${external}>Discuss a tracking issue with Alex ↗</a>
<a id="case" ${external}></a>
</div>
</aside>
<footer><small>By Alex Kolovskiy · MIT license</small><div><a href="${repo}/tree/main/src" ${external}>View source ↗</a><a href="${repo}" ${external}>Star on GitHub ↗</a></div></footer>
</main>`;
