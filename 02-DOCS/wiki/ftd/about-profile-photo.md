---
author: Ernesto Almazán
branch: main
status: in-progress
---
# About section portrait and title

## Intent
Add a personal portrait and professional title to the About section so the introduction is easier to identify and scan.

## Scope
- Use the existing portrait at `src/media/ernesto.webp`.
- Add the portrait, name, and a Spanish full-stack developer title to the About introduction.
- Include the Informatics degree and Associate Cloud Engineer certification in the introduction.
- Display the portrait as a circular crop, even when the full image is not visible.
- Keep the existing bio, achievements, and technology stack.
- Make the introduction responsive and accessible.

## Checklist
- [x] Use the WebP portrait with a responsive crop; the image loads and the face remains visible.
- [x] Add the portrait and title to the About section; browser checks at 1440, 768, and 390 widths show no horizontal overflow.
- [x] Integrate the degree and certification into the introductory copy.
- [x] Show the portrait as a circle with a centered crop at desktop and mobile widths.
- [x] Run Astro diagnostics; no errors were reported.
- [ ] Run the production build and `npx @ericrisco/rsc risk`; not executed because the command runner was blocked by repository settings.

## Evidence
- Before the change, `src/components/about/sobre-mi.astro` began with text and had no portrait.
- `src/components/home/home.astro` identifies the role as “Full Stack Developer”.
- `src/media/ernesto.webp` contains the standalone portrait supplied for the profile.
- The introductory copy now names the Informatics degree and Associate Cloud Engineer certification, and connects them to cloud deployment work.
- The `/sobre-mi` browser check confirmed a loaded square portrait with `border-radius: 50%` and `object-fit: cover` at 1440 (256 × 256), 768 (208 × 208), and 390 (143 × 143) viewport widths.
- `public/media/8.png` is an older portfolio screenshot and will not be used as the portrait.
- The local `/sobre-mi` page rendered the portrait and title. The image loaded at 1024 × 1024 and displayed at a 4:5 ratio.

## Next
Run the production build and risk check when command execution is available, then set the feature status to done.
