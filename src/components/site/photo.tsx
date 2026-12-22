import Image, { type ImageProps } from "next/image";

const STORAGE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

/** Photos from this site or its storage are resized for the screen; any other address is shown as it is. */
const resizable = (url: string) => url.startsWith("/") || (STORAGE !== "" && url.startsWith(`${STORAGE.replace(/\/+$/, "")}/storage/v1/object/public/`));

/** A photo filling its frame, which sets the shape. `sizes` tells the browser how wide the frame is. */
export function Photo({ src, alt, sizes, ...rest }: Omit<ImageProps, "src" | "fill" | "sizes"> & { src: string; sizes: string }) {
  return <Image src={src} alt={alt} fill sizes={sizes} unoptimized={!resizable(src)} {...rest} />;
}
