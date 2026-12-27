import QRCode from "qrcode";
import type { CornerShape, DotShape, LogoPreset } from "@/lib/qr-schema";

export interface QrRenderOptions {
  payload: string;
  dotShape: DotShape;
  cornerShape: CornerShape;
  fgColor: string;
  bgColor: string;
  logoPreset: LogoPreset;
  customLogoDataUrl: string | null;
  size?: number;
  margin?: number;
}

const DEFAULT_PREVIEW_PAYLOAD = "https://quickscan.app";

function isFinderModule(row: number, col: number, count: number): boolean {
  const topLeft = row < 7 && col < 7;
  const topRight = row < 7 && col >= count - 7;
  const bottomLeft = row >= count - 7 && col < 7;
  return topLeft || topRight || bottomLeft;
}

function renderFinderPattern(
  x: number,
  y: number,
  unit: number,
  cornerShape: CornerShape,
  fgColor: string
): string {
  const outerSize = unit * 7;
  const innerSize = unit * 3;
  const innerOffset = unit * 2;
  const strokeWidth = unit;

  if (cornerShape === "dot") {
    const outerRadius = outerSize / 2;
    const innerRadius = innerSize / 2;
    return [
      `<circle cx="${x + outerRadius}" cy="${y + outerRadius}" r="${outerRadius - strokeWidth / 2}" fill="none" stroke="${fgColor}" stroke-width="${strokeWidth}" />`,
      `<circle cx="${x + outerRadius}" cy="${y + outerRadius}" r="${innerRadius}" fill="${fgColor}" />`,
    ].join("");
  }

  const outerRx = cornerShape === "rounded" ? unit * 1.6 : 0;
  const innerRx = cornerShape === "rounded" ? unit * 0.75 : 0;

  return [
    `<rect x="${x + strokeWidth / 2}" y="${y + strokeWidth / 2}" width="${outerSize - strokeWidth}" height="${outerSize - strokeWidth}" rx="${outerRx}" fill="none" stroke="${fgColor}" stroke-width="${strokeWidth}" />`,
    `<rect x="${x + innerOffset}" y="${y + innerOffset}" width="${innerSize}" height="${innerSize}" rx="${innerRx}" fill="${fgColor}" />`,
  ].join("");
}

function renderPresetLogo(
  preset: Exclude<LogoPreset, "none" | "custom">,
  cx: number,
  cy: number,
  badgeSize: number,
  fgColor: string,
  bgColor: string
): string {
  const badgeBg = bgColor === "transparent" ? "#111312" : bgColor;
  const accent = "#74E8A4";
  const r = badgeSize / 2;
  const iconScale = (badgeSize * 0.56) / 24;
  const tx = cx - 12 * iconScale;
  const ty = cy - 12 * iconScale;

  let paths = "";
  switch (preset) {
    case "scan":
      paths = `<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;
      break;
    case "link":
      paths = `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;
      break;
    case "whatsapp":
      paths = `<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;
      break;
    case "wifi":
      paths = `<path d="M12 20h.01M2 8.82a15 15 0 0 1 20 0M5 12.859a10 10 0 0 1 14 0M8.5 16.429a5 5 0 0 1 7 0" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;
      break;
  }

  return [
    `<rect x="${cx - r}" y="${cy - r}" width="${badgeSize}" height="${badgeSize}" rx="${badgeSize * 0.26}" fill="${badgeBg}" stroke="${fgColor}" stroke-opacity="0.2" stroke-width="2" />`,
    `<g transform="translate(${tx}, ${ty}) scale(${iconScale})">${paths}</g>`,
  ].join("");
}

