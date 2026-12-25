import type { ImgHTMLAttributes } from 'react';

type Source = string | { src: string; width?: number; height?: number };

// next/image, for the standalone server: an <img>. Props only Next reads are dropped
export default function Image({
  src,
  fill,
  priority: _priority,
  quality: _quality,
  placeholder: _placeholder,
  blurDataURL: _blurDataURL,
  unoptimized: _unoptimized,
  loader: _loader,
  style,
  ...props
}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: Source;
  fill?: boolean;
  priority?: unknown;
  quality?: unknown;
  placeholder?: unknown;
  blurDataURL?: unknown;
  unoptimized?: unknown;
  loader?: unknown;
}) {
  const image = typeof src === 'string' ? { src } : src;
  return (
    <img
      width={image.width}
      height={image.height}
      {...props}
      src={image.src}
      style={
        fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...style } : style
      }
    />
  );
}
