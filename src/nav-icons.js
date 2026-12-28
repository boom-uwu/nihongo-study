// Original compact learning icons; no external or branded image assets.
const shapes={
 teaching:'<path d="M3 6q7-4 13 0 6-4 13 0v22q-7-4-13 0-6-4-13 0Z" fill="#a8ddc4"/><path d="M16 6v22M7 12h5m8 0h5M7 17h5m8 0h5" stroke="#396a54" stroke-width="2" stroke-linecap="round"/>',
 stages:'<path d="M3 28h26V18h-8V10h-8V3H3Z" fill="#b8ed49"/><path d="M7 23h3m7-8h3m-5-8h3" stroke="#436326" stroke-width="3" stroke-linecap="round"/>',
 basic:'<path fill="#ffc56a" d="M6 14h20v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path fill="#ff8a87" d="m3 15 11-12a3 3 0 0 1 4 0l11 12z"/><rect x="13" y="19" width="7" height="10" rx="2" fill="#835253"/>',
 kana:'<rect x="3" y="3" width="26" height="26" rx="8" fill="#75d6ee"/><text x="16" y="24" text-anchor="middle" font-size="23" font-weight="900" fill="#173844">あ</text>',
 daily:'<rect x="3" y="6" width="26" height="24" rx="6" fill="#ffce75"/><path stroke="#dc9252" stroke-width="4" d="M4 13h24"/><path stroke="#66547e" stroke-width="3.5" stroke-linecap="round" d="M10 3v6m12-6v6"/><path d="m10 21 4 4 8-8" stroke="#526b39" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 advanced:'<path d="M11 9V6h10v3" stroke="#7e6baa" stroke-width="4" fill="none"/><rect x="3" y="9" width="26" height="20" rx="6" fill="#b6a1ee"/><path d="M11 9v20m10-20v20" stroke="#e1d5ff" stroke-width="3"/>',
 exam:'<rect x="5" y="4" width="22" height="26" rx="5" fill="#94baff"/><rect x="11" y="2" width="10" height="6" rx="3" fill="#5d7db7"/><path d="m10 16 3 3 7-7m-10 12h12" fill="none" stroke="#2e527c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
 shop:'<rect x="5" y="14" width="22" height="16" rx="4" fill="#f4b48c"/><path d="M5 5h22l3 10H2z" fill="#fc828b"/><path d="M10 5 8 15m10-10v10m6-10 2 10" stroke="#fff0ce" stroke-width="4"/><rect x="13" y="21" width="7" height="9" rx="2" fill="#875c73"/>',
 profile:'<circle cx="16" cy="16" r="14" fill="#c6d5ee"/><circle cx="16" cy="12" r="5" fill="#758ba9"/><path d="M6 27c0-12 20-12 20 0" fill="#758ba9"/>',
 more:'<rect x="2" y="3" width="28" height="26" rx="10" fill="#c4a6fa"/><g fill="#5a427b"><circle cx="9" cy="16" r="2.3"/><circle cx="16" cy="16" r="2.3"/><circle cx="23" cy="16" r="2.3"/></g>',
};
export function navigationIcon(name){if(!Object.hasOwn(shapes,name))throw Error('Unknown navigation icon');return `<svg viewBox="0 0 32 32" aria-hidden="true">${shapes[name]}</svg>`;}
