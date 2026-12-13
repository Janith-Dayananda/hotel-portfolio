# Cloudinary and Media Analysis

## Overview and source of truth

There are two media models/flows in this codebase. The current root Mobixa admin UI uses `PortfolioItem` and uploads images through a server-buffered Cloudinary helper. The backend also has a separate `Media`/`Category` API with signed direct Cloudinary uploads, external video links, and publish state, but the current frontend has no caller/admin screen for those endpoints. The README's general local-upload description does not fully match these current paths.

Relevant source: `backend/lib/cloudinary.js`, `backend/routes/portfolio.js`, `backend/routes/media.js`, `backend/models/PortfolioItem.js`, `backend/models/Media.js`, `backend/lib/storage.js`, `frontend/src/components/admin/ItemsPanel.jsx`, `frontend/src/components/mobixa/adminTools.jsx`, `frontend/src/components/portfolio/Lightbox.jsx`.

## Supported media and limits

| Flow | Types | Formats | Limit | Actual storage |
|---|---|---|---:|---|
| Current Website content item upload | Images only | JPEG/JPG, PNG, WebP; SVG refused after magic-byte inspection | 2 MB | Cloudinary image asset; Mongo PortfolioItem holds URL, publicId, resource type, content type |
| Admin Media API signed upload | Image or video | Images jpg/jpeg/png/webp; video mp4/webm | 10 MB image / 100 MB video | Browser-direct Cloudinary asset, then Mongo Media metadata on finalize |
| External Media API | YouTube/Vimeo video link | Supported host and extractable ID | No file upload | External service URL/ID metadata stored in Mongo Media |
| Legacy local source | Image/video record can refer to source local | jpg/jpeg/png/webp; mp4/webm extensions | Helpers define no upload endpoint here | `UPLOAD_DIR` file path, served under `/uploads`; delete helper supports old records |

`backend/lib/storage.js` currently defines upload directory selection and safe basename file deletion; it is not used by the current PortfolioItem image-add route. Current UI does not expose file video upload; it exposes YouTube URLs for feature/voice content. The separate media upload API can handle video but has no current UI integration.

## Current Website content image upload flow

1. Admin chooses a file on Client logos, Gallery photos, or Screenshots in `ItemsPanel`.
2. Browser sends multipart form to `POST /api/admin/portfolio` with `credentials: same-origin`.
3. Admin router's `requireAdmin` validates JWT/account and same-origin write request.
4. Multer stores one file in memory (2 MB limit). `sniffImage()` checks magic bytes instead of trusting MIME/extension; SVG is intentionally rejected.
5. Server creates public ID `mobixa-<UUID>` and calls `uploadImageBuffer()`.
6. Backend signs Cloudinary API parameters, sends file to the Cloudinary image upload endpoint, verifies returned signature/type/public ID/format/byte count/HTTPS URL and expected account path.
7. Backend writes Cloudinary URL/public ID/resource type and content type into the PortfolioItem image fields. The item is then immediately used by the public page; there is no draft state.
8. If the DB save fails after upload, backend attempts Cloudinary cleanup. If cleanup fails, it logs the orphan cleanup error.

```mermaid
sequenceDiagram
  actor Admin
  participant UI as ItemsPanel
  participant API as Express portfolio route
  participant Cloud as Cloudinary
  participant DB as MongoDB
  Admin->>UI: Select JPG/PNG/WebP
  UI->>API: Multipart POST /api/admin/portfolio
  API->>API: requireAdmin, Multer 2 MB, inspect magic bytes
  API->>Cloud: Signed image upload, mobixa UUID public ID
  Cloud-->>API: URL and asset metadata
  API->>API: Verify signature, type, ID, size, URL
  API->>DB: Insert PortfolioItem with Cloudinary metadata
  DB-->>API: Saved item
  API-->>UI: 201 item DTO
  UI-->>Admin: Success; item appears live
```

For a screenshot with the same feature/title and device, route first writes the new item, then deletes older matching DB rows and tries to destroy their Cloudinary assets. Cleanup failure is logged; there is no transaction across the two providers.

## Separate Media API signed upload flow

This route is implemented in `backend/routes/media.js` but has no current caller in frontend sources.

