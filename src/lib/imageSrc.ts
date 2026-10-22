import type { StaticImageData } from "next/image";

/** Accepts a URL string or a statically imported image. */
export type ImageSource = string | StaticImageData;

/** Resolves either form to a plain string path (no StaticImageData type errors). */
export const toSrc = (image: ImageSource): string =>
  typeof image === "string" ? image : image.src;