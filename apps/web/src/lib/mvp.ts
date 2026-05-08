export function isStaticGalleryMvp(): boolean {
  const configured = process.env.PRISM_MVP_MODE ?? process.env.NEXT_PUBLIC_PRISM_MVP_MODE;
  if (configured !== undefined && configured.trim().length > 0) {
    return configured === "static-gallery";
  }

  return process.env.NODE_ENV === "production";
}

export function showDevelopmentSurfaces(): boolean {
  if (process.env.PRISM_SHOW_DEV_SURFACES === "true" || process.env.NEXT_PUBLIC_PRISM_SHOW_DEV_SURFACES === "true") {
    return true;
  }

  return !isStaticGalleryMvp();
}

