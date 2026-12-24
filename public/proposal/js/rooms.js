/** The static drawing: every room of the house, its frame and its roof. Origin 0,0; the house is 1200 by 720. */

const range = (count) => Array.from({ length: count }, (_, i) => i);

export const upstairs = `
  <rect x="110" y="214" width="320" height="210" fill="#dfe5f2"/>
  <rect x="190" y="262" width="110" height="80" rx="4" fill="#8fa6cf"/>
  <path d="M245 262v80M190 302h110" stroke="#fff" stroke-width="5"/>
  <circle cx="276" cy="282" r="9" fill="#f7efc9"/>
  <g><rect x="138" y="360" width="34" height="58" rx="5" fill="#f7e6a6"/><path d="M138 379h34M138 398h34M155 360v58" stroke="#9a7346" stroke-width="3"/></g>
  <rect x="204" y="400" width="206" height="22" rx="9" fill="#fff"/>
  <path d="M262 408q0-20 20-20h116q14 0 14 14v20H262z" fill="#5878b4"/>
  <path d="M262 408q0-20 20-20h22v34h-42z" fill="#c9d5ec"/>

  <rect x="430" y="214" width="300" height="210" fill="#eee7c8"/>
  <g fill="#fffdf4" stroke="#9a7346" stroke-width="4">
    <rect x="450" y="262" width="78" height="160"/><rect x="528" y="262" width="78" height="160"/>
  </g>
  <path d="M476 262v160M502 262v160M554 262v160M580 262v160M450 302h156M450 342h156M450 382h156" stroke="#c4a172" stroke-width="2"/>
  <rect x="650" y="262" width="40" height="84" fill="#fffdf4"/><path d="M646 262h48M646 346h48" stroke="#6b4c2b" stroke-width="5"/>
  <circle cx="670" cy="300" r="11" fill="#27457f"/>
  <rect x="616" y="384" width="98" height="9" rx="3" fill="#8a5f34"/><path d="M626 393v28M704 393v28" stroke="#8a5f34" stroke-width="7"/>
  <path d="M655 371h18v13h-18z" fill="#6f8148"/>
  <rect x="430" y="418" width="300" height="6" fill="#a9b870"/>

  <rect x="730" y="214" width="124" height="210" fill="#a87a48"/>
  <rect x="742" y="258" width="100" height="166" fill="#7c5530"/>
  <rect x="742" y="338" width="100" height="8" fill="#c79a63"/>
  <g><rect x="752" y="318" width="80" height="20" rx="7" fill="#e9b949"/><rect x="752" y="300" width="80" height="20" rx="7" fill="#f3d58a"/></g>
  <rect x="756" y="396" width="72" height="26" rx="12" fill="#fff"/>

  <rect x="854" y="214" width="236" height="210" fill="#cfe6ec"/>
  <path d="M880 268q14-20 32-8 22-12 34 8z" fill="#fff"/>
  <path d="M872 292h200" stroke="#7b8794" stroke-width="4"/>
  <path d="M1000 292l-20 12 6 14 10-5v42h40v-42l10 5 6-14-20-12z" fill="#fff" stroke="#9fb3c4" stroke-width="2"/>
  <g class="dog">
    <path class="tail" d="M906 388q-20-8-18-26" stroke="#b9804a" stroke-width="10" stroke-linecap="round" fill="none"/>
    <rect x="902" y="376" width="62" height="28" rx="14" fill="#c98f56"/>
    <path d="M914 400v20M928 400v20M944 400v20M956 400v20" stroke="#b9804a" stroke-width="8" stroke-linecap="round"/>
    <circle cx="968" cy="366" r="19" fill="#c98f56"/><path d="M954 354l2-18 13 12zM972 348l12-14 2 20z" fill="#9a6a3a"/>
    <ellipse cx="982" cy="372" rx="9" ry="7" fill="#f4e3cd"/><circle cx="988" cy="369" r="3" fill="#16213a"/><circle cx="971" cy="362" r="2.6" fill="#16213a"/>
  </g>
  <g stroke="#fff" stroke-width="5"><path d="M854 382h236"/><path d="${range(12).map((i) => `M${866 + i * 20} 382v40`).join("")}" stroke-width="3"/></g>`;

