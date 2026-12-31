function lifeIcon(name, cls) {
  const shapes = {
    envelope: '<rect x="2" y="5" width="20" height="15" rx="3" fill="currentColor" fill-opacity=".08"/><path d="m3 7 9 7 9-7M3 18l6-6m6 0 6 6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2"/>',
    sunny: '<circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity=".18"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    cloudy: '<circle cx="16" cy="7" r="4" fill="var(--sun-color, #d0a15a)" fill-opacity=".4" stroke="none"/><path d="M7 19a4 4 0 1 1 .7-7.9 5.5 5.5 0 0 1 10.6 1.4A3.3 3.3 0 0 1 18 19Z" fill="currentColor" fill-opacity=".1"/>',
    overcast: '<path d="M7 19a4 4 0 1 1 .7-7.9 5.5 5.5 0 0 1 10.6 1.4A3.3 3.3 0 0 1 18 19Z" fill="currentColor" fill-opacity=".18"/><path d="M6 7a5 5 0 0 1 8-2" opacity=".55"/>',
    rain: '<path d="M6 15a3.5 3.5 0 0 1 .8-6.9 5.5 5.5 0 0 1 10.6 1.4A2.8 2.8 0 0 1 18 15" fill="currentColor" fill-opacity=".1"/><path d="m8 17-1 3m6-3-1 3m6-3-1 3"/>',
    storm: '<path d="M5 15A3.5 3.5 0 0 1 6.8 8a5.5 5.5 0 0 1 10.6 1.4A2.8 2.8 0 0 1 19 15" fill="currentColor" fill-opacity=".12"/><path d="m12 12-3 5h4l-1 5 5-7h-4l1-3"/>',
    muggy: '<circle cx="12" cy="7" r="3" fill="currentColor" fill-opacity=".15"/><path d="M4 14c3-3 5 3 8 0s5 3 8 0M4 19c3-3 5 3 8 0s5 3 8 0"/>',
    fog: '<path d="M5 6h14M3 10h13m3 0h2M6 14h15M3 18h14"/><circle cx="19" cy="18" r="1" fill="currentColor" stroke="none"/>',
    quest: '<path d="M12 21v-9M12 15C5 15 3 11 3 6c6 0 9 3 9 9Z" fill="currentColor" fill-opacity=".13"/><path d="M12 11c0-6 3-9 9-9 0 6-3 9-9 9Z" fill="currentColor" fill-opacity=".24"/><path d="M8 21h8"/>',
    cooler: '<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm12 1h2a3 3 0 0 1 0 6h-2" fill="currentColor" fill-opacity=".12"/><path d="M7 3v2m5-3v3M3 22h16"/>',
    trivia: '<path d="M12 6C9 4 6 4 3 5v15c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z" fill="currentColor" fill-opacity=".1"/><path d="M12 6v15M6 9l3 1m6 0 3-1M6 13l3 1m6 0 3-1"/>',
    alarm: '<path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" fill="currentColor" fill-opacity=".16"/><path d="M18 2v4m-2-2h4"/>',
    heart: '<path d="M20.8 5.6c-2-2.2-5.2-2-7.2.2L12 7.5l-1.6-1.7C8.4 3.6 5.2 3.4 3.2 5.6c-2 2.2-1.4 5.3.6 7.3L12 21l8.2-8.1c2-2 2.6-5.1.6-7.3Z" fill="currentColor" fill-opacity=".12"/>',
    note: '<rect x="5" y="3" width="15" height="19" rx="3" fill="currentColor" fill-opacity=".1"/><path d="M9 3v19M3 7h4m-4 5h4m-4 5h4m6-9h4m-4 4h4m-4 4h2"/>',
    photo: '<rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor" fill-opacity=".08"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
    hidden: '<path d="M3 3l18 18M10 5.3c.7-.2 1.3-.3 2-.3 6 0 10 7 10 7s-1 1.8-3 3.7M6.3 6.5A20 20 0 0 0 2 12s4 7 10 7a10 10 0 0 0 5.6-1.9M10 10a3 3 0 0 0 4 4"/>',
    display: '<path d="M4 7h3m5 0h8M4 17h8m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
    archive: '<path d="M4 8h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" fill="currentColor" fill-opacity=".1"/><rect x="3" y="3" width="18" height="5" rx="2"/><path d="M10 12h4"/>',
    chart: '<path d="M3 3v18h18M8 16v-4m5 4V6m5 10V9" />',
  };
  return `<svg class="${cls || "life-icon"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[name] || shapes.heart}</svg>`;
}

