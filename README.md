# Amara Osei Voice Portfolio

A dependency-free, responsive one-page portfolio built with plain HTML, CSS, and JavaScript.

## Run locally

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then visit `http://localhost:4173`.

## Replace launch content

- **Name, bio, contact details, social URLs:** update the visible text and links in `index.html`.
- **Portrait:** replace `assets/images/amara-portrait.jpg` with the artist's image (keep the filename or update each image `src`).
- **Voice samples:** replace the five files in `assets/audio/` with mastered `.mp3`, `.wav`, or `.ogg` samples, then update the matching `<audio src="...">` values in `index.html`. The custom player automatically reads duration, progress, play/pause state, and its animated waveform.
- **Portfolio and testimonials:** each item is a self-contained `<article>` in `index.html`, designed to be duplicated, removed, or edited safely.
- **WhatsApp:** change `233240000000` in the WhatsApp link and phone links to the artist's real number before launch.

## Notes

- The current portrait, project names, contact details, testimonials, and audio cues are polished placeholders.
- No external fonts, scripts, or libraries are required, keeping the preview and deployment fast.
- The page includes SEO/OG metadata, semantic landmarks, skip navigation, accessible control labels, responsive navigation, reduced-motion support, and local placeholder audio.
