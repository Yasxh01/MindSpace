const paths = {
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
const nova=svg('390 250',`<defs>
<linearGradient id="body" x2=".4" y2="1"><stop stop-color="white"/><stop offset=".68" stop-color="#f7f7ff"/><stop offset="1" stop-color="#c1b8fd"/></linearGradient>
<linearGradient id="ear" x2=".8" y2="1"><stop stop-color="#a097ff"/><stop offset="1" stop-color="#5b39cd"/></linearGradient>
<path id="spark" d="M0-15Q1-2 13 0 1 2 0 15-1 2-13 0-1-2 0-15"/>
</defs>
<circle cx="210" cy="131" r="119" fill="#d9ccff"/>
<ellipse cx="210" cy="131" rx="184" ry="68" transform="rotate(-21 210 131)" fill="none" stroke="white" stroke-width="2" stroke-dasharray="8 7"/>
<g fill="#ffc342"><use href="#spark" x="85" y="63"/><use href="#spark" x="327" y="182"/><use href="#spark" x="307" y="38"/></g>
<g fill="#9776f4"><use href="#spark" x="56" y="176"/><circle cx="25" cy="94" r="5"/><circle cx="351" cy="81" r="6"/></g>
<ellipse cx="203" cy="231" rx="68" ry="7" fill="#8461dd" opacity=".2"/>
<g transform="rotate(-8 200 130)" stroke="#ab9cec" stroke-width="2">
<ellipse cx="135" cy="181" rx="18" ry="32" transform="rotate(44 135 181)" fill="url(#body)"/>
<ellipse cx="281" cy="151" rx="18" ry="34" transform="rotate(35 281 151)" fill="url(#body)"/>
<path fill="url(#body)" d="M151 140Q146 220 201 220T251 140Z"/>
<circle cx="201" cy="183" r="17" fill="url(#ear)"/>
<use href="#spark" fill="white" transform="translate(201 183)scale(.75)" stroke="none"/>
<path d="M200 64V34" stroke="#6743d7" stroke-width="6"/>
<circle cx="200" cy="31" r="11" fill="#ffcc51" stroke="#ffb548"/>
<rect x="103" y="84" width="194" height="51" rx="23" fill="url(#ear)"/>
<rect x="118" y="52" width="164" height="110" rx="50" fill="url(#body)"/>
<rect x="133" y="69" width="134" height="77" rx="37" fill="#27234a" stroke="#d0cafa" stroke-width="4"/>
<g fill="#86f4ed" stroke="none"><rect x="164" y="91" width="13" height="25" rx="7"/><rect x="223" y="91" width="13" height="25" rx="7"/></g>
<path d="M191 115q9 12 18 0" fill="none" stroke="#97fff0" stroke-width="4" stroke-linecap="round"/>
<path d="M155 119h8m74 0h8" stroke="#ff9ebb" stroke-width="5" stroke-linecap="round"/>
</g><path d="M306 106l6-10m4 20 12-4" stroke="#8462e2" stroke-width="4" stroke-linecap="round"/>`)
function scene(i){
const art=[
`<path d="M0 108Q86 43 180 105T360 75V150H0" fill="#a4dfc3"/><path d="M0 135Q97 92 180 123T360 96V150H0" fill="#64bc9d"/><path d="M65 122Q170-75 297 123" fill="none" stroke="#4381aa" stroke-width="3" stroke-dasharray="6 6"/><g transform="translate(187 36) rotate(-28)" stroke="#993f29" stroke-width="2.8" fill="none"><circle r="29" fill="#ff914e"/><path d="M-29 0h58M0-29v58M-18-22q22 22 0 44M18-22q-22 22 0 44"/></g>`,
`<g stroke="#6e51c6" stroke-width="3" stroke-linejoin="round">${[52,28,4].map((y,j)=>'<g transform="translate(180 '+y+')"><path d="M-79 46v16l79 32 79-32V46" fill="#9277ef"/><path d="M-79 46 0 14 79 46 0 78Z" fill="'+['#c7baff','#a990ff','#8c6bef'][j]+'"/></g>').join('')}</g><path d="M157 43l-12 6 12 6m46-12 12 6-12 6m-16-21-14 30" stroke="white" stroke-width="6" stroke-linecap="round" fill="none"/>`,
`<g transform="translate(177 78) rotate(-15)" stroke-linejoin="round"><path d="M0 0V-57A57 57 0 1 0 57 0Z" fill="#ffdd73" stroke="#df883c" stroke-width="9"/><path d="M13-12V-69A57 57 0 0 1 70-12Z" fill="#ffe18a" stroke="#df883c" stroke-width="9"/><path d="M-54 0h54M0 0v54" stroke="#d78338" stroke-width="3"/><g fill="#ea6143">${[[-22,-29],[-36,-12],[-19,20],[28,19],[26,-46],[48,-29],[-15,39]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="8"/>').join('')}</g></g>`]
return svg('360 150','<rect width="360" height="150" fill="'+['#cbefff','#e7e0ff','#ffedc9'][i]+'"/><g fill="white" opacity=".85"><path d="M28 48q-9-15 10-15 11-30 30 0 20 0 14 15Z"/><circle cx="284" cy="34" r="7"/><path d="M279 73l5 12 11 4-11 4-5 12-4-12-12-4 12-4Z"/></g>'+art[i])}