function pageIntro(name) {
  const pages = {
    quest: { label: "生活冒险", title: "今天试点新鲜的", text: "抽一件能做到的小事。" },
    cooler: { label: "冷静一下", title: "先缓一缓，再说", text: "写下原话，换个说法。" },
    trivia: { label: "每日新知", title: "今天发现了什么？", text: "查一查，或随机翻一条。" },
    alarm: { label: "睡前时光", title: "把今天轻轻放下", text: "给明天留点期待。" },
  };
  const page = pages[name];
  return `<header class="page-intro">${coastline(name)}<div class="intro-copy"><p class="intro-label">${page.label}</p><h1 tabindex="-1">${page.title}</h1><p class="intro-description">${page.text}</p></div></header>`;
}

// The decorative horizon shares the selected mood, never the text of a journal.
function coastline(sky) {
  const feature = {
    quest: '<div class="balloon"><i></i></div><div class="balloon distant"><i></i></div>',
    cooler: '<i class="sail"></i><i class="sail distant"></i>',
    trivia: '<i class="plane"></i><i class="trail"></i>',
    alarm: '<div class="cabin"><i></i></div><i class="pine"></i><i class="pine twin"></i>'
  }[sky] || '<div class="beacon"><i></i><b></b></div><i class="pine"></i><i class="pine twin"></i><i class="sail"></i>';
  return `<div class="coast" data-sky="${sky}" aria-hidden="true">
    <i class="disc"></i><i class="mist"></i><i class="ridge far"></i><i class="ridge near"></i>
    <i class="sea"></i><i class="wake"></i><i class="cape"></i>
    ${feature}
    <div class="birds"><i></i><i></i><i></i></div>
    <lake-story class="sky-motion" data-story="sky" data-sky="${sky}"></lake-story></div>
    <button type="button" class="scene-toggle" aria-label="暂停页面风景" aria-pressed="${document.documentElement.dataset?.motion==="still"}">
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path class="pause-scene" d="M5 4h3v12H5zm7 0h3v12h-3z"/><path class="play-scene" d="M6 3l11 7-11 7Z"/>
      </svg>
    </button>`;
}

// Six related weather controls with distinct silhouettes and expressions.
function moodIcon(id) {
  const cloud = '<path d="M15 40C2 40 2 22 14 22C18 8 38 8 41 23C53 22 55 40 42 40Z" fill="currentColor"/>';
  const eyes = '<path d="M22 27v2m11-2v2" stroke-width="2.7"/>';
  const face = inner => `<g stroke="#293e48" stroke-width="1.85" fill="none" stroke-linecap="round">${inner}</g>`;
  const shapes = {
    sunny: '<path d="M28 3v4m0 42v4M3 28h4m42 0h4M10 10l3 3m30 30 3 3m0-36-3 3M13 43l-3 3" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="28" cy="28" r="17.5" fill="currentColor"/>' +
      face('<path d="M20 26q2-4 5 0m6 0q2-4 5 0m-13 6q5 7 10 0"/>'),
    cloudy: '<circle cx="39" cy="17" r="12" fill="#f5b951"/>' + cloud +
      face('<path d="M18 28q3 3 6 0m7 0q3 3 6 0m-12 5q3 2 5 0"/>'),
    overcast: cloud + face('<path d="M19 29l5-1m7 0 5 1m-11 5q3-3 6 0"/>'),
    rain: cloud + face(eyes+'<path d="M25 34q3-3 6 0"/>') +
      '<path d="M18 44l-2 5m12-5-2 5m12-5-2 5" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
    storm: cloud + face(eyes+'<path d="M18 23l6 3m7 0 6-3m-12 11q3-4 6 0"/>') +
      '<path d="M26 37h9l-6 7h5L21 55l4-9h-5z" fill="#ffbd36"/>',
    muggy: '<circle cx="27" cy="28" r="18.5" fill="currentColor"/>' +
      face('<path d="M17 25q4 4 6-2m8 0q2 6 6 2M19 29v1m15-1v1m-13 6q2-4 4-1t4 0 4 0"/>') +
      '<path d="M44 9q-11 14 0 15Q54 23 44 9" fill="#62b6d8" stroke="var(--card)" stroke-width="1.5"/>'
  };
  return `<svg class="mood-art art-${id}" viewBox="0 0 56 56" aria-hidden="true" focusable="false">${shapes[id]}</svg>`;
}