export const downstairs = `
  <rect x="110" y="436" width="180" height="220" fill="#eadcc5"/>
  <rect x="122" y="492" width="72" height="164" fill="#7c5530"/><path d="M146 492v164M170 492v164" stroke="#a87a48" stroke-width="4"/><circle cx="184" cy="580" r="4" fill="#f3d58a"/>
  <rect x="222" y="560" width="68" height="76" fill="#c79a63"/><path d="M222 598h68M256 560v76" stroke="#8a5f34" stroke-width="3"/>
  <path d="M248 560v-22" stroke="#6f8148" stroke-width="4"/><path d="M248 542q-18-6-16-24 16 4 16 24zM248 536q14-4 16-20-16 2-16 20z" fill="#7f9455"/>
  <rect x="206" y="636" width="84" height="20" fill="#a87a48"/>
  <path d="M112 655v-11h11q11 3 14 11zM139 655v-11h11q11 3 14 11z" fill="#27457f" stroke="#fff" stroke-width="2"/>

  <rect x="290" y="436" width="300" height="220" fill="#f5e6d8"/>
  <rect x="312" y="640" width="250" height="14" rx="6" fill="#d9b8a0"/>
  <rect x="318" y="556" width="136" height="50" rx="14" fill="#4f7a72"/><rect x="306" y="584" width="160" height="50" rx="12" fill="#5f8f86"/><rect x="326" y="582" width="120" height="26" rx="8" fill="#79a79e"/>
  <path d="M320 634v12M452 634v12" stroke="#3b2a18" stroke-width="7"/>
  <rect x="496" y="616" width="84" height="30" rx="3" fill="#8a5f34"/><rect x="500" y="558" width="76" height="52" rx="5" fill="#16213a"/><rect class="screen" x="506" y="564" width="64" height="40" rx="2" fill="#8fc3cf"/>

  <rect x="590" y="436" width="218" height="220" fill="#e0ead2"/>
  <path d="M600 506h116" stroke="#8a5f34" stroke-width="7"/><path d="M612 502v-14h16v14zM636 502v-20h12v20zM658 502v-12h22v12z" fill="#27457f"/>
  <rect x="598" y="584" width="136" height="72" fill="#fff"/><rect x="594" y="576" width="144" height="10" rx="3" fill="#8a5f34"/><path d="M666 588v66" stroke="#cdd6ba" stroke-width="3"/>
  <g class="cooker">
    <path class="steam" d="M640 524q-7-9 0-17t0-17M656 524q-7-9 0-17t0-17" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>
    <rect x="618" y="538" width="62" height="38" rx="12" fill="#fff" stroke="#8291ab" stroke-width="3"/><path d="M620 546q29-24 58 0z" fill="#c9d2e0" stroke="#8291ab" stroke-width="3"/><circle cx="649" cy="560" r="5" fill="#e9b949"/>
  </g>
  <rect x="746" y="506" width="52" height="150" rx="6" fill="#b9cbd6"/><path d="M746 560h52M755 530v18M755 572v26" stroke="#7e95a5" stroke-width="4"/>

  <g class="bowls">
    <rect x="684" y="612" width="118" height="9" rx="4" fill="#8a5f34"/><path d="M694 620v36M792 620v36" stroke="#6b4c2b" stroke-width="7"/>
    <path d="M688 592h42q-2 20-14 20h-14q-12 0-14-20z" fill="#27457f"/><path d="M691 592q18-20 36 0z" fill="#fff"/>
    <path d="M734 597h34q-2 15-11 15h-12q-9 0-11-15z" fill="#c7432b"/><path d="M737 597q14-16 28 0z" fill="#fff"/>
    <path d="M772 601h26q-2 11-8 11h-10q-6 0-8-11z" fill="#e9b949"/><path d="M774 601q11-13 22 0z" fill="#fff"/>
    <path class="steam" d="M702 576q-6-8 0-15t0-15M716 576q-6-8 0-15t0-15" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none"/>
  </g>

  <rect x="808" y="436" width="152" height="220" fill="#d5e8ea"/>
  <ellipse cx="926" cy="530" rx="22" ry="30" fill="#f3fbfc" stroke="#8a5f34" stroke-width="5"/>
  <rect x="898" y="590" width="58" height="12" rx="5" fill="#fff"/><rect x="906" y="602" width="44" height="54" fill="#c79a63"/><path d="M926 590v-14h-12" stroke="#7e95a5" stroke-width="5" fill="none"/>

  <rect x="960" y="436" width="130" height="220" fill="#c3dde2"/>
  <path d="${range(4).map((i) => `M960 ${492 + i * 40}h130`).join("")}${range(3).map((i) => `M${992 + i * 33} 436v220`).join("")}" stroke="#d8ebee" stroke-width="3"/>
  <path d="M1072 600v-108h-26" stroke="#7e95a5" stroke-width="5" fill="none"/><path d="M1034 492h22l5 10h-32z" fill="#7e95a5"/>
  <path d="M970 594h114v36q0 22-22 22h-70q-22 0-22-22z" fill="#fff"/><rect x="964" y="588" width="126" height="12" rx="6" fill="#8fa9b8"/>`;

export const frame = `
  <g fill="#6b4c2b"><rect x="98" y="424" width="1004" height="12"/><rect x="98" y="656" width="1004" height="14"/>
  <rect x="98" y="214" width="12" height="450"/><rect x="1090" y="436" width="12" height="226"/>
  <rect x="427" y="214" width="6" height="212"/><rect x="727" y="214" width="6" height="212"/><rect x="851" y="214" width="6" height="212"/>
  <rect x="287" y="436" width="6" height="222"/><rect x="587" y="436" width="6" height="222"/><rect x="805" y="436" width="6" height="222"/><rect x="957" y="436" width="6" height="222"/></g>`;

