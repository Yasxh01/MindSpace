const paths = {
classroom:'M2 9 12 4 22 9 12 14Z M6 12v5q6 5 12 0v-5 M22 9v9',
home:'M3 10 12 3l9 7v10H15v-6H9v6H3Z',
map:'M6 8v4h12V8M12 12v4M3 2h6v6H3zM15 2h6v6h-6zM9 16h6v6H9z',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
chart:'M4 3v17h17M9 15v-4m5 4V5m5 10V9',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
arrow:'M4 12h16m-7-7 7 7-7 7',
back:'M20 12H4m7 7-7-7 7-7',
check:'M4 12l5 5L20 6',
star:'M12 2l3 7 7 .6-5.4 5 1.6 7-6.2-3.8-6.2 3.8 1.6-7-5.4-5L9 9Z',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
down:'M6 9l6 6 6-6'
}
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="'+paths[n]+'"/></svg>'}
function svg(box,inside){return '<svg aria-hidden="true" viewBox="0 0 '+box+'" xmlns="http://www.w3.org/2000/svg">'+inside+'</svg>'}
const logo=svg('40 40','<rect width="40" height="40" rx="13" fill="#6947e7"/><path d="M9 27V14q0-4 3-1l8 10 8-10q3-3 3 1v13" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="11" r="2.7" fill="#ffda70"/>')
const nova=svg('390 250',`<g transform="translate(195 125) scale(.80)" stroke="#7150da" fill="none" stroke-width="2">
${Array.from({length:9},(_,i)=>'<ellipse rx="153" ry="58" transform="rotate('+i*20+')" opacity=".6"/>').join('')}
<circle r="42" fill="#6846cf"/><path d="M-19 20V-20L19 20V-20" stroke="white" stroke-width="6" stroke-linejoin="round"/></g>`)
function scene(i){
const graph=[
 '<path d="M42 16Q180 254 318 16M140 137L312 45" stroke-width="5" stroke="#256a91" fill="none"/><circle cx="244" cy="81" r="8" fill="#256a91"/>',
 [8,4,2,1].map((n,row)=>Array.from({length:n},(_,j)=>'<rect x="'+(180-17*n+j*34)+'" y="'+(16+row*32)+'" width="27" height="22" rx="5" fill="#704ecb" opacity="'+(.4+row*.2)+'"/>').join('')).join(''),
 '<circle cx="146" cy="75" r="62" fill="#dd7a37" opacity=".7"/><circle cx="214" cy="75" r="62" fill="#8245b3" opacity=".7"/>',
 '<path d="M48 22Q180 228 312 22" stroke="#5236c9" stroke-width="4" fill="none"/><path d="M84 62L252 114L126 128" stroke="#e06f2b" stroke-width="3" fill="none"/><circle cx="180" cy="126" r="7" fill="#18865c"/>',
 '<rect x="115" y="45" width="60" height="60" fill="#b7aee8" stroke="#5236c9" stroke-width="3"/><polygon points="185,30 265,30 295,115 215,115" fill="#9ce5cf" stroke="#18865c" stroke-width="3" opacity=".85"/>',
 '<path d="M55 125Q180-55 305 125" stroke="#256a91" stroke-width="4" stroke-dasharray="7 5" fill="none"/><circle cx="180" cy="35" r="11" fill="#ef843d"/><path d="M180 50v38l-7-7m7 7 7-7" stroke="#5236c9" stroke-width="4" fill="none"/>'
][i]
return svg('360 150','<rect width="360" height="150" fill="'+['#cbefff','#e7e0ff','#ffedc9'][i%3]+'"/>'+graph)
}
