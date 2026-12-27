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
down:'M6 9l6 6 6-6',
user:'M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'
}
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="'+paths[n]+'"/></svg>'}
function svg(box,inside){return '<svg aria-hidden="true" viewBox="0 0 '+box+'" xmlns="http://www.w3.org/2000/svg">'+inside+'</svg>'}
const logo=svg('40 40','<rect width="40" height="40" rx="13" fill="#191824"/><path fill="#c1b5ff" d="M7 29V11a7 7 0 0 1 13 4v14z"/><path fill="#ffaf70" d="M20 29V15a7 7 0 0 1 13-4v18z"/><circle cx="20" cy="24" r="4" fill="#fff"/>')
// Original ink illustration for the lesson and sign-in banners.
const studyArt=svg('340 270',`
<g stroke="#201c2c" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="175" cy="238" rx="121" ry="11" fill="#a69ae1" stroke="none"/>
 <path d="M21 155C-1 91 82 71 72 112S-4 70 91 42M229 202C350 204 337 70 293 88S345 166 322 26" fill="none" stroke-dasharray="5 8" stroke-width="1.8"/>
 <g transform="rotate(-4 170 210)">
  <path d="M263 205H83c-22 0-22 31 0 31h180z" fill="#ff955b"/>
  <path d="M264 211H102q-13 9 0 19h162q-6-10 0-19Z" fill="#fff9ed"/>
  <path d="M125 219h100" stroke-width="1.4"/>
  <path d="M88 172h182c22 0 22 32 0 32H88z" fill="#1c1925"/>
  <path d="M86 178h165q12 10 0 20H86q7-10 0-20Z" fill="white"/>
  <path d="M109 187h125" stroke-width="1.4"/>
  <path d="M210 187h17v32l-9-7-8 7z" fill="#ff90c1"/>
 </g>
 <g transform="rotate(10 170 90)">
  <path d="M100 79v53q69 44 143 0V79" fill="#8170df"/>
  <path d="M100 79v53q13 11 33 14V82" fill="#5644a8"/>
  <path d="M47 67 168 20 294 67 168 113Z" fill="#fffdf7"/>
  <path d="M47 67v8l121 46 126-46v-8l-126 46Z" fill="#252132"/>
  <path d="m168 67-93 17v52" fill="none"/>
  <ellipse cx="168" cy="67" rx="11" ry="5" fill="#ffac62"/>
  <path d="M75 131q-11 11-12 29h24q-1-18-12-29Z" fill="#ffc462"/>
  <circle cx="75" cy="131" r="6" fill="#ff935f"/>
 </g>
 <path d="m260 108 11 21 24 4-18 17 4 24-21-11-22 11 4-24-18-17 25-4Z" fill="#ffdc62"/>
 <path d="M253 142v5m14-5v5" stroke-width="4"/><path d="M256 152q4 5 8 0" fill="none"/>
 <path d="M41 21q1 18 17 20-16 2-17 20-3-17-18-20 16-2 18-20Z" fill="#ff96c8"/>
 <path d="M276 18v21m-10-11h20M34 183v19m-10-10h20" stroke-width="4"/>
 <circle cx="305" cy="215" r="7" fill="#aff2d1"/>
</g>`)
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