1. Authenticated client posts image/video type to `/api/admin/media/upload-signature`.
2. Server validates type, creates `mobixa-UUID` public ID and signed timestamp/allowed formats/overwrite=false parameters; returns `cloudName`, `apiKey`, signature and params (never API secret).
3. Intended client uploads directly to Cloudinary.
4. Client posts title, type, original filename, and Cloudinary response to `/api/admin/media/upload`.
5. Backend validates extension/type, returned signature with API secret, public ID, URL host/account/path, format, version, and size; if over size it attempts delete and responds 400.
6. Mongo `Media` record is created with draft status by schema default. Public `/api/content` only displays it after status is changed to published; change API exists but no current UI.

```mermaid
sequenceDiagram
  participant Client as Intended admin client
  participant API as Media API
  participant Cloud as Cloudinary
  participant DB as MongoDB
  Client->>API: POST /api/admin/media/upload-signature {type}
  API-->>Client: Signed params (API secret stays server-side)
  Client->>Cloud: Direct file upload with signature
  Cloud-->>Client: Upload result
  Client->>API: POST /api/admin/media/upload with result
  API->>API: Verify signature, ID, URL, format, type, size
  API->>DB: Create Media metadata (default draft)
  API-->>Client: Media DTO
```

## External video path

`POST /api/admin/media` accepts HTTP(S) URL, title/caption/status/category/thumbnail. `parseVideoUrl()` only accepts known YouTube or Vimeo hostnames and parseable IDs. YouTube thumbnail is derived from ID; Vimeo thumbnail is best-effort oEmbed with a 4-second timeout. The source/external ID is stored. Public DTO generates privacy-enhanced YouTube embed URL or Vimeo player URL. This path is not Cloudinary-dependent.

Root Mobixa `video` and `voice` PortfolioItems use a stricter YouTube-only Zod validation and store extracted YouTube ID; their public components render either asset paths or YouTube embeds based on the item data.

## Image delivery and transformations

- Public API returns published Media URLs and root `/api/portfolio` returns PortfolioItem DTOs. The Mobixa page chooses uploaded items when any exist for a given kind; otherwise it uses files under `frontend/public/portfolio/...` and sample photo assets. `useShotSrcs()` tries an uploaded matching screen, device-specific static path, then generic static path.
- `optimizeImage()` adds Cloudinary `f_auto,q_auto,w_<width>,c_limit` transformations for Cloudinary URLs, avoiding duplicate transforms. Other URLs are passed through unchanged.
- Case-study `Gallery` tiles display published Media; clicking opens image/video lightbox. Cloudinary-hosted video uses native `<video>`; YouTube/Vimeo uses iframe.
- Public `/uploads` serves legacy local files with a 7-day max-age. `/api/portfolio/image/:id` can return legacy MongoDB Buffer data.

## Deletion, replacement, and orphan behavior

- PortfolioItem delete: if Cloudinary public ID exists, destroy first, then delete DB record. A Cloudinary failure prevents the record deletion because the exception propagates.
- Portfolio screen replacement: new record inserted, prior matching records removed; old Cloudinary destruction is best-effort and errors are logged.
- Media delete: Cloudinary destroy first (or local file deletion with two attempts), then Media row deleted. Local cleanup failure does not keep the row; response can indicate cleanup failure.
- Upload succeeded but Mongo insert failed: best-effort Cloudinary delete; if that cleanup also fails, log only. No reconciliation job is present.
- Direct signed Media upload that never receives finalization can leave an asset not represented in Mongo; no cleanup sweep is implemented.

## Configuration and availability

Recognized names are `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, or combined `CLOUDINARY_URL`. The helper accepts explicit fields and can parse `CLOUDINARY_URL` fallback. If no complete credentials are available, signature creation/upload/delete throws a controlled 503/502 error. MongoDB and login do not import Cloudinary config eagerly, so media credentials do not gate server startup/authentication.

During this documentation task, only variable presence was checked. No values are reproduced and no Cloudinary operation was sent. Presence does not prove account/secret validity, allowed formats, quota, or network access.

## Current limitations

- Current website content image uploader max is 2 MB, lower than the separate Media API's 10 MB image limit.
- No current UI for managing Media/Category statuses, categorizing, reordering, setting featured, changing alt text or uploading videos, despite backend API support.
- Current UI upload depends on Cloudinary and cannot add an image without it; static bundled fallback images remain visible.
- No lead/media library/asset browser or Cloudinary folder segmentation is implemented; IDs use a `mobixa-` prefix without a configured folder.
- README's “local uploads up to 10/100 MB” description is not accurate for the current PortfolioItem admin form flow.