export function generateQrSvg(options: QrRenderOptions): string {
  const {
    payload,
    dotShape,
    cornerShape,
    fgColor,
    bgColor,
    logoPreset,
    customLogoDataUrl,
    size = 512,
    margin = 2,
  } = options;

  const content = payload.trim() || DEFAULT_PREVIEW_PAYLOAD;
  const hasLogo =
    (logoPreset !== "none" && logoPreset !== "custom") ||
    (logoPreset === "custom" && Boolean(customLogoDataUrl));

  const qr = QRCode.create(content, {
    errorCorrectionLevel: hasLogo ? "H" : "M",
  });

  const count = qr.modules.size;
  const totalModules = count + margin * 2;
  const unit = size / totalModules;

  // Safe center cutout for logo (approx 22% of QR modules)
  const logoModules = hasLogo ? Math.max(5, Math.floor(count * 0.24)) : 0;
  const centerStart = Math.floor((count - logoModules) / 2);
  const centerEnd = centerStart + logoModules - 1;

  const elements: string[] = [];

  if (bgColor !== "transparent") {
    elements.push(
      `<rect x="0" y="0" width="${size}" height="${size}" fill="${bgColor}" />`
    );
  }

  // Render 3 finder patterns
  const finderPositions = [
    [0, 0],
    [count - 7, 0],
    [0, count - 7],
  ];
  for (const [col, row] of finderPositions) {
    elements.push(
      renderFinderPattern(
        (col + margin) * unit,
        (row + margin) * unit,
        unit,
        cornerShape,
        fgColor
      )
    );
  }

  // Render data modules
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (!qr.modules.get(row, col)) continue;
      if (isFinderModule(row, col, count)) continue;
      if (
        hasLogo &&
        row >= centerStart &&
        row <= centerEnd &&
        col >= centerStart &&
        col <= centerEnd
      ) {
        continue;
      }

      const x = (col + margin) * unit;
      const y = (row + margin) * unit;

      if (dotShape === "dots") {
        const radius = unit * 0.43;
        elements.push(
          `<circle cx="${(x + unit / 2).toFixed(2)}" cy="${(y + unit / 2).toFixed(2)}" r="${radius.toFixed(2)}" fill="${fgColor}" />`
        );
      } else if (dotShape === "rounded") {
        const inset = unit * 0.06;
        const w = unit - inset * 2;
        const rx = unit * 0.28;
        elements.push(
          `<rect x="${(x + inset).toFixed(2)}" y="${(y + inset).toFixed(2)}" width="${w.toFixed(2)}" height="${w.toFixed(2)}" rx="${rx.toFixed(2)}" fill="${fgColor}" />`
        );
      } else if (dotShape === "classy") {
        const inset = unit * 0.04;
        const w = unit - inset * 2;
        const r = unit * 0.42;
        const x0 = x + inset;
        const y0 = y + inset;
        // Top-left and bottom-right rounded leaf shape
        const d = `M ${(x0 + r).toFixed(2)} ${y0.toFixed(2)} H ${(x0 + w).toFixed(2)} V ${(y0 + w - r).toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(x0 + w - r).toFixed(2)} ${(y0 + w).toFixed(2)} H ${x0.toFixed(2)} V ${(y0 + r).toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(x0 + r).toFixed(2)} ${y0.toFixed(2)} Z`;
        elements.push(`<path d="${d}" fill="${fgColor}" />`);
      } else {
        elements.push(
          `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${(unit + 0.2).toFixed(2)}" height="${(unit + 0.2).toFixed(2)}" fill="${fgColor}" />`
        );
      }
    }
  }

  // Render center logo
  if (hasLogo) {
    const cx = size / 2;
    const cy = size / 2;
    const badgeSize = logoModules * unit * 0.92;

    if (logoPreset === "custom" && customLogoDataUrl) {
      const badgeBg = bgColor === "transparent" ? "#111312" : bgColor;
      const r = badgeSize / 2;
      const imgPad = badgeSize * 0.12;
      const imgSize = badgeSize - imgPad * 2;
      elements.push(
        `<defs><clipPath id="qr-logo-clip"><rect x="${(cx - imgSize / 2).toFixed(2)}" y="${(cy - imgSize / 2).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" rx="${(imgSize * 0.18).toFixed(2)}" /></clipPath></defs>`
      );
      elements.push(
        `<rect x="${(cx - r).toFixed(2)}" y="${(cy - r).toFixed(2)}" width="${badgeSize.toFixed(2)}" height="${badgeSize.toFixed(2)}" rx="${(badgeSize * 0.24).toFixed(2)}" fill="${badgeBg}" />`
      );
      elements.push(
        `<image href="${customLogoDataUrl}" x="${(cx - imgSize / 2).toFixed(2)}" y="${(cy - imgSize / 2).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qr-logo-clip)" />`
      );
    } else if (logoPreset !== "custom") {
      elements.push(
        renderPresetLogo(logoPreset, cx, cy, badgeSize, fgColor, bgColor)
      );
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" shape-rendering="geometricPrecision">${elements.join("")}</svg>`;
}

export function downloadSvgFile(svgMarkup: string, fileName: string): void {
  const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadPngFile(
  svgMarkup: string,
  fileName: string,
  size = 1024
): Promise<void> {
  const svgBlob = new Blob([svgMarkup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Failed to render QR SVG to PNG"));
      image.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is unavailable");

    ctx.drawImage(img, 0, 0, size, size);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode PNG"));
      }, "image/png");
    });

    const pngUrl = URL.createObjectURL(pngBlob);
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `${fileName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(pngUrl);
  } finally {
    URL.revokeObjectURL(url);
  }
}
