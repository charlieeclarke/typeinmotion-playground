type FontAxes = Partial<{
  wght: number;
  wdth: number;
  opsz: number;
  slnt: number;
  ital: number;
  GRAD: number;
}>;

export default function setFontAxes(element: HTMLElement | null, axes: FontAxes) {
  if (!element) return;
  const settings = Object.entries(axes)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `"${key}" ${Number(value).toFixed(2)}`)
    .join(", ");

  if (settings.length > 0) {
    element.style.fontVariationSettings = settings;
  }
}
