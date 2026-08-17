const FILE_ID_IN_PATH = /\/file\/d\/([a-zA-Z0-9_-]+)/;
const FILE_ID_IN_QUERY = /[?&]id=([a-zA-Z0-9_-]+)/;

export function getGoogleDrivePreviewUrl(url: string): string {
  const fileId =
    url.match(FILE_ID_IN_PATH)?.[1] ?? url.match(FILE_ID_IN_QUERY)?.[1];

  if (!fileId) {
    throw new Error(`Could not parse a Google Drive file id from: ${url}`);
  }

  return `https://drive.google.com/file/d/${fileId}/preview`;
}
