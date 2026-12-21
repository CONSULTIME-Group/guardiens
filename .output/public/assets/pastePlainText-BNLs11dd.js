function e(e){if(typeof document>`u`)return e.replace(/<[^>]*>/g,` `);let t=document.implementation.createHTMLDocument(``);return t.body.innerHTML=e.replace(/<!--[\s\S]*?-->/g,``).replace(/<\/(p|div|li|tr|h[1-6])>/gi,`</$1>
`).replace(/<br\s*\/?>/gi,`
`),t.body.textContent??``}function t(e){return e.replace(/\r\n?/g,`
`).replace(/[\u2028\u2029]/g,`
`).replace(/[\u00a0\u2007\u202f]/g,` `).replace(/[\u200b-\u200d\ufeff]/g,``).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,``).replace(/[ \t]+\n/g,`
`).replace(/\n{3,}/g,`

`)}function n(n){if(!n)return``;let r=``;try{r=n.getData(`text/plain`)||``}catch{r=``}if(!r)try{let t=n.getData(`text/html`)||``;t&&(r=e(t))}catch{}return t(r)}function r(e,t={}){return r=>{let i=n(r.clipboardData);if(!i)return;r.preventDefault(),r.stopPropagation();let a=r.currentTarget,o=a.value??``,s=a.selectionStart??o.length,c=a.selectionEnd??s,l=o.slice(0,s)+i+o.slice(c);t.maxLength&&l.length>t.maxLength&&(l=l.slice(0,t.maxLength));let u=Math.min(s+i.length,l.length);e(l),requestAnimationFrame(()=>{try{a.setSelectionRange(u,u)}catch{}})}}export{r as t};