export const SITE_NAME = '1000 Pomodoros';
export const SITE_TITLE = '1000 Pomodoros — Visual Progress Tracker';
export const SITE_DESCRIPTION =
  'Choose one clear Next step, focus for 25 minutes, and build visible progress toward a meaningful goal.';
export const SITE_URL = 'https://hour1000-labs.github.io/1000-pomodoros/';
export const SITE_SOCIAL_IMAGE_URL = `${SITE_URL}og-image.png`;

export function getPublicAssetPath(assetPath: string) {
  const baseUrl = import.meta.env.BASE_URL;
  const normalizedAssetPath = assetPath.replace(/^\/+/, '');

  return `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}${normalizedAssetPath}`;
}
