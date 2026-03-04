export default function splitTextToSpans(text: string) {
  return Array.from(text).map((char, index) => {
    const span = document.createElement("span");
    span.className = "char";
    span.dataset.index = String(index);
    span.textContent = char === " " ? "\u00A0" : char;
    return span;
  });
}
