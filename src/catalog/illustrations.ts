import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";

export async function illustrations() {
  const images = import.meta.glob<ImageMetadata>("../content/{papers,posts}/*/images/*.{webp,jpg,jpeg,png,gif}", { import: "default" });
  const entries = await Promise.all(Object.entries(images).map(async ([file, load]) => {
    const image = await getImage({ src: await load() });
    return [file.replace("../content/", ""), image.src] as const;
  }));
  return Object.fromEntries(entries);
}
