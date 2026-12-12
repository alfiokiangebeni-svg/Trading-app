/* Académie SMC & ICT — jeu d'icônes vectorielles (trait 1,75 px, 24 × 24), à la place des emojis. */
window.ATIcon = (function () {
  'use strict';
  const P = {
    move: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
    pencil: '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 00-3-3l-10 10z"/><path d="M14 7l3 3"/>',
    level: '<path d="M3 12h18"/><circle cx="7" cy="12" r="1.6" fill="currentColor"/>',
    zone: '<rect x="4" y="7" width="16" height="10" rx="1"/><path d="M4 12h16" stroke-dasharray="2 2"/>',
    eraser: '<path d="M8 20h12M5.5 13.5l7-7a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L13 18H9.5l-4-4a.7.7 0 010-1z"/><path d="M10 9l5 5"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.2M12 17h.01"/>',
    shuffle: '<path d="M3 7h3.5c4 0 6.5 10 11 10H21M3 17h3.5c1.7 0 3-1.7 4.2-3.8M13.3 9.8C14.5 8 15.8 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
    play: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
    ffwd: '<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z" fill="currentColor"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8 15l3-4 3 2 5-6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.6 1.6 0 006 21h12a1.6 1.6 0 001.5-2.5L14 9V3M7.5 15h9"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.8 2.8-1.4 4.4H9.6L8.2 10.3z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    cap: '<path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c2.5 2.3 8.5 2.3 11 0v-5M21.5 9v6"/>',
    magnet: '<path d="M6 4v7a6 6 0 0012 0V4M6 8h4M14 8h4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  return (n, s) => `<svg class="ic" width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
})();
