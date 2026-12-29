export const css = `
header, nav { border-bottom: 1px solid var(--line) }
.bar a, nav, button, label, #privacy { display: flex; align-items: center; gap: 8px }
.bar a {
  text-decoration: none;
  color: var(--text);
  font-weight: 500;
  font-size: 14px;
  border-left: 1px solid var(--line);
  padding-left: 20px;
  gap: 4px;
}
.bar a svg, button svg, #privacy svg { width: 16px; height: 16px }
button {
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
  background: transparent;
  border: 0;
  padding: 0;
  cursor: pointer;
}
nav { gap: 30px; margin: 18px 0 20px }
nav span { color: var(--muted); font-size: 14px; padding-right: 24px; border-right: 1px solid var(--line) }
nav button { height: 54px; border-bottom: 2px solid transparent; margin-bottom: -1px }
nav button[aria-pressed=true] { color: var(--blue); border-color: currentColor }
.bar a:hover, button:hover { color: var(--blue) }
.workspace { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: 5% }
label { gap: 10px }
label svg { color: var(--blue) }
#load, #download {
  font-size: 13px;
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: 0 1px 2px #172e5010;
  padding: 6px 12px;
}
#load:hover, #download:hover { background: var(--wash) }
#export:not([hidden]) { display: flex; align-items: center; gap: 10px 16px; flex-wrap: wrap; margin-top: 22px }
#export p { color: var(--muted); font-size: 13px; flex: 1 1 180px }
#help:not([hidden]) { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 24px; margin-top: 36px; padding: 28px 0; border-top: 1px solid var(--line) }
#help small { font-weight: 600; color: var(--blue) }
#topic { margin: 6px 0 }
#advice { max-width: 70ch; color: var(--text) }
.links { display: grid; gap: 12px; font-size: 14px; justify-items: start }
a { color: var(--text); text-decoration: none }
a:hover { color: var(--blue); text-decoration: underline; text-underline-offset: 4px }
.primary { color: var(--blue); font-weight: 600 }
footer, footer div { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px }
footer { justify-content: space-between; margin-top: 12px; border-top: 1px solid var(--line); padding-top: 20px; font-size: 13px }
footer small { color: var(--muted); font-size: inherit }
:focus-visible, .editor:focus-within { outline: 2px solid var(--blue); outline-offset: 2px }
.editor {
  --gutter: 0px;
  position: relative;
  background: var(--wash);
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
}
.editor.highlighted { --gutter: 50px }
.editor:not(.highlighted) pre { display: none }
pre, textarea {
  display: block;
  margin: 0;
  padding: 17px 16px;
  border: none;
  background: transparent;
  font: 14px/23px var(--mono);
  font-variant-ligatures: none;
  white-space: pre;
  color: var(--text);
}
pre { position: absolute; inset: 0; overflow: hidden; pointer-events: none }
#numbers { width: var(--gutter); text-align: right; padding-inline: 0 12px; color: var(--muted); border-right: 1px solid var(--line); font-size: 12px }
#highlight, textarea { margin-left: var(--gutter) }
textarea {
  position: relative;
  width: calc(100% - var(--gutter));
  height: clamp(476px, 60vh, 680px);
  resize: vertical;
  outline: none !important;
  caret-color: var(--ink);
}
.editor.highlighted textarea { color: transparent }
#highlight .key { color: #2b52ad }
#highlight .string { color: var(--green) }
#highlight .literal { color: #933f97 }
#privacy { align-items: flex-start; margin-top: 14px; font-size: 13px; color: var(--muted) }
#privacy svg { margin-top: 2px }
.input-error { display: flex; gap: 10px; align-items: baseline; padding: 16px; background: var(--rose); color: var(--red); border-radius: 8px }
.input-error svg { align-self: flex-start; margin-top: 2px }
@media (prefers-color-scheme: dark) {
  #highlight .key { color: #a8c7ff }
  #highlight .literal { color: #e8a0ff }
}
@media (forced-colors: active) {
  #highlight { display: none }
  .editor.highlighted textarea { color: CanvasText }
}
@media (max-width: 800px) {
  #help:not([hidden]) { grid-template-columns: 1fr; margin-top: 24px; padding: 20px 0 }
  .workspace { display: flex; flex-direction: column-reverse; gap: 28px }
  nav { gap: 20px }
  nav span { display: none }
  textarea { height: 340px }
}
@media (max-width: 540px) {
  nav { justify-content: space-between; gap: 6px; margin: 0 0 12px }
  nav button { font-size: 13px; height: 48px }
  nav svg { display: none }
  .bar a { border: none; padding: 0; font-size: 13px }
  .bar { gap: 8px }
  .editor.highlighted { --gutter: 42px }
  pre, textarea { padding-inline: 10px; font-size: 16px }
}
@media (max-width: 380px) {
  nav button { font-size: 12px }
  h1 { font-size: 18px; gap: 6px }
}
@media print {
  nav, .input, .bar a, #export:not([hidden]), #help:not([hidden]), footer { display: none }
  .workspace { display: block }
}
`;
