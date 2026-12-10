import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";

const cormorantNormal = loadCormorant("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin", "latin-ext"],
});

const cormorantItalic = loadCormorant("italic", {
  weights: ["400", "600"],
  subsets: ["latin", "latin-ext"],
});

const jakarta = loadJakarta("normal", {
  weights: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
});

export const DISPLAY_FONT = cormorantNormal.fontFamily;
export const QUOTE_FONT = cormorantItalic.fontFamily;
export const BODY_FONT = jakarta.fontFamily;
