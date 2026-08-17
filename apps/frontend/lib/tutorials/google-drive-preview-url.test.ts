import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getGoogleDrivePreviewUrl } from "./google-drive-preview-url.ts";

describe("getGoogleDrivePreviewUrl", () => {
  it("converts a Drive share link into an embeddable preview URL", () => {
    const shareUrl =
      "https://drive.google.com/file/d/1qKLe07oGqRWtMLQpv6AoeYTz5lRaOFNz/view?usp=drive_link";

    assert.equal(
      getGoogleDrivePreviewUrl(shareUrl),
      "https://drive.google.com/file/d/1qKLe07oGqRWtMLQpv6AoeYTz5lRaOFNz/preview",
    );
  });

  it("leaves an existing preview URL unchanged", () => {
    const previewUrl =
      "https://drive.google.com/file/d/1qKLe07oGqRWtMLQpv6AoeYTz5lRaOFNz/preview";

    assert.equal(getGoogleDrivePreviewUrl(previewUrl), previewUrl);
  });

  it("converts an open?id= share URL", () => {
    assert.equal(
      getGoogleDrivePreviewUrl(
        "https://drive.google.com/open?id=1qKLe07oGqRWtMLQpv6AoeYTz5lRaOFNz",
      ),
      "https://drive.google.com/file/d/1qKLe07oGqRWtMLQpv6AoeYTz5lRaOFNz/preview",
    );
  });
});
