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
    quest: '<path d="M9 16C7 14 4 11 4 8a8 7 0 0 1 16 0c0 3-3 6-5 8Z" fill="currentColor" fill-opacity=".08"/><path d="M12 1Q6 8 11 16m1-15q6 7 1 15M10 19h4v3h-4z"/>',
    cooler: '<path d="M12 18C5 18 2 14 2 8c3 0 6 2 7 4m6 0c1-2 4-4 7-4q0 10-10 10Z" fill="currentColor" fill-opacity=".09"/><path d="M12 18Q5 11 12 3q7 8 0 15ZM6 21h12"/>',
    trivia: '<path d="m4 10 13-7 3 7-14 5Z" fill="currentColor" fill-opacity=".1"/><path d="m16 2 5 9M4 12l-2 1 1 3 2-1m7-2-5 8m5-8 5 8m-5-8v7"/>',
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
    quest: '<path d="M9 16C7 14 4 11 4 8a8 7 0 0 1 16 0c0 3-3 6-5 8Z" fill="currentColor" fill-opacity=".08"/><path d="M12 1Q6 8 11 16m1-15q6 7 1 15M10 19h4v3h-4z"/>',
    cooler: '<path d="M12 18C5 18 2 14 2 8c3 0 6 2 7 4m6 0c1-2 4-4 7-4q0 10-10 10Z" fill="currentColor" fill-opacity=".09"/><path d="M12 18Q5 11 12 3q7 8 0 15ZM6 21h12"/>',
    trivia: '<path d="m4 10 13-7 3 7-14 5Z" fill="currentColor" fill-opacity=".1"/><path d="m16 2 5 9M4 12l-2 1 1 3 2-1m7-2-5 8m5-8 5 8m-5-8v7"/>',
    alarm: { label: "睡前时光", title: "把今天轻轻放下", text: "给明天留点期待。" },
  };
  const page = pages[name];
  return `<header class="page-intro">${coastline(name)}<div class="intro-copy"><p class="intro-label">${page.label}</p><h1 tabindex="-1">${page.title}</h1><p class="intro-description">${page.text}</p></div></header>`;
}

// The decorative horizon shares the selected mood, never the text of a journal.
function coastline(sky) {
  const feature = {
    quest: '<path d="M9 16C7 14 4 11 4 8a8 7 0 0 1 16 0c0 3-3 6-5 8Z" fill="currentColor" fill-opacity=".08"/><path d="M12 1Q6 8 11 16m1-15q6 7 1 15M10 19h4v3h-4z"/>',
    cooler: '<path d="M12 18C5 18 2 14 2 8c3 0 6 2 7 4m6 0c1-2 4-4 7-4q0 10-10 10Z" fill="currentColor" fill-opacity=".09"/><path d="M12 18Q5 11 12 3q7 8 0 15ZM6 21h12"/>',
    trivia: '<path d="m4 10 13-7 3 7-14 5Z" fill="currentColor" fill-opacity=".1"/><path d="m16 2 5 9M4 12l-2 1 1 3 2-1m7-2-5 8m5-8 5 8m-5-8v7"/>',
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

// 用统一的线宽、云形和暖色太阳画出六种不同的天气。标签承担具体情绪含义。
function moodIcon(id) {
  const cloud = '<path d="M10 31a7 7 0 1 1 1-14 10 10 0 0 1 19 1 6.5 6.5 0 0 1 0 13Z" fill="var(--cloud,#d7e4ef)" stroke="var(--edge,#557698)"/>';
  const sun = '<circle cx="20" cy="20" r="10" fill="#ffd581" stroke="#cf7828"/>';
  const shapes = {
    sunny: sun+'<path stroke="#cf7828" d="M20 2v4m0 28v4M2 20h4m28 0h4M7 7l3 3m20 20 3 3m0-26-3 3M10 30l-3 3"/>',
    cloudy:'<circle cx="27" cy="13" r="9" fill="#ffd07e" stroke="#c17828"/><g transform="translate(0 6) scale(.87)" style="--cloud:#bde6dd;--edge:#41877d">'+cloud+'</g>',
    overcast:'<g transform="translate(7 -1) scale(.83)" style="--cloud:#9caec3;--edge:#566783">'+cloud+'</g><g transform="translate(0 8) scale(.83)">'+cloud+'</g>',
    rain:'<g transform="translate(1 -3) scale(.94)" style="--cloud:#bcddfa;--edge:#397ab1">'+cloud+'</g><path d="m13 30-2 5m10-5-2 6m10-6-2 5" stroke="#4389c8"/>',
    storm:'<g transform="translate(1 -3) scale(.94)" style="--cloud:#ffb19e;--edge:#b45442">'+cloud+'</g><path d="m21 19-6 10h6l-2 9 10-14h-6l3-5Z" fill="#ffda83" stroke="#b9672b"/>',
    muggy:'<path d="M5 14h18a5 5 0 1 0-5-5M3 21h29a5 5 0 1 0-4-8M7 28h16a4 4 0 1 1-4 5" stroke="#9980c8" stroke-width="2.8"/>'
  };
  return `<svg class="mood-art" viewBox="0 0 40 40" fill="none" stroke-width="2.2" aria-hidden="true">${shapes[id] || cloud}</svg>`;
}
