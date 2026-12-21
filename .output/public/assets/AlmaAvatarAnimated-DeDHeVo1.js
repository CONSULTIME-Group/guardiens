import{r as e}from"./rolldown-runtime-hePW80VL.js";import{t}from"./react-CuOmR4mE.js";import{t as n}from"./jsx-runtime-NZYk81nU.js";import{t as r}from"./utils-_-3Ly2n9.js";var i=e(t(),1),a=n(),o={nouvelle:null,eveillee:null,complice:null,fidele:null},s={nouvelle:.9,eveillee:1.05,complice:1.2,fidele:1.4},c={nouvelle:`ring-muted-foreground/40`,eveillee:`ring-sky-500/50`,complice:`ring-primary/60`,fidele:`ring-amber-500/70`},l={nouvelle:`ring-1`,eveillee:`ring-2`,complice:`ring-2`,fidele:`ring-4`},u=`#DCC9A6`,d=`#F2EADA`,f=`#FDF9F0`,p=`#C9B492`,m=`#E0D0B2`,h=`#F0E5D0`,g=`#BBA687`,_=`#FDF9F0`,v=`#3E3225`,y=`#241A11`,b=`#FFFFFF`,ee=`#3E3225`,x=`#3E3225`,S=`#EE9AA6`,C=`#D99B72`,w=`rgba(20, 15, 10, 0.16)`,T=`#CFB98F`,E=`#B9A176`,D=`#A88F6A`,O=`#4FA3D8`,te=`#2D6A4F`,ne=`#E4A62A`,re=`#B9821A`,k=`
[data-alma-animated] .alma-part { transform-box: fill-box; transform-origin: center; }
[data-alma-animated] .alma-head-sway  { transform-origin: 50% 75%; }
[data-alma-animated] .alma-head-mood  { transform-origin: 50% 75%; }
[data-alma-animated] .alma-body-breath{ transform-origin: 50% 90%; }
[data-alma-animated] .alma-body-mood  { transform-origin: 50% 90%; }
[data-alma-animated] .alma-ear-l      { transform-origin: 50% 15%; }
[data-alma-animated] .alma-ear-r      { transform-origin: 50% 15%; }
[data-alma-animated] .alma-toupet     { transform-origin: 50% 100%; }
[data-alma-animated] .alma-tail-base  { transform-origin: 90% 90%; }
[data-alma-animated] .alma-tail-mood  { transform-origin: 90% 90%; }
[data-alma-animated] .alma-eyes       { transform-origin: 50% 50%; }
[data-alma-animated] .alma-eyelid     { transform-origin: 50% 0%; transform: scaleY(0); }
[data-alma-animated] .alma-tongue     { transform-origin: 50% 0%; transform: scaleY(0); opacity: 0; }
[data-alma-animated] .alma-shadow     { transform-origin: 50% 50%; }
[data-alma-animated] .alma-burst      { transform-origin: 50% 75%; }

/* L'étincelle bleue : couche d'interface posée DEVANT elle, en haut à
   droite, hors de sa silhouette. Elle scintille plus vite quand Alma
   cherche, et s'éteint quand elle dort. */
[data-alma-animated] .alma-etincelle { transform-box: view-box; transform-origin: 87px 13px; opacity: 0.85; transition: opacity 0.4s ease; }

@media (prefers-reduced-motion: no-preference) {
  [data-alma-animated] .alma-body-breath { animation: alma-breathe 4.2s ease-in-out infinite; }
  [data-alma-animated] .alma-head-sway   { animation: alma-head-sway 5.5s ease-in-out infinite; }
  [data-alma-animated] .alma-shadow      { animation: alma-shadow 4.2s ease-in-out infinite; }
  [data-alma-animated] .alma-eyelid-l    { animation: alma-blink-l 5.3s ease-in-out infinite; }
  [data-alma-animated] .alma-eyelid-r    { animation: alma-blink-r 5.3s ease-in-out infinite; }
  [data-alma-animated] .alma-ear-l       { animation: alma-ear-idle-l 6.5s ease-in-out infinite; }
  [data-alma-animated] .alma-ear-r       { animation: alma-ear-idle-r 6.5s ease-in-out infinite; }
  [data-alma-animated] .alma-toupet      { animation: alma-toupet 6s ease-in-out infinite; }
  [data-alma-animated] .alma-tail-base   { animation: alma-tail-slow 3.4s ease-in-out infinite; }

  [data-alma-animated] .alma-etincelle   { animation: alma-scintille 3.6s ease-in-out infinite; }

  [data-alma-animated][data-mood="gentle"]    .alma-body-breath { animation-duration: 6.5s; }
  [data-alma-animated][data-mood="gentle"]    .alma-head-sway   { animation-duration: 7.5s; }

  [data-alma-animated][data-mood="attentive"] .alma-head-mood   { animation: alma-tilt 2.4s ease-in-out infinite; }
  [data-alma-animated][data-mood="attentive"] .alma-ear-l       { animation: alma-ear-perk-l 2.4s ease-in-out infinite; }
  [data-alma-animated][data-mood="attentive"] .alma-ear-r       { animation: alma-ear-perk-r 2.4s ease-in-out infinite; }
  [data-alma-animated][data-mood="attentive"] .alma-tail-mood   { animation: alma-tail-wag 0.7s ease-in-out infinite; }
  [data-alma-animated][data-mood="attentive"] .alma-etincelle   { animation-duration: 2.2s; }

  [data-alma-animated][data-mood="thinking"]  .alma-head-mood   { animation: alma-tilt-slow 3.2s ease-in-out infinite; }
  [data-alma-animated][data-mood="thinking"]  .alma-eyes        { animation: alma-eyes-scan 3.2s ease-in-out infinite; }
  [data-alma-animated][data-mood="thinking"]  .alma-etincelle   { animation-duration: 1.1s; }

  [data-alma-animated][data-mood="happy"]     .alma-body-mood   { animation: alma-bounce 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) infinite; }
  [data-alma-animated][data-mood="happy"]     .alma-head-mood   { animation: alma-head-happy 0.55s ease-out infinite; }
  [data-alma-animated][data-mood="happy"]     .alma-tail-mood   { animation: alma-tail-wag 0.32s ease-in-out infinite; }
  [data-alma-animated][data-mood="happy"]     .alma-tongue      { animation: alma-tongue 1.1s ease-in-out infinite; }
  [data-alma-animated][data-mood="happy"]     .alma-etincelle   { animation-duration: 1.6s; }

  [data-alma-animated][data-mood="playful"]   .alma-body-mood   { animation: alma-wiggle 0.7s ease-in-out infinite; }
  [data-alma-animated][data-mood="playful"]   .alma-tail-mood   { animation: alma-tail-wag 0.3s ease-in-out infinite; }
  [data-alma-animated][data-mood="playful"]   .alma-head-mood   { animation: alma-head-happy 0.95s ease-in-out infinite; }
  [data-alma-animated][data-mood="playful"]   .alma-tongue      { animation: alma-tongue 0.95s ease-in-out infinite; }
  [data-alma-animated][data-mood="playful"]   .alma-etincelle   { animation-duration: 1.4s; }

  [data-alma-animated][data-mood="sleepy"]    .alma-body-breath { animation-duration: 7.5s; }
  [data-alma-animated][data-mood="sleepy"]    .alma-eyelid      { transform: scaleY(0.7); animation: none; }
  [data-alma-animated][data-mood="sleepy"]                      { opacity: 0.88; }
  [data-alma-animated][data-mood="sleepy"]    .alma-etincelle   { animation: none; opacity: 0.18; }

  /* Intensité par stade */
  [data-alma-animated][data-stage="nouvelle"] .alma-body-breath { animation-duration: 5.2s; }
  [data-alma-animated][data-stage="eveillee"] .alma-body-breath { animation-duration: 4.2s; }
  [data-alma-animated][data-stage="eveillee"] .alma-tail-base   { animation-duration: 3.4s; }
  [data-alma-animated][data-stage="complice"] .alma-body-breath { animation-duration: 3.4s; }
  [data-alma-animated][data-stage="complice"] .alma-tail-base   { animation-duration: 2.6s; }
  [data-alma-animated][data-stage="complice"] .alma-tail-mood   { animation: alma-tail-wag 1.4s ease-in-out infinite; }
  [data-alma-animated][data-stage="fidele"]   .alma-body-breath { animation-duration: 2.8s; }
  [data-alma-animated][data-stage="fidele"]   .alma-tail-base   { animation-duration: 2.0s; }
  [data-alma-animated][data-stage="fidele"]   .alma-tail-mood   { animation: alma-tail-wag 0.9s ease-in-out infinite; }
  [data-alma-animated][data-stage="fidele"]   .alma-ear-l       { animation: alma-ear-perk-l 3.2s ease-in-out infinite; }
  [data-alma-animated][data-stage="fidele"]   .alma-ear-r       { animation: alma-ear-perk-r 3.2s ease-in-out infinite; }
}

@keyframes alma-breathe    { 0%,100% { transform: scale(1); } 50% { transform: scale(1.025, 1.035); } }
@keyframes alma-shadow     { 0%,100% { transform: scaleX(1); opacity: 1; } 50% { transform: scaleX(1.06); opacity: 0.82; } }
@keyframes alma-head-sway  { 0%,100% { transform: translateY(0) rotate(0deg); } 40% { transform: translateY(-0.5px) rotate(1.2deg); } 70% { transform: translateY(-0.3px) rotate(-1deg); } }
@keyframes alma-tilt       { 0%,100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
@keyframes alma-tilt-slow  { 0%,100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
@keyframes alma-head-happy { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-1.6px) rotate(-3deg); } }
@keyframes alma-bounce     { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-2.6px) scale(1.03); } }
@keyframes alma-wiggle     { 0%,100% { transform: rotate(0deg); } 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }
@keyframes alma-tail-slow  { 0%,100% { transform: rotate(-10deg); } 50% { transform: rotate(10deg); } }
@keyframes alma-tail-wag   { 0%,100% { transform: rotate(-22deg); } 50% { transform: rotate(22deg); } }
@keyframes alma-ear-idle-l { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-2deg); } }
@keyframes alma-ear-idle-r { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(2deg); } }
@keyframes alma-ear-perk-l { 0%,100% { transform: rotate(0deg) translateY(0); } 50% { transform: rotate(-8deg) translateY(-1.2px); } }
@keyframes alma-ear-perk-r { 0%,100% { transform: rotate(0deg) translateY(0); } 50% { transform: rotate(8deg) translateY(-1.2px); } }
@keyframes alma-toupet     { 0%,100% { transform: rotate(3deg); } 50% { transform: rotate(-4deg); } }
@keyframes alma-blink-l    { 0%,91%,100% { transform: scaleY(0); } 93%,94.5% { transform: scaleY(1); } }
@keyframes alma-blink-r    { 0%,91.5%,100% { transform: scaleY(0); } 93.5%,95% { transform: scaleY(1); } }
@keyframes alma-eyes-scan  { 0%,100% { transform: translateX(-0.8px); } 50% { transform: translateX(0.8px); } }
@keyframes alma-tongue     { 0% { transform: scaleY(0); opacity: 0; } 40%,70% { transform: scaleY(1); opacity: 1; } 100% { transform: scaleY(0); opacity: 0; } }
@keyframes alma-scintille  { 0%,100% { transform: scale(1) rotate(0deg); opacity: 0.8; } 50% { transform: scale(1.18) rotate(12deg); opacity: 1; } }

/* Vie non linéaire : pirouette et pounce, jouées une fois, à intervalle
   aléatoire. La classe est posée puis retirée par le composant. */
@media (prefers-reduced-motion: no-preference) {
  [data-alma-animated][data-burst="pirouette"] .alma-burst { animation: alma-pirouette 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) 1; }
  [data-alma-animated][data-burst="pounce"]    .alma-burst { animation: alma-pounce 0.6s ease-out 1; }
}

@keyframes alma-pirouette {
  0%   { transform: rotate(0deg) translateY(0) scale(1, 1); }
  20%  { transform: rotate(90deg) translateY(-4px) scale(0.97, 1.05); }
  55%  { transform: rotate(230deg) translateY(-6px) scale(0.96, 1.06); }
  85%  { transform: rotate(360deg) translateY(0) scale(1.1, 0.9); }
  100% { transform: rotate(360deg) translateY(0) scale(1, 1); }
}

@keyframes alma-pounce {
  0%   { transform: translate(0, 0) rotate(0deg); }
  25%  { transform: translate(2.5px, 1.5px) rotate(3deg); }
  50%  { transform: translate(0, 0) rotate(0deg); }
  75%  { transform: translate(2.5px, 1.5px) rotate(3deg); }
  100% { transform: translate(0, 0) rotate(0deg); }
}
`;function A(e,t,n,r,i,a=0){let o=[];for(let i=0;i<r;i++){let s=a+i/r*Math.PI*2;o.push([e+Math.cos(s)*n,t+Math.sin(s)*n])}let s=2*n*Math.sin(Math.PI/r),c=(s*s/4+i*i)/(2*i),l=`M ${o[0][0].toFixed(2)} ${o[0][1].toFixed(2)}`;for(let e=1;e<=r;e++){let t=o[e%r];l+=` A ${c.toFixed(2)} ${c.toFixed(2)} 0 0 1 ${t[0].toFixed(2)} ${t[1].toFixed(2)}`}return`${l} Z`}function j(e,t,n,r){return`translate(${e} ${t}) scale(${n} ${r}) translate(${-e} ${-t})`}var M={nouvelle:{HR:30,BR:21,eye:6.4,eyeY:47.5,eyeX:12,nose:4.4,bumps:22,collier:!1},eveillee:{HR:28.5,BR:22,eye:5.8,eyeY:46.5,eyeX:11.5,nose:4.2,bumps:23,collier:!1},complice:{HR:27.5,BR:22.5,eye:5.4,eyeY:45.5,eyeX:11.2,nose:4.1,bumps:24,collier:!0},fidele:{HR:26,BR:23.5,eye:4.8,eyeY:44.5,eyeX:10.8,nose:3.9,bumps:25,collier:!0}},N={...M.complice,collier:!1},P=39,F=75;function I(e){let t=2.9*(24/Math.max(12,e))**.55;return Math.min(3.4,Math.max(1.2,t))}function L(e,t){return Math.min(t,Math.max(11,Math.round(11+(e-24)/5.2)))}function R({d:e,transform:t,quelle:n,cx:r,cy:i,r:o,mini:s,ids:c}){let l=n===`ear`,g=l?s?E:p:s?T:u,_=l?m:d,v=l?h:f,y=r!==void 0&&i!==void 0&&o!==void 0,b=y?c.n():``;return(0,a.jsxs)(`g`,{transform:t,children:[(0,a.jsx)(`path`,{d:e,fill:g}),y&&(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`clipPath`,{id:b,children:(0,a.jsx)(`path`,{d:e})}),(0,a.jsxs)(`g`,{clipPath:`url(#${b})`,children:[(0,a.jsx)(`circle`,{cx:r-o*.24,cy:i-o*.26,r:o*1.02,fill:_}),(0,a.jsx)(`circle`,{cx:r-o*.46,cy:i-o*.5,r:o*.72,fill:v})]})]})]})}function z({receveurs:e,casters:t,dx:n,dy:r,mini:i,ids:o}){let s=o.n(),c=o.n();return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(`clipPath`,{id:s,children:e.map((e,t)=>(0,a.jsx)(`path`,{d:e.d,transform:e.tr},t))}),(0,a.jsxs)(`mask`,{id:c,children:[(0,a.jsx)(`rect`,{x:`-9`,y:`-7`,width:`118`,height:`118`,fill:`#FFFFFF`}),t.map((e,t)=>(0,a.jsx)(`path`,{d:e.d,transform:e.tr,fill:`#000000`},t))]}),(0,a.jsx)(`g`,{clipPath:`url(#${s})`,mask:`url(#${c})`,filter:`url(#${o.flou})`,opacity:.5,children:(0,a.jsx)(`g`,{transform:`translate(${n} ${r})`,children:t.map((e,t)=>(0,a.jsx)(`path`,{d:e.d,transform:e.tr,fill:i?D:g},t))})})]})}function B(e,t,n,r,i){let o=r>=46,s=r<40,{HR:c,BR:l,eye:u,eyeY:d,eyeX:p,nose:m}=e,h=A(50,P,c,n,c*.075,.12),g=A(50,F,l,Math.max(8,n-3),l*.08,.3),w=50-c*.92,T=50+c*.92,E=49.2,D=44.4,O=c*.465,k=c*.5,M=A(w,E,O,Math.max(8,n-10),c*.06,.85),N=A(T,D,k,Math.max(8,n-10),c*.06,.25),I=j(w,E,.9,1.26),L=j(T,D,.9,1.3),B=P-c*.88,V=A(50,B,c*.4,Math.max(7,n-12),c*.058,1.05),H=j(50,B,1.3,.94),U=50-l-2.5,ie=A(U,66,9,Math.max(7,n-12),1.35,.45),W=P+c*.655,G=c*.31,K=W+c*.062,q=Math.max(8,2*Math.round((n-10)/2)),ae=Math.PI/q,J=A(50,K,G,q,G*.15,ae),Y=j(50,K,1.5,.86),X=F+l-3.2,Z=l*.44,oe=A(50-Z,X,5.5,7,.8,.4),se=A(50+Z,X,5.5,7,.8,.9),Q=W+m*.78,$=P+c+1.5,ce=e=>{let t=e+(e<50?u*.17:-u*.17),n=d-u*.2;return(0,a.jsxs)(`g`,{children:[(0,a.jsx)(`circle`,{cx:e,cy:d,r:u,fill:v}),(0,a.jsx)(`circle`,{cx:t,cy:n+u*.06,r:u*.52,fill:y}),(0,a.jsx)(`circle`,{cx:t-u*.33,cy:n-u*.36,r:u*.33,fill:b}),o&&(0,a.jsx)(`circle`,{cx:t+u*.4,cy:n+u*.4,r:u*.155,fill:b,opacity:.72})]},`eye-${e}`)},le=(e,t)=>(0,a.jsx)(`rect`,{className:`alma-part alma-eyelid alma-eyelid-${t}`,x:e-u-.4,y:d-u-.4,width:u*2+.8,height:u*2+.8,rx:u,fill:f},`blink-${t}`);return(0,a.jsx)(`g`,{className:`alma-part alma-body-breath`,children:(0,a.jsxs)(`g`,{className:`alma-part alma-body-mood`,children:[(0,a.jsx)(`g`,{className:`alma-part alma-tail-base`,children:(0,a.jsx)(`g`,{className:`alma-part alma-tail-mood`,children:(0,a.jsx)(R,{d:ie,transform:j(U,66,.94,1.14),quelle:`fur`,cx:U,cy:66,r:9,mini:s,ids:i})})}),(0,a.jsx)(R,{d:g,quelle:`fur`,cx:50,cy:F,r:l,mini:s,ids:i}),(0,a.jsx)(z,{receveurs:[{d:g}],casters:[{d:h}],dx:2.2,dy:3.6,mini:s,ids:i}),(0,a.jsx)(R,{d:oe,transform:j(50-Z,X,1.06,.84),quelle:`fur`,cx:50-Z,cy:X,r:5.5,mini:s,ids:i}),(0,a.jsx)(R,{d:se,transform:j(50+Z,X,1.06,.84),quelle:`fur`,cx:50+Z,cy:X,r:5.5,mini:s,ids:i}),e.collier&&!s&&(0,a.jsxs)(`g`,{"aria-hidden":!0,transform:`rotate(-7 50 63)`,children:[(0,a.jsx)(`path`,{d:`M ${(50-l*.62).toFixed(2)} ${$.toFixed(2)} Q 50 ${($+5.5).toFixed(2)} ${(50+l*.62).toFixed(2)} ${$.toFixed(2)}`,fill:`none`,stroke:te,strokeWidth:t*1.5,strokeLinecap:`round`}),(0,a.jsx)(`circle`,{cx:50,cy:$+6.4,r:2.9,fill:ne,stroke:re,strokeWidth:t*.35}),o&&(0,a.jsx)(`circle`,{cx:49,cy:$+5.6,r:.9,fill:b,opacity:.5})]}),(0,a.jsx)(`g`,{className:`alma-part alma-head-sway`,transform:`rotate(-7 50 63)`,children:(0,a.jsxs)(`g`,{className:`alma-part alma-head-mood`,children:[(0,a.jsx)(`g`,{className:`alma-part alma-ear-r`,children:(0,a.jsx)(R,{d:M,transform:I,quelle:`ear`,cx:w,cy:E,r:O,mini:s,ids:i})}),(0,a.jsx)(`g`,{className:`alma-part alma-ear-l`,children:(0,a.jsx)(R,{d:N,transform:L,quelle:`ear`,cx:T,cy:D,r:k,mini:s,ids:i})}),(0,a.jsx)(`g`,{className:`alma-part alma-toupet`,children:(0,a.jsx)(R,{d:V,transform:H,quelle:`fur`,cx:50,cy:B,r:c*.4,mini:s,ids:i})}),(0,a.jsx)(z,{receveurs:[{d:M,tr:I},{d:N,tr:L},{d:V,tr:H}],casters:[{d:h}],dx:1.8,dy:2.8,mini:s,ids:i}),(0,a.jsx)(R,{d:h,quelle:`fur`,cx:50,cy:P,r:c,mini:s,ids:i}),o&&(0,a.jsxs)(`g`,{"aria-hidden":!0,children:[(0,a.jsx)(`ellipse`,{cx:50-c*.74,cy:W-c*.2,rx:4.3,ry:3,fill:C,opacity:.17}),(0,a.jsx)(`ellipse`,{cx:50+c*.74,cy:W-c*.2,rx:4.3,ry:3,fill:C,opacity:.17})]}),(0,a.jsx)(z,{receveurs:[{d:h}],casters:[{d:J,tr:Y}],dx:1.1,dy:1.9,mini:s,ids:i}),(0,a.jsx)(`g`,{transform:Y,children:(0,a.jsx)(`path`,{d:J,fill:_})}),(0,a.jsxs)(`g`,{className:`alma-part alma-eyes`,children:[ce(50-p),ce(50+p)]}),le(50-p,`l`),le(50+p,`r`),(0,a.jsx)(`ellipse`,{cx:50,cy:W,rx:m*1.12,ry:m*.82,fill:ee}),o&&(0,a.jsx)(`ellipse`,{cx:50-m*.3,cy:W-m*.32,rx:m*.3,ry:m*.17,fill:b,opacity:.45}),!s&&(0,a.jsx)(`path`,{d:`M50 ${Q.toFixed(2)} v${(m*.5).toFixed(2)} M50 ${(Q+m*.5).toFixed(2)} q${(-m*.62).toFixed(2)} ${(m*.62).toFixed(2)} ${(-m*1.12).toFixed(2)} 0 M50 ${(Q+m*.5).toFixed(2)} q${(m*.62).toFixed(2)} ${(m*.62).toFixed(2)} ${(m*1.12).toFixed(2)} 0`,stroke:x,strokeWidth:t*.62,fill:`none`,strokeLinecap:`round`,strokeLinejoin:`round`}),!s&&(0,a.jsx)(`path`,{d:`M ${(50-m*.52).toFixed(2)} ${(W+m*2.1).toFixed(2)} q ${(m*.52).toFixed(2)} ${(m*1.05).toFixed(2)} ${(m*1.04).toFixed(2)} 0 Z`,fill:S}),(0,a.jsx)(`g`,{className:`alma-part alma-tongue`,children:(0,a.jsx)(`ellipse`,{cx:50,cy:Q+m*1.5,rx:1.8,ry:1.5,fill:S})})]})})]})})}function V(e,t,n,r,i){let o=`M ${e} ${t-n} Q ${e} ${t} ${e+n} ${t} Q ${e} ${t} ${e} ${t+n} Q ${e} ${t} ${e-n} ${t} Q ${e} ${t} ${e} ${t-n} Z`;return(0,a.jsx)(`path`,{d:o,fill:O,opacity:r},i)}function H(e){return(0,a.jsx)(`ellipse`,{className:`alma-part alma-shadow`,cx:`50`,cy:`99.5`,rx:e===`nouvelle`?20:e===`eveillee`?22:e===`fidele`?26:24,ry:`2.4`,fill:w})}function U({mood:e=`idle`,size:t=40,className:n,stage:s,showHalo:u=!1,...d}){let f=d[`aria-hidden`],p=(0,i.useId)().replace(/[^a-zA-Z0-9]/g,``),m=0,h={n:()=>`alma-${p}-${++m}`,flou:`alma-flou-${p}`},[g,_]=(0,i.useState)(null);(0,i.useEffect)(()=>{if(typeof window>`u`||window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches)return;let e,t,n=()=>{let r=25e3+Math.random()*25e3;t=setTimeout(()=>{let t=Math.random()<.5?`pirouette`:`pounce`;_(t),e=setTimeout(()=>{_(null),n()},t===`pirouette`?1150:650)},r)};return n(),()=>{e&&clearTimeout(e),t&&clearTimeout(t)}},[]);let v={width:t,height:t,display:`inline-block`,position:`relative`},y=s?o[s]:null;if(y)return(0,a.jsx)(`span`,{"data-alma-animated":``,"data-mood":e,"data-stage":s,"aria-label":f?void 0:`Alma`,role:f?void 0:`img`,"aria-hidden":f,className:r(`relative inline-flex items-center justify-center select-none`,n),style:v,children:(0,a.jsx)(`img`,{src:y,alt:``,width:t,height:t,draggable:!1,className:r(`relative block object-contain rounded-full`,s&&`ring-offset-0`,s&&l[s],s&&c[s]),style:{width:t,height:t}})});let b=s?M[s]:N,ee=I(t),x=L(t,b.bumps);return(0,a.jsxs)(`span`,{"data-alma-animated":``,"data-mood":e,"data-stage":s,"data-burst":g??void 0,"aria-label":f?void 0:`Alma`,role:f?void 0:`img`,"aria-hidden":f,className:r(`select-none`,n),style:v,children:[(0,a.jsx)(`style`,{children:k}),(0,a.jsxs)(`svg`,{viewBox:`-9 -7 118 118`,width:t,height:t,xmlns:`http://www.w3.org/2000/svg`,shapeRendering:`geometricPrecision`,children:[(0,a.jsx)(`defs`,{children:(0,a.jsx)(`filter`,{id:h.flou,x:`-40%`,y:`-40%`,width:`180%`,height:`180%`,children:(0,a.jsx)(`feGaussianBlur`,{stdDeviation:`1.5`})})}),H(s),(0,a.jsx)(`g`,{className:`alma-burst`,children:B(b,ee,x,t,h)}),u&&(0,a.jsxs)(`g`,{className:`alma-etincelle`,"aria-hidden":!0,children:[V(87,13,11.5,1,1),V(100,27,5.4,.8,2),V(75,3,3.8,.6,3)]})]})]})}export{U as n,s as t};