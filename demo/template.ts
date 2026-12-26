import { head, masthead } from '../src/report.js';
import { scenarios } from '../src/scenarios.js';

export const page = `${head(true)}<body><main>${masthead}
<h1>One order, two conversions<span>?</span></h1>
<nav aria-label="Sample scenarios"><small>Test cases</small>${scenarios.map((s) => `<button>${s.title}</button>`).join('')}</nav>
<div class="workspace"><div class="input">
<div class="tools"><label for="capture">Purchase JSON</label><button id="load">Load file ↑</button><input type="file" accept=".json,application/json" id="file" hidden></div>
<textarea id="capture" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="privacy"></textarea>
<p class="privacy" id="privacy">Paste redacted test data. Analysis runs in this tab. Remove personal details and credentials first.</p>
</div><div id="results" role="status" aria-live="polite"></div></div></main>`;
