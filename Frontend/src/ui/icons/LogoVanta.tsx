// Wordmark de VANTA. Usa la fuente display vía clase; el SVG sólo aporta
// el isotipo (una "V" angular) para que escale nítido.
import type { SVGProps } from 'react';

export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M3 4h4.2l4.8 12 4.8-12H21l-7.2 16h-3.6L3 4Z"
        fill="currentColor"
      />
    </svg>
  );
}
