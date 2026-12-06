const svgNamespace = "http://www.w3.org/2000/svg";

function animationRules(names, prefix) {
  const rules = new Map();
  for (const sheet of document.styleSheets) {
    // Cross-origin stylesheets do not expose their rules.
    try {
      for (const rule of sheet.cssRules) {
        if (rule.type === CSSRule.KEYFRAMES_RULE && names.has(rule.name)) {
          rules.set(
            rule.name,
            rule.cssText.replace(rule.name, `${prefix}-${rule.name}`),
          );
        }
      }
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
  }

  if (rules.size !== names.size)
    throw new Error("The animation isn’t ready to copy yet.");
  return [...rules.values()].join("\n");
}

export function exportMascotSvg({ source, overlay, state, label, motion }) {
  const prefix = `mascot-${crypto.getRandomValues(new Uint32Array(2)).join("-")}`;
  const names = new Set([motion.name]);
  const layers = overlay.cloneNode(true);
  layers.removeAttribute("class");
  layers.removeAttribute("data-mascot-overlay");
  layers.setAttribute("width", "100");
  layers.setAttribute("height", "100");
  layers.setAttribute("overflow", "visible");

  for (const element of layers.querySelectorAll("[style]")) {
    const name = element.style.animationName;
    if (name.startsWith("mascot")) {
      names.add(name);
      element.style.animationName = `${prefix}-${name}`;
    }
  }

  // The preview drives blinking with JavaScript. Use a repeating SVG-safe CSS
  // animation in the exported artwork so it can also run in an image element.
  const eyes = layers.querySelectorAll("[data-mascot-blink]");
  for (const eye of eyes) {
    eye.removeAttribute("data-mascot-blink");
    eye.style.removeProperty("transform");
    eye.style.removeProperty("transition");
    eye.style.animation = `${prefix}-blink 5s linear infinite`;
    eye.classList.add("mascot-motion-safe");
  }

  const css = `${animationRules(names, prefix)}
${eyes.length ? `@keyframes ${prefix}-blink { 0%, 44%, 48%, 100% { transform: scaleY(1) } 46% { transform: scaleY(.08) } }` : ""}
${["thinking", "loading", "cyber"].includes(state) ? `@keyframes ${prefix}-sheen { from { transform: translateX(-110px) } to { transform: translateX(110px) } }` : ""}
@media (prefers-reduced-motion: reduce) { .${prefix} .mascot-motion-safe { animation: none !important } }`;
  const imageUrl = `data:image/svg+xml,${encodeURIComponent(source)}`;
  const hasSheen = ["thinking", "loading", "cyber"].includes(state);
  const sheen = hasSheen
    ? `<defs>
    <mask id="${prefix}-mask" x="0" y="0" width="100" height="100" maskUnits="userSpaceOnUse" style="mask-type:alpha">
      <image width="100" height="100" href="${imageUrl}" />
    </mask>
    <linearGradient id="${prefix}-shine">
      <stop stop-color="#fff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".45"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>`
    : "";
  const serializer = new XMLSerializer();

  return `<svg xmlns="${svgNamespace}" class="${prefix}" viewBox="-12 -12 124 124" width="160" height="160" role="img" aria-label="${label} mascot">
  <title>${label} mascot</title>
  <style>${css}</style>
  ${sheen}
  <g class="mascot-motion-safe" style="transform-box:fill-box;transform-origin:center;animation:${prefix}-${motion.name} ${motion.duration}s ${motion.timing} ${motion.iteration}">
    <image width="100" height="100" href="${imageUrl}"${state === "error" ? ' style="filter:saturate(.88)"' : ""}/>
    ${hasSheen ? `<g mask="url(#${prefix}-mask)"><rect class="mascot-motion-safe" x="25" width="50" height="100" fill="url(#${prefix}-shine)" style="animation:${prefix}-sheen 2.7s linear infinite"/></g>` : ""}
    ${serializer.serializeToString(layers)}
  </g>
</svg>`;
}
