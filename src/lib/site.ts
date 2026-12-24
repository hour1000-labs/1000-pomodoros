export const SITE_NAME = 'Made of Minutes';
export const SITE_TITLE = 'Made of Minutes — Focus Timer & Practice Tracker';
export const SITE_DESCRIPTION =
  'A Pomodoro focus timer and practice tracker. Pick a skill, focus for 25 minutes and watch your tomato collection grow.';
export const SITE_URL = 'https://hour1000-labs.github.io/1000-pomodoros/';
export const SITE_SOCIAL_IMAGE_URL = `${SITE_URL}og-image.png`;

export function getPublicAssetPath(assetPath: string) {
  const baseUrl = import.meta.env.BASE_URL;
  const normalizedAssetPath = assetPath.replace(/^\/+/, '');

  return `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}${normalizedAssetPath}`;
}
