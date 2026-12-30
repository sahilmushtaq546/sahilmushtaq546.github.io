# Pocket Cut

[Compress an image](https://sahilmushtaq546.github.io/#images) · [Sync subtitles](https://sahilmushtaq546.github.io/#subtitles)

Two small browser tools for creators who edit on their phones. No account, tracking scripts, uploads or build step. Download **index.html** and **tools.js** together and open index.html to use them offline.

## Image compressor

Choose a still JPEG, WebP or PNG and set the maximum file size in decimal KB. The tool searches for a quality setting that fits, then reduces dimensions if needed. Export JPEG or WebP. JPEG flattens transparency onto white. Input limits are 25 MB and 40 megapixels. Very large photos may exceed your browser's memory.

## Subtitle timing and conversion

Open a UTF-8 SRT or WebVTT file, or paste captions. Enter +0.5 if text appears half a second too early. Export SRT, WebVTT or text. Multiline cues and Unicode text are preserved. Styling blocks, identifiers and positioning settings are discarded. Inline tags remain. Negative start times are clamped to zero. Cues ending at or before zero are dropped.

## Quick check

Load the sample, choose VTT and shift by 0.5. The first cue should begin at 00:00:02.000. Compress a photo to 100 KB and verify the download is at most 100,000 bytes.

Suggestions and reproducible bug reports are welcome. Please use synthetic files in public issues.

Built by [Sahil_mushtaq07](https://github.com/sahilmushtaq546).
