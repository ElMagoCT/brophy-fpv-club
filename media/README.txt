media/ - poster images only (2026-12-08).

The videos themselves are unlisted YouTube uploads on the MT.Engineering channel
(moved off the site to keep it light; the old mp4/vtt files are still in git history).
Each entry in groundschool/gs-videos.js is
  { yt:'<dark id>', ytLight:'<light id>', poster:'media/<id>.jpg',
    posterLight:'media/<id>-light.jpg', len, title }
The player shows our poster, then loads YouTube's player on tap.

A new cut = upload it unlisted to MT.Engineering (dark and light), put the new ids
in gs-videos.js, and replace the posters here. Captions are burned into the video.
