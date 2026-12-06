export function sanitizeSvg(source) {
  const parser = new DOMParser();
  const document = parser.parseFromString(source, "image/svg+xml");
  const parserError = document.querySelector("parsererror");
  if (parserError) throw new Error("This SVG could not be parsed.");

  const svg = document.documentElement;
  if (!svg || svg.tagName.toLowerCase() !== "svg")
    throw new Error("The selected file is not a valid SVG.");

  const blockedTags = new Set([
    "script",
    "foreignobject",
    "iframe",
    "object",
    "embed",
    "audio",
    "video",
  ]);
  const walker = document.createTreeWalker(svg, NodeFilter.SHOW_ELEMENT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach((node) => {
    if (blockedTags.has(node.tagName.toLowerCase())) {
      node.remove();
      return;
    }

    Array.from(node.attributes).forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.replace(/\s/g, "").toLowerCase();
      if (name.startsWith("on") || value.startsWith("javascript:"))
        node.removeAttribute(attribute.name);
    });
  });

  if (!svg.getAttribute("viewBox")) {
    const width = parseFloat(svg.getAttribute("width")) || 200;
    const height = parseFloat(svg.getAttribute("height")) || 200;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  const markup = new XMLSerializer().serializeToString(svg);
  return svg.namespaceURI
    ? markup
    : markup.replace(
        /^<svg(?=[\s>])/,
        '<svg xmlns="http://www.w3.org/2000/svg"',
      );
}

export function mascotColorMatrix(hex) {
  if (!hex) return [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

  const channels = [1, 3, 5].map(
    (offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255,
  );
  // Retain the artwork's luminance and original alpha while shifting its hue.
  return [
    ...channels.flatMap((channel) => [
      0.09,
      0.31,
      0.04,
      0,
      0.95 * channel - 0.17,
    ]),
    0,
    0,
    0,
    1,
    0,
  ];
}

export function tintSvg(source, hex) {
  const document = new DOMParser().parseFromString(source, "image/svg+xml");
  const svg = document.documentElement;
  const namespace = "http://www.w3.org/2000/svg";
  let id = "mascot-tint";
  while (document.getElementById(id)) id += "-tint";

  const filter = document.createElementNS(namespace, "filter");
  filter.id = id;
  filter.setAttribute("color-interpolation-filters", "sRGB");

  const matrix = document.createElementNS(namespace, "feColorMatrix");
  matrix.setAttribute("values", mascotColorMatrix(hex).join(" "));
  filter.append(matrix);
  const definitions = document.createElementNS(namespace, "defs");
  definitions.append(filter);
  svg.prepend(definitions);

  const originalFilter = svg.style.filter;
  svg.style.filter =
    originalFilter && originalFilter !== "none"
      ? `${originalFilter} url(#${id})`
      : `url(#${id})`;

  return new XMLSerializer().serializeToString(svg);
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export function analyzeImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const width = image.naturalWidth || image.width || 1;
      const height = image.naturalHeight || image.height || 1;
      const maxSide = 220;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      const canvasWidth = Math.max(1, Math.round(width * scale));
      const canvasHeight = Math.max(1, Math.round(height * scale));
      const canvas = window.document.createElement("canvas");
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });

      if (!context) {
        resolve({
          width,
          height,
          dominantColor: null,
          centroid: null,
          alphaBounds: null,
        });
        return;
      }

      context.drawImage(image, 0, 0, canvasWidth, canvasHeight);

      try {
        const { data } = context.getImageData(0, 0, canvasWidth, canvasHeight);
        let weightedX = 0;
        let weightedY = 0;
        let totalWeight = 0;
        let minX = canvasWidth;
        let minY = canvasHeight;
        let maxX = -1;
        let maxY = -1;
        const buckets = new Map();

        for (let y = 0; y < canvasHeight; y += 1) {
          for (let x = 0; x < canvasWidth; x += 1) {
            const index = (y * canvasWidth + x) * 4;
            const r = data[index];
            const g = data[index + 1];
            const b = data[index + 2];
            const alpha = data[index + 3];
            if (alpha < 28) continue;

            const weight = alpha / 255;
            weightedX += x * weight;
            weightedY += y * weight;
            totalWeight += weight;
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);

            const brightness = (r + g + b) / 3;
            if (brightness > 34 && brightness < 246) {
              const qr = Math.round(r / 24) * 24;
              const qg = Math.round(g / 24) * 24;
              const qb = Math.round(b / 24) * 24;
              const key = `${qr},${qg},${qb}`;
              buckets.set(key, (buckets.get(key) || 0) + weight);
            }
          }
        }

        let dominantColor = null;
        let dominantCount = 0;
        buckets.forEach((count, key) => {
          if (count > dominantCount) {
            dominantCount = count;
            const [r, g, b] = key.split(",").map(Number);
            dominantColor = rgbToHex({
              r: Math.min(255, r),
              g: Math.min(255, g),
              b: Math.min(255, b),
            });
          }
        });

        resolve({
          width,
          height,
          dominantColor,
          centroid:
            totalWeight > 0
              ? {
                  x: (weightedX / totalWeight / canvasWidth) * 100,
                  y: (weightedY / totalWeight / canvasHeight) * 100,
                }
              : null,
          alphaBounds:
            maxX >= 0
              ? {
                  left: (minX / canvasWidth) * 100,
                  top: (minY / canvasHeight) * 100,
                  right: (maxX / canvasWidth) * 100,
                  bottom: (maxY / canvasHeight) * 100,
                }
              : null,
        });
      } catch {
        resolve({
          width,
          height,
          dominantColor: null,
          centroid: null,
          alphaBounds: null,
        });
      }
    };

    image.onerror = () => reject(new Error("The image could not be read."));
    image.src = src;
  });
}

export function formatBytes(bytes = 0) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
