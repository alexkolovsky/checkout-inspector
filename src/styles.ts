export const css = `
:root {
  --ink: #181b23;
  --text: #383f4c;
  --muted: #656c7b;
  --line: #e2e5eb;
  --border: #d8dce4;
  --paper: #fff;
  --wash: #f7f8fa;
  --blue: #3454de;
  --red: #c12f32;
  --rose: #fff0ef;
  --amber: #995900;
  --green: #087857;
  --mint: #e5f7ef;
  --mono: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
}
* { box-sizing: border-box }
body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 15px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
main, .bar { width: min(1180px, 91%); margin: auto; overflow-wrap: anywhere }
main { padding-bottom: 36px }
.standalone { max-width: 740px }
.standalone .bar { width: 100%; border-bottom: 1px solid var(--line) }
.standalone > h2 { margin: 32px 0 10px; font-size: 28px }
h1, h2, h3, p { margin: 0 }
svg { flex-shrink: 0 }
.bar, h1, h2, .local, .tools, .tools span, .source, .rule, .rule code, .note {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bar { min-height: 76px; gap: 20px }
h1 { font-size: 22px; line-height: 1.15; letter-spacing: -.045em; margin-right: auto; gap: 10px }
h1 svg, h2 svg { color: var(--blue) }
.local, .tools span, .scope, .rule, .note { font-size: 13px; color: var(--muted) }
.local svg, .tools span svg, .note svg { width: 16px; height: 16px }
.tools { min-height: 56px; margin-bottom: 10px; gap: 16px }
h2, label { font-size: 18px; letter-spacing: -.025em; font-weight: 620; margin-right: auto; gap: 10px }
.tools span { gap: 6px; font-weight: 500 }
.tools .pass { color: var(--green) }
.tools .error, .rule .error { color: var(--red) }
.tools .warning, .rule .warning { color: var(--amber) }

.trace { border: 1px solid var(--border); border-radius: 10px; overflow: hidden }
table { width: 100%; border-collapse: collapse; text-align: left; font-size: 14px }
td, th { padding: 15px 18px; border-bottom: 1px solid var(--line) }
th { background: var(--wash); font-size: 13px; font-weight: 500; padding-block: 10px; color: var(--muted) }
td:nth-child(3), th:nth-child(3) { text-align: center }
td:nth-child(4), th:last-child { text-align: right; font-variant-numeric: tabular-nums }
.source { gap: 12px; font-weight: 600 }
.source svg { color: var(--muted); width: 20px; height: 20px }
.source small { display: block; font-size: 12px; font-weight: 400; color: var(--muted); margin-top: 2px }
code { font: 500 13px/1.5 var(--mono) }
td code { display: inline-block; white-space: nowrap; padding: 2px 7px; border-radius: 4px; background: var(--wash) }
.different code { color: var(--red); background: var(--rose) }
.same code { color: var(--green); background: var(--mint) }
:is(.same,.different) tr:first-child td:nth-child(3) { position: relative }
:is(.same,.different) tr:first-child code::after {
  content: '=';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--paper);
  font: 18px/1 var(--mono);
  width: 24px;
  text-align: center;
}
.different tr:first-child code::after { content: '≠' }
.scope { padding: 13px 18px }
.finding { margin-top: 30px }
.finding + .finding { border-top: 1px solid var(--line); padding-top: 24px }
.rule { flex-wrap: wrap; justify-content: space-between }
.rule code { font-weight: 600; min-width: 0 }
h3 { max-width: 38ch; margin: 12px 0 20px; font-size: 23px; line-height: 1.3; letter-spacing: -.025em; font-weight: 600; text-wrap: balance }
.finding p { max-width: 58ch; color: var(--text); line-height: 1.6; text-wrap: pretty }
.finding strong { display: block; margin-bottom: 4px; color: var(--ink); font-size: 14px; font-weight: 600 }
.note { align-items: flex-start; border-top: 1px solid var(--line); margin-top: 24px; padding-top: 18px }
.note svg { margin-top: 2px }
.trace + .note { border: none; padding: 0; font-size: 15px; color: var(--text) }
.trace + .note svg { color: var(--green); margin-top: 4px }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }

@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --ink: #eff1f6;
    --text: #d1d6e0;
    --muted: #a4abba;
    --line: #303440;
    --border: #3c414e;
    --paper: #181b22;
    --wash: #21252f;
    --blue: #91a6ff;
    --red: #ff8989;
    --rose: #45292e;
    --amber: #f4bd6c;
    --green: #6bdab6;
    --mint: #163830;
  }
}
@media (min-width: 801px) and (max-width: 1060px), (max-width: 540px) {
  td, th, .scope { padding-inline: 10px }
  .source { gap: 7px }
  .source svg { display: none }
  .tools { gap: 10px }
  .bar { min-height: 64px }
  h1 { font-size: 20px }
  h1 svg { width: 26px }
  h2, label { font-size: 16px; gap: 7px }
  h3 { font-size: 21px }
}
@media (max-width: 540px) {
  .local { display: none }
  main, .bar { width: calc(100% - 32px) }
  .tools { min-height: 44px }
  .tools span { gap: 4px; font-size: 12px }
  table { font-size: 13px }
  td, th { padding-inline: 7px }
  .scope { font-size: 12px }
  .finding { margin-top: 22px }
}
@media (max-width: 380px) {
  h2 svg { display: none }
  .tools { gap: 6px }
  td, th { padding-inline: 5px; font-size: 12px }
  td code { font-size: 12px; padding-inline: 4px }
}
@media print {
  * { background: white !important; color: black !important }
  h1 svg path:first-child { fill: black }
  tr, .finding { break-inside: avoid }
}
`;
