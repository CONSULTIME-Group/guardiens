var e=e=>e.replace(/\r\n?/g,`
`).replace(/[\u00A0\u202F\t]/g,` `).replace(/ {2,}/g,` `).split(`
`).map(e=>e.trim()).join(`
`).replace(/\n{3,}/g,`

`).trim();export{e as t};