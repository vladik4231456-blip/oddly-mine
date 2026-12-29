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
paths.push(
'M6 1h7v10h-2v2H8v2H2v-5h2V8h2zM7 3v1h5V3z',
'M5 2h6v2h2v9H4V9L0 5h4v1h1zM13 5h3v6h-3z',
'M7 1h3v10h2V6h3v6h-5v3H7v-5H2V4h3v4h2z',
'M1 2h2v8h10V2h2v13H1zM4 12v1h2v-1zm5 0v1h2v-1z',
'M8 0h2v4h3V0h2v6h-2v2h-3l-7 8-3-3 8-8z',
'M1 1h14v14H1zM3 5v9h4V5zm6 0v9h4V5zM6 2v2h4V2z',
'M0 2h16v12H0zM2 5v4h12V5zm2 1h2v2H4zm6 0h2v2h-2zM4 11v2h8v-2z',
'M1 1h14v10H9v5H7v-5H1zM7 2v4H4l4 4 4-4H9V2z')
export function icon(i){return '<svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="'+paths[i]+'"/></svg>'}
