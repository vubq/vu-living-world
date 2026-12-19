const paths={
 box:"M3 7 12 2l9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",
 map:"M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2z M9 3v15M15 6v15",
 list:"M9 5h12M9 12h12M9 19h12 M3 5h1M3 12h1M3 19h1",
 search:"M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M16 16l6 6",
 expand:"M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
 plus:"M5 12h14M12 5v14",minus:"M5 12h14",close:"M5 5l14 14M5 19 19 5",
 check:"M3 12l6 6L21 5",pause:"M8 5v14M16 5v14",play:"M6 4v16l14-8z",
 rotate:"M6 7C0 9 0 16 11 16h7l-3-3m0 6 3-3M18 7c5 2 5 6 3 7M12 3v8",
 reset:"M3 5v6h6M4 10a8.5 8.5 0 1 1 1 7",
 sun:"M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
 pencil:"M4 15 17 2l5 5L9 20l-6 1zM14 5l5 5",copy:"M8 8h13v13H8z M4 16H3V3h13v1",
 download:"M12 3v12M7 11l5 5 5-5M3 16v5h18v-5",
 grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
 person:"M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a8 6 0 0 1 16 0v2",
 dragon:"M3 21l2-7L2 8l6 2 3-7 4 6 6-3-2 8 3 5-5 2-6-3-4 3M13 13l2 1",
 tree:"M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4",
 tower:"M4 21 6 10 3 8V3h4v3h3V3h4v3h3V3h4v5l-3 2 2 11zM6 10h12M10 21v-5a2 2 0 1 1 4 0v5",
 ship:"M3 15h18l-4 5H7zM11 15V2l8 10h-8M8 6l-4 6h4",
 props:"M4 7h16v14H4zM3 3h18v4H3zM10 11h4",
 blade:"M3 21l6-6m-4-4 8 8m-6-6L17 3l4-1-1 5-10 10",
 spark:"M10 4q0 8 8 9-8 1-8 9-1-8-9-9 8-1 9-9M19 2v6m-3-3h6",
};
export function icon(name){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[name]+'"/></svg>';
}
for(const el of document.querySelectorAll("[data-icon]"))el.insertAdjacentHTML("afterbegin",icon(el.dataset.icon));
