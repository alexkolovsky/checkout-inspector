export const css = `
:root{--paper:#f8f6ee;--ink:#103e32;--line:#ced2c6;--muted:#52645d;--light:#eeeee4;--accent:#a63d15;--white:#fffef9}
*{box-sizing:border-box}
body{background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,sans-serif;margin:0}
main{max-width:1140px;margin:auto;padding:0 4% 60px;overflow-wrap:anywhere}
.standalone{max-width:810px}
header,header div,.stamp,.line,nav,.tools{display:flex;align-items:center}
header,.stamp,.tools{justify-content:space-between}
header{padding:26px 0;border-bottom:1px solid var(--line)}
header div{font:bold 24px Arial;letter-spacing:-1px;gap:10px}
i{display:inline-block;width:24px;height:24px;transform:skew(-18deg);background:repeating-linear-gradient(90deg,currentColor 0 6px,transparent 6px 9px)}
small,code,b,textarea{font:13px/1.55 ui-monospace,monospace}
small{text-transform:uppercase;font-size:12px;letter-spacing:1px;display:block}
header small:before{content:'●';color:#e16a36;margin-right:8px}
h1,h3{font:normal clamp(40px,5.3vw,68px)/1.04 Georgia,serif;letter-spacing:-.045em;margin:36px 0 28px}
h3{font-size:30px;line-height:1.14;letter-spacing:-.025em;margin:12px 0}
span{color:#e16a36}
article{background:var(--white);border-bottom:1px solid var(--line)}
.stamp{background:#103e32;color:#fffdf3;padding:18px 24px;gap:10px}
.stamp small{color:#ceded4}
.slip{padding:6px 24px 18px;border:1px solid var(--line);border-bottom:0}
.line{display:grid;grid-template-columns:1.4fr .8fr 1fr;gap:8px;border-bottom:1px dashed var(--line);padding:16px 0}
.line small{font-size:11px;letter-spacing:0;margin-top:4px}
.line b{justify-self:start;background:var(--light);padding:3px 8px;font-weight:bold}
.line code{text-align:right}
.line b{position:relative}
.different b{color:var(--accent);outline:1px solid var(--accent)}
:is(.same,.different) .line:first-child b:after{content:'=';position:absolute;top:100%;left:50%;transform:translateX(-50%);width:22px;height:51px;background:var(--white);display:grid;place-items:center;font:24px/1 Georgia}
.different .line:first-child b:after{content:'≠'}

.scope,code,.line small,.note,.privacy{color:var(--muted)}
.scope,.privacy,.note{font-size:14px;margin:14px 0 0}
.finding{margin-top:24px;border-left:3px solid #e16a36;padding:0 0 0 18px}
.finding small{color:var(--accent);font-weight:bold}
p{margin:10px 0}
.note{padding:16px 0;border-top:1px solid var(--line)}
nav{gap:8px;flex-wrap:wrap;margin:0 0 26px}
nav small{margin-right:10px}
button{color:inherit;background:transparent;border:1px solid var(--line);padding:10px 14px;cursor:pointer;font:600 14px system-ui;border-radius:3px}
button:hover{border-color:var(--ink)}
button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.workspace{display:grid;grid-template-columns:minmax(0, .91fr) minmax(0,1.09fr);gap:5%}
.tools{height:60px}
.tools button{padding:6px 10px}
textarea{display:block;color:var(--ink);background:var(--white);border:1px solid var(--line);resize:vertical;width:100%;height:425px;padding:16px;font-size:14px}
textarea:focus-visible,button:focus-visible{outline:2px solid #e16a36;outline-offset:2px}
@media(prefers-color-scheme:dark){:root{--paper:#10241e;--ink:#faf8f1;--light:#29483b;--line:#405a51;--accent:#ff9865;--muted:#b7cac1;--white:#172e27;color-scheme:dark}}
@media(max-width:760px){
header small,nav small{display:none}header div{font-size:22px}header{padding:18px 0}
h1{font-size:clamp(32px,8vw,44px);margin:24px 0}
.workspace{display:flex;flex-direction:column-reverse;gap:8px}
nav{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:16px}
nav button{padding:10px 4px;font-size:13px;height:100%}
.stamp{padding:14px 12px;font-size:14px}
.slip{padding:0 12px 14px}.line{grid-template-columns:1.5fr auto 1fr}.line small{font-size:10px}
h3{font-size:25px}textarea{font-size:16px;height:290px}
}
@media print{*{background:white!important;color:black!important}nav,.input{display:none}.workspace{display:block}.line,.finding{break-inside:avoid}}
`;
