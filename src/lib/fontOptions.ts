export type FontOption = {
  id: "roboto-flex" | "recursive" | "fraunces" | "space-grotesk" | "roboto-serif";
  label: string;
  reason: string;
};

export const fontOptions: FontOption[] = [
  {
    id: "roboto-flex",
    label: "Roboto Flex",
    reason: "Huge axis range (weight, width, optical size, grade, slant) makes data-to-type mappings very expressive.",
  },
  {
    id: "recursive",
    label: "Recursive",
    reason: "Designed for smooth interpolation; casual-to-mono and slant axes keep motion legible.",
  },
  {
    id: "fraunces",
    label: "Fraunces",
    reason: "Display serif with optical size and stylistic axes adds personality to feedback states.",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    reason: "Geometric but friendly forms keep motion crisp without sacrificing readability.",
  },
  {
    id: "roboto-serif",
    label: "Roboto Serif",
    reason: "High-contrast serif with variable weight and optical size creates dramatic but controlled motion.",
  },
];