export const roof = `
  <path d="M20 206 Q300 168 470 62 L730 62 Q900 168 1180 206 L1180 220 L20 220Z" fill="#2c3f6e"/>
  <g stroke="#4a62a0" stroke-width="3" fill="none">
    ${range(17).map((i) => `<path d="M${488 + i * 14} 66 Q${440 + i * 20} 150 ${120 + i * 60} 206"/>`).join("")}
  </g>
  <path d="M446 64h308q6-22 20-24-60-6-174-6t-174 6q14 2 20 24z" fill="#1c2b54"/>
  <rect x="14" y="206" width="1172" height="13" rx="6" fill="#1c2b54"/>`;

/** The same scatter on every visit, without the visible rows a simple step would make. */
const scatter = (seed) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const STARS = range(150).map((i) => {
  const x = (-1100 + scatter(i) * 3400).toFixed();
  const y = (-1080 + scatter(i + 500) * 1200).toFixed();
  return `<circle cx="${x}" cy="${y}" r="${1.6 + (i % 4) * 0.8}" style="animation-delay:${(i % 9) * -0.7}s"/>`;
}).join("");

const pine = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-60" width="18" height="64" fill="#2a2036"/>
  <path d="M0-330-62-210h28l-52 86h32l-56 88H110L54-124h32l-52-86h28z" fill="#17325a"/><path d="M0-330v294h110L54-124h32l-52-86h28z" fill="#12284b"/></g>`;

const lantern = (x) => `
  <g transform="translate(${x} 672)"><circle cy="-92" r="150" fill="url(#glow)"/>
  <path d="M-34 0h68l-8-16h-52zM-9-16h18v-46H-9zM-30-62h60l-6-12h-48z" fill="#5b6480"/><rect x="-22" y="-108" width="44" height="34" fill="#ffd98a"/>
  <path d="M-3-108h6v34h-6zM-22-94h44v5h-44z" fill="#5b6480"/><path d="M-48-104q38-14 42-36h12q4 22 42 36zM-7-140h14v-12H-7z" fill="#6d7796"/></g>`;

/** Dusk around the house, drawn far past its edges so no screen shape shows a border. */
export const landscape = `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1737"/><stop offset=".45" stop-color="#1c3568"/><stop offset=".74" stop-color="#42698c"/><stop offset=".9" stop-color="#e79a68"/><stop offset="1" stop-color="#ffc98a"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset="1" stop-color="#ffe08a" stop-opacity=".18"/></linearGradient>
  </defs>
  <rect x="-3400" y="-2600" width="8000" height="1700" fill="#0c1737"/>
  <rect x="-3400" y="-902" width="8000" height="1580" fill="url(#sky)"/>
  <g class="stars" fill="#fff">${STARS}</g>
  <g><circle cx="1010" cy="-150" r="250" fill="url(#glow)" opacity=".5"/><circle cx="1010" cy="-150" r="74" fill="#fff4d6"/><path d="M984-186a14 14 0 1 0 1 0zM1036-128a20 20 0 1 0 1 0zM990-116a8 8 0 1 0 1 0z" fill="#f0dfb4"/></g>
  <path d="M-3400 672V430q700-210 1300-90 500-250 1000-60 420-170 900 40 480-260 1050-30 560-190 1150 30 700-160 2600 60v292z" fill="#23466f"/>
  <path d="M-3400 672V560q900-170 1700-60 700-150 1400 10 800-170 1700 10 900-150 3200 30v122z" fill="#1a3560"/>
  ${pine(-160, 676, 1.15)}${pine(-330, 676, 0.85)}${pine(-560, 676, 1.3)}${pine(1330, 676, 1)}${pine(1530, 676, 1.35)}${pine(1760, 676, 0.8)}
  <rect x="-3400" y="668" width="8000" height="2600" fill="#142a3f"/>
  <path d="M-3400 668h8000v26q-900-18-1900-6t-2100 0-1900 0-2100-4z" fill="#2f5a4e"/>
  <g fill="#26475a"><ellipse cx="66" cy="712" rx="62" ry="13"/><ellipse cx="-46" cy="748" rx="76" ry="15"/><ellipse cx="-196" cy="796" rx="96" ry="18"/></g>
  ${lantern(-60)}${lantern(1230)}
  <g class="fireflies" fill="#ffe48a">${range(12).map((i) => `<circle cx="${-300 + ((i * 431) % 1900)}" cy="${700 + ((i * 97) % 150)}" r="4.500" style="animation-delay:${i * -1.3}s"/>`).join("")}</g>`;
