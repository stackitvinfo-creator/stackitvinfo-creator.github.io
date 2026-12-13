const art = '/media/katzenhai/';
function layer(name, x, y, width, height, attr = '') {
  return `<image href="${art}${name}.webp" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none" ${attr}/>`;
}

// Original paper pieces, positioned relative to the waterline as in Katzenhai 0.1.20.
const boat = [
  ['boot-zeitung-hinten',-118,-174,200,170],
  ['schwanz-mio',-54,-80,62,72],
  ['mantel-gelb',-30,-72,98,70],
  ['angel-bambus',8,-136,134,128],
  ['pfoten-mio',20,-74,54,52],
  ['kopf-mio-muffig',-32,-140,96,94],
  ['hut-gelb',-32,-140,96,94],
  ['boot-zeitung-vorne',-114,-60,230,96]
].map(part => layer(...part)).join('\n            ');

export const harbor = `<svg class="harbor" aria-hidden="true" viewBox="0 0 1080 600" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="mist"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".39" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff"/></linearGradient>
          <linearGradient id="water"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".54" stop-color="#fff"/></linearGradient>
          <mask id="waves"><rect width="1080" height="600" fill="url(#water)"/></mask>
          <mask id="horizon"><rect width="1080" height="600" fill="url(#mist)"/></mask>
          <radialGradient id="glow"><stop stop-color="#ffd96d" stop-opacity=".85"/><stop offset="1" stop-color="#ffb331" stop-opacity="0"/></radialGradient>
        </defs>
        <g mask="url(#horizon)">
          <svg width="1080" height="239" overflow="hidden">
            ${layer('hafen',415,-747,665,1330,'class="port"')}
          </svg>
          <svg y="238" width="1080" height="254" overflow="hidden">
            ${layer('hafen',415,-705,665,952,'class="port"')}
          </svg>
        </g>
        <g mask="url(#waves)">
          ${layer('wellenband',-55,438,1160,174)}
          <g class="float">
            <g transform="translate(655 447) scale(2.12)">
              ${boat}
              <g class="line">
                <path d="M128 -113v43" stroke="#fff4d8" stroke-width="1"/>
                <circle cx="128" cy="-47" r="44" fill="url(#glow)"/>
                ${layer('lampi-an-froh',103,-74,50,54)}
              </g>
            </g>
          </g>
          ${layer('wellenband',-125,461,1280,193)}
          ${layer('wellenband',-230,502,1340,173,'opacity=".68"')}
        </g>
      </svg>`;
