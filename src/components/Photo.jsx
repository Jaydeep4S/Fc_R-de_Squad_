import { useCallback, useState } from "react";
import { ImagePlus } from "lucide-react";

/**
 * Real-photo frame.
 *  - Lazy-loads by default, reserves space via width/height (no layout shift).
 *  - If the file doesn't exist yet, renders an honest "add photo" placeholder
 *    showing the exact path to drop the squad's photo into — never a stock image.
 */
export default function Photo({
  src,
  alt,
  width,
  height,
  sizes = "100vw",
  srcSet,
  priority = false,
  fill = false,
  className = "",
  imgClassName = "",
  placeholderLabel,
  compact = false,
  onStatus,
}) {
  const [status, setStatus] = useState(src ? "loading" : "missing");

  const update = useCallback(
    (next) => {
      setStatus(next);
      onStatus?.(next);
    },
    [onStatus],
  );

  // Catch images that finished loading before React attached handlers (cache hits).
  const refCb = useCallback(
    (img) => {
      if (img && img.complete) update(img.naturalWidth > 0 ? "loaded" : "missing");
    },
    [update],
  );

  const ratio = width && height ? `${width} / ${height}` : undefined;

  return (
    <div
      className={`relative overflow-hidden bg-coal-800 ${fill ? "absolute inset-0" : ""} ${className}`}
      style={!fill && ratio ? { aspectRatio: ratio } : undefined}
    >
      {status !== "missing" && src && (
        <img
          ref={refCb}
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={() => update("loaded")}
          onError={() => update("missing")}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-1000 ease-expo ${
            status === "loaded" ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
          } ${imgClassName}`}
        />
      )}

      {status === "loading" && <div className="absolute inset-0 animate-pulse bg-coal-700/60" aria-hidden="true" />}

      {status === "missing" && (
        <PhotoPlaceholder label={placeholderLabel ?? alt} path={src} compact={compact} />
      )}
    </div>
  );
}

function PhotoPlaceholder({ label, path, compact }) {
  return (
    <div
      role="img"
      aria-label={`Photo placeholder: ${label}`}
      className="grain absolute inset-0 flex flex-col justify-between bg-[radial-gradient(120%_90%_at_20%_0%,#26262A_0%,#151517_45%,#0E0E0F_100%)] p-4"
    >
      {/* faint road-line motif */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="pointer-events-none absolute inset-x-[12%] top-1/2 h-[2px] translate-y-3 road-lines opacity-20" />

      <span className="placeholder-chip relative self-start">
        <ImagePlus className="h-3 w-3" aria-hidden="true" />
        Squad photo
      </span>
      {!compact && (
        <div className="relative">
          <p className="font-sans text-sm text-bone-dim">{label}</p>
          {path && <p className="mt-1 break-all font-mono text-[10px] text-bone-mute">public{path}</p>}
        </div>
      )}
    </div>
  );
}
