const $ = selector=>document.querySelector(selector)
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const shapes = {
 left:'M14 5l-7 7 7 7M7 12h14', right:'M10 5l7 7-7 7M3 12h14',
 up:'M5 12l7-7 7 7M12 5v14', close:'M6 6l12 12M18 6L6 18',check:'M4 12l5 5L20 6',
 expand:'M8 4H4v4M16 4h4v4M4 16v4h4M20 16v4h-4', swap:'M20 10a8 8 0 00-14-4L3 9m0-5v5h5M4 14a8 8 0 0014 4l3-3m0 5v-5h-5',
 down:'M16 14l-4 7q-3 0-2-4l1-3H5q-3 0-2-4l2-6q.4-1 2-1h9v11zm0-11h4q1 0 1 2v7q0 2-1 2h-4',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 heart:'M12 21S2 15 2 8A5.5 5.5 0 0112 5a5.5 5.5 0 0110 3c0 7-10 13-10 13Z',
 cloud:'M6 18a4.5 4.5 0 01-.5-9 6.5 6.5 0 0112.5-1 5 5 0 010 10M8.5 14l2.5 2.5 5-5',
 note:'M6 3h12q3 0 3 3v10q0 3-3 3H9l-5 3v-3q-1-1-1-3V6q0-3 3-3zM8 9h8M8 13h5',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14v3',
 unlock:'M5 10h14v11H5zM8 10V7a4 4 0 018 0M12 14v3',
 menu:'M3 6h18M3 12h18M3 18h12', panel:'M3 4h18v16H3zM9 4v16',
 plus:'M12 4v16M4 12h16',mic:'M9 5a3 3 0 016 0v7a3 3 0 01-6 0zm-4 6a7 7 0 0014 0M12 18v4',
 edit:'M5 5H3v16h16v-3M8 13L18 3l3 3-10 10-4 1z',
 star:'M12 3Q13 11 21 12Q13 13 12 21Q11 13 3 12Q11 11 12 3Z',
 spark:'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6M16 5h6',
 attach:'M21 11L11 21a6 6 0 01-8-8L13 3a4 4 0 016 6L9 19a2 2 0 01-3-3l10-10',
 chat:'M6 4h12q3 0 3 3v8q0 3-3 3h-8l-6 3v-4q-1-.5-1-3V7q0-3 3-3Z',
 search:'M18 10a7.5 7.5 0 11-15 0 7.5 7.5 0 1115 0M16 16l5 5',
 pen:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4', bulb:'M9 18c0-3-4-4-4-9a7 7 0 0114 0c0 5-4 6-4 9zM10 21h4',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h4',
 download:'M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5', copy:'M9 9h12v12H9zM5 15H3V3h12v2', phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 19h2',
 monitor:'M2 4h20v13H2zM12 17v4M8 21h8', undo:'M8 5L3 10l5 5M3 10h12a6 6 0 010 12h-3',
 more:'M6 12h.1m5.9 0h.1m5.9 0h.1'
}
function ic(name,size=18){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[name]+'"/></svg>'}
