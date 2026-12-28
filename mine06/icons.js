const paths=[
'M1 2h8v2h3v2h2v3h1v5h-2v-3h-2V9H9v2H7v2H5v2H1v-3h2v-2h2V8h2V6H5V4H1z',
'M1 5h14v4H9V7H7v2H1zM1 10h6v2h2v-2h6v5H1zM3 2h10v2H3z',
'M1 2h14v6h-2v2h-3v2h2v2H4v-2h2v-2H3V8H1zM3 4v3h2V4zm8 0v3h2V4z',
'M8 0h5L9 6h5L5 16l2-7H2z','M6 1h3v7h1V5h2v2h2v6h-2v2H5v-2H3v-2H1V8h3v2h2z',
'M1 8h2V5h3V3h5v2h2v3h2v4h-2v2H3v-2H1zM5 7v2h2V7zm4-1v2h2V6z',
'M5 0h6v16H5zM7 2v2h2V2zm0 5v2h2V7zm0 4v2h2v-2z',
'M2 4h3V1h6v3h3v4h2v2H0V8h2zM3 11h10v4H3zM6 4v3h4V4z',
'M3 0h10v6H3zM3 7h10v9H3zM5 8v4h1V8z',
'M2 1h12v10H9v5H7v-5H2zM4 3v5h8V3z',
'M2 2h12v10H2zM4 4v6h8V4zM0 13h16v2H0z',
'M1 1h14v14H1zM4 6v4h2V6zm6 0v4h2V6z',
'M1 1h14v4H1zm0 5h14v4H1zm0 5h14v4H1zM3 2v2h2V2zm0 5v2h2V7zm0 5v2h2v-2z']
export function icon(i){return '<svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="'+paths[i]+'"/></svg>'}
