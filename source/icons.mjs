const shapes = {
  play: '<path fill="currentColor" stroke="none" d="M5 4c0-1.6 1.6-2.2 3-1.4l13 8c1 .6 1 2.2 0 2.8l-13 8c-1.4.8-3 .2-3-1.4z"/>',
  film: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M8 4l3 5m3-5 3 5M3 4l3 5"/>',
  gallery:'<rect x="5.5" y="2.5" width="16" height="16" rx="3"/><path d="M2 7v12a3 3 0 0 0 3 3h12M6 15l4-4 3 3 4-5 4 5"/><circle cx="11" cy="7" r="1"/>',
  games:'<path d="M8 5h8c3 0 4 2 5 6l1 5c.6 4-2.3 5.2-5 2l-2-2H9l-2 2c-2.7 3.2-5.6 2-5-2l1-5c1-4 2-6 5-6Z"/><path d="M6 10.5h4M8 8.5v4M15.5 11.6h.1M18 9h.1"/>',
  apps:'<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M11 18.5h2"/>',
  next:'<path d="m9 5 7 7-7 7"/>', previous:'<path d="m15 5-7 7 7 7"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>', external:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="m5 9 7 7 7-7"/>', close:'<path d="m5 5 14 14m0-14L5 19"/>',
  globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
  x:'<path fill="currentColor" stroke="none" d="M18.5 2h3.3l-7.3 8.3L23 22h-6.7l-5.2-7.1L4.9 22H1.5l8-9.1L1.3 2h6.9l4.7 6.4zM17.4 20h1.9L7.1 3.9H5z"/>',
};
export function icon(name){
  return `<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`;
}
