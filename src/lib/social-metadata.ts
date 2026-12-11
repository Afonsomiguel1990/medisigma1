// Next replaces openGraph as a whole when a page defines its own, so the
// file-based /opengraph-image from the root is lost. Pages that set
// openGraph without a specific image should use this one.
export const DEFAULT_OG_IMAGE = {
  url: "https://www.medisigma.pt/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Medisigma - Medicina do Trabalho e Segurança no Trabalho em Portugal",
};
