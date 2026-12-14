import {mountArt7} from './about-art7.mjs';
import {mountPeopleWorker} from './about-people-worker.mjs';
import {mountPlacesCng,CNG_URL} from './about-places-cng.mjs';
import {mountAboutWorkers} from './about-workers.mjs';
import {mountPppCarousel,pppNavigationMarkup} from './about-ppp-carousel.mjs';
// Original owner-approved template body, scoped to the About route.
export const artworkManifest={
  "art-01": {
    "label": "Art 1\nTall half circle\n600 × 1200",
    "asset": null,
    "alt": ""
  },
  "art-02": {
    "label": "Art 2",
    "asset": "/assets/about/botanical.png",
    "alt": "Botanical leaf illustration"
  },
  "art-03": {
    "label": "Art 3\nDome · 800 × 460",
    "asset": "/assets/about/architecture.png",
    "alt": "Architectural illustration"
  },
  "art-04": {
    "label": "Art 4\nBowl · 800 × 400",
    "asset": "/assets/about/art-03-updated.png",
    "alt": "Illustrated printmaking roller, ink jar, block, brush and pencil"
  },
  "art-05": {
    "label": "Art 5\nTall half circle\n500 × 1400",
    "asset": null,
    "alt": ""
  },
  "people-places-prints-large": {
    "label": "People\nLarge half circle\n700 × 1330",
    "asset": null,
    "alt": "",
    "variants": {
      "People": null,
      "Places": "/assets/about/ppp-places-storefront-final.webp",
      "Prints": "/assets/about/ppp-prints-tee-final.webp"
    }
  },
  "people-places-prints-round": {
    "label": "People\nCircle\n600 × 600",
    "asset": null,
    "alt": "",
    "variants": {
      "People": "/assets/about/ppp-people-portraits.png",
      "Places": null,
      "Prints": "/assets/about/ppp-prints-frog-updated.webp"
    },
    "animations": {"Places": CNG_URL}
  },
  "value-01": {
    "label": "Icon 1\nCircle",
    "asset": null,
    "alt": ""
  },
  "value-02": {
    "label": "Icon 2\nPointed arch\n800 × 1000",
    "asset": null,
    "alt": ""
  },
  "value-03": {
    "label": "Icon 3\nCircle",
    "asset": null,
    "alt": ""
  },
  "value-04": {
    "label": "Icon 4\nInverted arch\n800 × 1000",
    "asset": null,
    "alt": ""
  },
  "art-06": {
    "label": "Art 6\nLarge bowl · 790 × 400",
    "asset": "/assets/about/section5/art6-worktable.svg",
    "alt": "Illustrated Artist’s Edit worktable with sketches, a printed T-shirt, paint swatches and drawing supplies"
  },
  "art-07": {
    "label": "Art 7\nOriginal composition · 700 × 735",
    "asset": null,
    "alt": ""
  }
};
export function aboutMarkup(){return "<div class=\"cc-about\">\n<!-- 01 ART YOU CAN WEAR -->\n<section class=\"ccab-hero\" aria-labelledby=\"t1\">\n  <div class=\"ccab-hero-left\">\n    <div class=\"ccab-top ccab-cell\">\n      <div class=\"ccab-ph ccab-half-right ccab-forest ccab-grow\" data-label=\"Art 1&#10;Tall half circle&#10;600 × 1200\" data-about-art=\"art-01\"></div>\n      <div class=\"ccab-ph ccab-circle ccab-clay ccab-grow\" data-label=\"Art 2\" data-about-art=\"art-02\"></div>\n    </div>\n    <p class=\"ccab-quote ccab-cell\">Sometimes, it belongs on what you wear.<small>CHAPCHITRA</small></p>\n    <div class=\"ccab-cell\"><div class=\"ccab-ph ccab-dome ccab-clay ccab-grow\" data-label=\"Art 3&#10;Dome · 800 × 460\" data-about-art=\"art-03\"></div></div>\n  </div>\n  <div class=\"ccab-hero-mid\">\n    <div class=\"ccab-title ccab-cell ccab-rise\"><h1 id=\"t1\"><span class=\"ccab-line\"><span>Art doesn’t</span></span><span class=\"ccab-line\"><span>have to hang</span></span><span class=\"ccab-line\"><span>on a wall.</span></span></h1></div>\n    <div class=\"ccab-hero-bottom\">\n      <div class=\"ccab-vert ccab-cell\"><span>CHAPCHITRA</span></div>\n      <div class=\"ccab-bowl-cell ccab-cell\">\n        <div class=\"ccab-ph ccab-bowl ccab-sage ccab-grow\" data-label=\"Art 4&#10;Bowl · 800 × 400\" data-about-art=\"art-04\"></div>\n        \n      </div>\n      <div class=\"ccab-intro ccab-cell\"><span class=\"ccab-duo\" aria-hidden=\"true\"><i></i><i></i></span><p>CHAPCHITRA is an independent artistic apparel brand exploring the connection between illustration, culture and everyday fashion. We turn stories, observations and original ideas into wearable art.</p></div>\n    </div>\n  </div>\n  <div class=\"ccab-hero-right ccab-cell\">\n    <div class=\"ccab-ph ccab-half-left ccab-grow\" data-label=\"Art 5&#10;Tall half circle&#10;500 × 1400\" data-about-art=\"art-05\"></div>\n    <a class=\"ccab-badge\" href=\"#values\" aria-label=\"Go to our values\"><svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M99.20 50.00L99.10 50.86L98.80 51.70L98.31 52.53L97.67 53.33L96.92 54.10L96.08 54.84L95.22 55.55L94.37 56.24L93.58 56.90L92.89 57.56L92.33 58.23L91.93 58.91L91.70 59.63L91.65 60.38L91.76 61.19L92.01 62.04L92.37 62.95L92.81 63.91L93.28 64.90L93.75 65.92L94.16 66.95L94.48 67.97L94.66 68.96L94.69 69.90L94.55 70.77L94.21 71.56L93.70 72.27L93.01 72.87L92.18 73.38L91.22 73.80L90.19 74.15L89.10 74.44L88.02 74.69L86.97 74.94L86.00 75.20L85.12 75.52L84.37 75.90L83.75 76.37L83.28 76.95L82.93 77.64L82.71 78.44L82.59 79.35L82.54 80.35L82.53 81.42L82.53 82.53L82.49 83.65L82.40 84.74L82.21 85.78L81.92 86.72L81.50 87.54L80.95 88.22L80.27 88.75L79.47 89.11L78.56 89.31L77.56 89.37L76.51 89.30L75.42 89.14L74.32 88.92L73.24 88.67L72.20 88.45L71.22 88.29L70.32 88.22L69.50 88.27L68.77 88.48L68.11 88.83L67.52 89.35L66.99 90.02L66.49 90.82L66.02 91.73L65.54 92.70L65.05 93.70L64.52 94.69L63.94 95.61L63.31 96.43L62.62 97.11L61.87 97.62L61.07 97.94L60.21 98.06L59.33 97.98L58.41 97.72L57.49 97.29L56.57 96.74L55.66 96.10L54.77 95.42L53.91 94.73L53.08 94.10L52.28 93.56L51.51 93.15L50.75 92.89L50.00 92.80L49.25 92.89L48.49 93.15L47.72 93.56L46.92 94.10L46.09 94.73L45.23 95.42L44.34 96.10L43.43 96.74L42.51 97.29L41.59 97.72L40.67 97.98L39.79 98.06L38.93 97.94L38.13 97.62L37.38 97.11L36.69 96.43L36.06 95.61L35.48 94.69L34.95 93.70L34.46 92.70L33.98 91.73L33.51 90.82L33.01 90.02L32.48 89.35L31.89 88.83L31.23 88.48L30.50 88.27L29.68 88.22L28.78 88.29L27.80 88.45L26.76 88.67L25.68 88.92L24.58 89.14L23.49 89.30L22.44 89.37L21.44 89.31L20.53 89.11L19.73 88.75L19.05 88.22L18.50 87.54L18.08 86.72L17.79 85.78L17.60 84.74L17.51 83.65L17.47 82.53L17.47 81.42L17.46 80.35L17.41 79.35L17.29 78.44L17.07 77.64L16.72 76.95L16.25 76.37L15.63 75.90L14.88 75.52L14.00 75.20L13.03 74.94L11.98 74.69L10.90 74.44L9.81 74.15L8.78 73.80L7.82 73.38L6.99 72.87L6.30 72.27L5.79 71.56L5.45 70.77L5.31 69.90L5.34 68.96L5.52 67.97L5.84 66.95L6.25 65.92L6.72 64.90L7.19 63.91L7.63 62.95L7.99 62.04L8.24 61.19L8.35 60.38L8.30 59.63L8.07 58.91L7.67 58.23L7.11 57.56L6.42 56.90L5.63 56.24L4.78 55.55L3.92 54.84L3.08 54.10L2.33 53.33L1.69 52.53L1.20 51.70L0.90 50.86L0.80 50.00L0.90 49.14L1.20 48.30L1.69 47.47L2.33 46.67L3.08 45.90L3.92 45.16L4.78 44.45L5.63 43.76L6.42 43.10L7.11 42.44L7.67 41.77L8.07 41.09L8.30 40.37L8.35 39.62L8.24 38.81L7.99 37.96L7.63 37.05L7.19 36.09L6.72 35.10L6.25 34.08L5.84 33.05L5.52 32.03L5.34 31.04L5.31 30.10L5.45 29.23L5.79 28.44L6.30 27.73L6.99 27.13L7.82 26.62L8.78 26.20L9.81 25.85L10.90 25.56L11.98 25.31L13.03 25.06L14.00 24.80L14.88 24.48L15.63 24.10L16.25 23.63L16.72 23.05L17.07 22.36L17.29 21.56L17.41 20.65L17.46 19.65L17.47 18.58L17.47 17.47L17.51 16.35L17.60 15.26L17.79 14.22L18.08 13.28L18.50 12.46L19.05 11.78L19.73 11.25L20.53 10.89L21.44 10.69L22.44 10.63L23.49 10.70L24.58 10.86L25.68 11.08L26.76 11.33L27.80 11.55L28.78 11.71L29.68 11.78L30.50 11.73L31.23 11.52L31.89 11.17L32.48 10.65L33.01 9.98L33.51 9.18L33.98 8.27L34.46 7.30L34.95 6.30L35.48 5.31L36.06 4.39L36.69 3.57L37.38 2.89L38.13 2.38L38.93 2.06L39.79 1.94L40.67 2.02L41.59 2.28L42.51 2.71L43.43 3.26L44.34 3.90L45.23 4.58L46.09 5.27L46.92 5.90L47.72 6.44L48.49 6.85L49.25 7.11L50.00 7.20L50.75 7.11L51.51 6.85L52.28 6.44L53.08 5.90L53.91 5.27L54.77 4.58L55.66 3.90L56.57 3.26L57.49 2.71L58.41 2.28L59.33 2.02L60.21 1.94L61.07 2.06L61.87 2.38L62.62 2.89L63.31 3.57L63.94 4.39L64.52 5.31L65.05 6.30L65.54 7.30L66.02 8.27L66.49 9.18L66.99 9.98L67.52 10.65L68.11 11.17L68.77 11.52L69.50 11.73L70.32 11.78L71.22 11.71L72.20 11.55L73.24 11.33L74.32 11.08L75.42 10.86L76.51 10.70L77.56 10.63L78.56 10.69L79.47 10.89L80.27 11.25L80.95 11.78L81.50 12.46L81.92 13.28L82.21 14.22L82.40 15.26L82.49 16.35L82.53 17.47L82.53 18.58L82.54 19.65L82.59 20.65L82.71 21.56L82.93 22.36L83.28 23.05L83.75 23.63L84.37 24.10L85.12 24.48L86.00 24.80L86.97 25.06L88.02 25.31L89.10 25.56L90.19 25.85L91.22 26.20L92.18 26.62L93.01 27.13L93.70 27.73L94.21 28.44L94.55 29.23L94.69 30.10L94.66 31.04L94.48 32.03L94.16 33.05L93.75 34.08L93.28 35.10L92.81 36.09L92.37 37.05L92.01 37.96L91.76 38.81L91.65 39.62L91.70 40.37L91.93 41.09L92.33 41.77L92.89 42.44L93.58 43.10L94.37 43.76L95.22 44.45L96.08 45.16L96.92 45.90L97.67 46.67L98.31 47.47L98.80 48.30L99.10 49.14L99.20 50.00Z\"/></svg><span aria-hidden=\"true\">↓</span></a>\n  </div>\n</section>\n\n<!-- 02 OUR STORY -->\n<section class=\"ccab-statement\" id=\"story\" aria-labelledby=\"t2\">\n  <a class=\"ccab-badge ccab-story-badge\" href=\"#t2\"><svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M99.20 50.00L99.10 50.86L98.80 51.70L98.31 52.53L97.67 53.33L96.92 54.10L96.08 54.84L95.22 55.55L94.37 56.24L93.58 56.90L92.89 57.56L92.33 58.23L91.93 58.91L91.70 59.63L91.65 60.38L91.76 61.19L92.01 62.04L92.37 62.95L92.81 63.91L93.28 64.90L93.75 65.92L94.16 66.95L94.48 67.97L94.66 68.96L94.69 69.90L94.55 70.77L94.21 71.56L93.70 72.27L93.01 72.87L92.18 73.38L91.22 73.80L90.19 74.15L89.10 74.44L88.02 74.69L86.97 74.94L86.00 75.20L85.12 75.52L84.37 75.90L83.75 76.37L83.28 76.95L82.93 77.64L82.71 78.44L82.59 79.35L82.54 80.35L82.53 81.42L82.53 82.53L82.49 83.65L82.40 84.74L82.21 85.78L81.92 86.72L81.50 87.54L80.95 88.22L80.27 88.75L79.47 89.11L78.56 89.31L77.56 89.37L76.51 89.30L75.42 89.14L74.32 88.92L73.24 88.67L72.20 88.45L71.22 88.29L70.32 88.22L69.50 88.27L68.77 88.48L68.11 88.83L67.52 89.35L66.99 90.02L66.49 90.82L66.02 91.73L65.54 92.70L65.05 93.70L64.52 94.69L63.94 95.61L63.31 96.43L62.62 97.11L61.87 97.62L61.07 97.94L60.21 98.06L59.33 97.98L58.41 97.72L57.49 97.29L56.57 96.74L55.66 96.10L54.77 95.42L53.91 94.73L53.08 94.10L52.28 93.56L51.51 93.15L50.75 92.89L50.00 92.80L49.25 92.89L48.49 93.15L47.72 93.56L46.92 94.10L46.09 94.73L45.23 95.42L44.34 96.10L43.43 96.74L42.51 97.29L41.59 97.72L40.67 97.98L39.79 98.06L38.93 97.94L38.13 97.62L37.38 97.11L36.69 96.43L36.06 95.61L35.48 94.69L34.95 93.70L34.46 92.70L33.98 91.73L33.51 90.82L33.01 90.02L32.48 89.35L31.89 88.83L31.23 88.48L30.50 88.27L29.68 88.22L28.78 88.29L27.80 88.45L26.76 88.67L25.68 88.92L24.58 89.14L23.49 89.30L22.44 89.37L21.44 89.31L20.53 89.11L19.73 88.75L19.05 88.22L18.50 87.54L18.08 86.72L17.79 85.78L17.60 84.74L17.51 83.65L17.47 82.53L17.47 81.42L17.46 80.35L17.41 79.35L17.29 78.44L17.07 77.64L16.72 76.95L16.25 76.37L15.63 75.90L14.88 75.52L14.00 75.20L13.03 74.94L11.98 74.69L10.90 74.44L9.81 74.15L8.78 73.80L7.82 73.38L6.99 72.87L6.30 72.27L5.79 71.56L5.45 70.77L5.31 69.90L5.34 68.96L5.52 67.97L5.84 66.95L6.25 65.92L6.72 64.90L7.19 63.91L7.63 62.95L7.99 62.04L8.24 61.19L8.35 60.38L8.30 59.63L8.07 58.91L7.67 58.23L7.11 57.56L6.42 56.90L5.63 56.24L4.78 55.55L3.92 54.84L3.08 54.10L2.33 53.33L1.69 52.53L1.20 51.70L0.90 50.86L0.80 50.00L0.90 49.14L1.20 48.30L1.69 47.47L2.33 46.67L3.08 45.90L3.92 45.16L4.78 44.45L5.63 43.76L6.42 43.10L7.11 42.44L7.67 41.77L8.07 41.09L8.30 40.37L8.35 39.62L8.24 38.81L7.99 37.96L7.63 37.05L7.19 36.09L6.72 35.10L6.25 34.08L5.84 33.05L5.52 32.03L5.34 31.04L5.31 30.10L5.45 29.23L5.79 28.44L6.30 27.73L6.99 27.13L7.82 26.62L8.78 26.20L9.81 25.85L10.90 25.56L11.98 25.31L13.03 25.06L14.00 24.80L14.88 24.48L15.63 24.10L16.25 23.63L16.72 23.05L17.07 22.36L17.29 21.56L17.41 20.65L17.46 19.65L17.47 18.58L17.47 17.47L17.51 16.35L17.60 15.26L17.79 14.22L18.08 13.28L18.50 12.46L19.05 11.78L19.73 11.25L20.53 10.89L21.44 10.69L22.44 10.63L23.49 10.70L24.58 10.86L25.68 11.08L26.76 11.33L27.80 11.55L28.78 11.71L29.68 11.78L30.50 11.73L31.23 11.52L31.89 11.17L32.48 10.65L33.01 9.98L33.51 9.18L33.98 8.27L34.46 7.30L34.95 6.30L35.48 5.31L36.06 4.39L36.69 3.57L37.38 2.89L38.13 2.38L38.93 2.06L39.79 1.94L40.67 2.02L41.59 2.28L42.51 2.71L43.43 3.26L44.34 3.90L45.23 4.58L46.09 5.27L46.92 5.90L47.72 6.44L48.49 6.85L49.25 7.11L50.00 7.20L50.75 7.11L51.51 6.85L52.28 6.44L53.08 5.90L53.91 5.27L54.77 4.58L55.66 3.90L56.57 3.26L57.49 2.71L58.41 2.28L59.33 2.02L60.21 1.94L61.07 2.06L61.87 2.38L62.62 2.89L63.31 3.57L63.94 4.39L64.52 5.31L65.05 6.30L65.54 7.30L66.02 8.27L66.49 9.18L66.99 9.98L67.52 10.65L68.11 11.17L68.77 11.52L69.50 11.73L70.32 11.78L71.22 11.71L72.20 11.55L73.24 11.33L74.32 11.08L75.42 10.86L76.51 10.70L77.56 10.63L78.56 10.69L79.47 10.89L80.27 11.25L80.95 11.78L81.50 12.46L81.92 13.28L82.21 14.22L82.40 15.26L82.49 16.35L82.53 17.47L82.53 18.58L82.54 19.65L82.59 20.65L82.71 21.56L82.93 22.36L83.28 23.05L83.75 23.63L84.37 24.10L85.12 24.48L86.00 24.80L86.97 25.06L88.02 25.31L89.10 25.56L90.19 25.85L91.22 26.20L92.18 26.62L93.01 27.13L93.70 27.73L94.21 28.44L94.55 29.23L94.69 30.10L94.66 31.04L94.48 32.03L94.16 33.05L93.75 34.08L93.28 35.10L92.81 36.09L92.37 37.05L92.01 37.96L91.76 38.81L91.65 39.62L91.70 40.37L91.93 41.09L92.33 41.77L92.89 42.44L93.58 43.10L94.37 43.76L95.22 44.45L96.08 45.16L96.92 45.90L97.67 46.67L98.31 47.47L98.80 48.30L99.10 49.14L99.20 50.00Z\"/></svg><span>Our story</span></a>\n  <h2 id=\"t2\" class=\"ccab-rise\"><span class=\"ccab-line\"><span>From imagination</span></span><span class=\"ccab-line\"><span>to fabric.</span></span></h2>\n  <p>CHAPCHITRA began with a simple idea: everyday clothing can be a canvas for creative expression.</p>\n  <p>Inspired by the streets of Bangladesh, its people, literature, memories and visual culture, we explore familiar stories through original artistic interpretations.</p>\n  <p class=\"ccab-last\">Every print is a chance to see something ordinary differently.</p>\n</section>\n\n<!-- 03 PEOPLE. PLACES. PRINTS. -->\n<section id=\"street-story\" class=\"ccab-ppp\" aria-labelledby=\"t3\">\n  <header>\n    <h2 id=\"t3\" class=\"ccab-rise\"><span class=\"ccab-line\"><span><button type=\"button\" data-ppp-heading=\"People\" aria-current=\"true\">People.</button></span></span> <span class=\"ccab-line\"><span><button type=\"button\" data-ppp-heading=\"Places\">Places.</button></span></span> <span class=\"ccab-line\"><span><button type=\"button\" data-ppp-heading=\"Prints\">Prints.</button></span></span></h2>\n  </header>\n  <div class=\"ccab-ppp-grid\">\n    <div class=\"ccab-ppp-big\"><div id=\"big\" class=\"ccab-ph ccab-half-right ccab-sage ccab-grow\" data-label=\"People&#10;Large half circle&#10;700 × 1330\" data-about-art=\"people-places-prints-large\"></div></div>\n    <div class=\"ccab-orbit-cell\">\n      <div class=\"ccab-orbit ccab-grow\">\n        <svg class=\"ccab-ring ccab-faint\" viewBox=\"0 0 400 400\" aria-hidden=\"true\"><defs><path id=\"ccab-c1\" d=\"M200 18a182 182 0 1 1-.1 0\"/></defs><text><textPath href=\"#ccab-c1\" textLength=\"1136\">Stories · Culture · Illustration · Everyday fashion · Original ideas ·</textPath></text></svg>\n        <span class=\"ccab-halo\"></span>\n        <div id=\"round\" class=\"ccab-ph ccab-circle ccab-forest\" data-label=\"People&#10;Circle&#10;600 × 600\" data-about-art=\"people-places-prints-round\"></div>\n      </div>\n    </div>\n    <div class=\"ccab-ppp-caption\">\n      <div>\n        <span class=\"ccab-ppp-subtitle\">What shapes our work</span>\n        <p id=\"desc\" aria-live=\"polite\">The individuals, characters, artists and everyday encounters that inspire what we create.</p>\n        "+pppNavigationMarkup()+"\n      </div>\n      <h3 id=\"word\">People</h3>\n    </div>\n  </div>\n</section>\n\n<!-- 04 MORE THAN A T-SHIRT -->\n<section class=\"ccab-values\" id=\"values\" data-c05-values=\"true\" aria-labelledby=\"t4\">\n  <h2 id=\"t4\" class=\"ccab-rise\"><span class=\"ccab-line\"><span>More than a T-shirt</span></span></h2>\n  <ul class=\"ccab-value-list\">\n    <li><div class=\"ccab-shape\"><div class=\"value-art ccab-grow\" role=\"img\" data-about-art=\"value-01\" data-c05-icon=\"01\" data-motion-slot=\"C05-01\" aria-label=\"Stories You Can Wear original animated illustration\"><img class=\"c05-value-poster\" src=\"/assets/c05/icon01-poster.svg\" width=\"512\" height=\"512\" loading=\"lazy\" decoding=\"async\" alt=\"\" aria-hidden=\"true\"><div class=\"c05-value-player\" aria-hidden=\"true\"></div></div></div><h3>Stories You Can Wear</h3><p>Wear a story, not just a T-shirt. Art that feels personal, expressive, and unmistakably you.</p></li>\n    <li><div class=\"ccab-shape\"><div class=\"value-art ccab-grow\" role=\"img\" data-about-art=\"value-02\" data-c05-icon=\"02\" data-motion-slot=\"C05-02\" aria-label=\"Rooted in Bengal original animated illustration\"><img class=\"c05-value-poster\" src=\"/assets/c05/icon02-poster.svg\" width=\"512\" height=\"512\" loading=\"lazy\" decoding=\"async\" alt=\"\" aria-hidden=\"true\"><div class=\"c05-value-player\" aria-hidden=\"true\"></div></div></div><h3>Rooted in Bengal</h3><p>Inspired by the colours, culture, and everyday creative energy of Bengal.</p></li>\n    <li><div class=\"ccab-shape\"><div class=\"value-art ccab-grow\" role=\"img\" data-about-art=\"value-03\" data-c05-icon=\"03\" data-motion-slot=\"C05-03\" aria-label=\"Anything but Ordinary original animated illustration\"><img class=\"c05-value-poster\" src=\"/assets/c05/icon03-poster.svg\" width=\"512\" height=\"512\" loading=\"lazy\" decoding=\"async\" alt=\"\" aria-hidden=\"true\"><div class=\"c05-value-player\" aria-hidden=\"true\"></div></div></div><h3>Anything but Ordinary</h3><p>Original prints with personality, thoughtful details, and a style that refuses to blend in.</p></li>\n    <li><div class=\"ccab-shape\"><div class=\"value-art ccab-grow\" role=\"img\" data-about-art=\"value-04\" data-c05-icon=\"04\" data-motion-slot=\"C05-04\" aria-label=\"Onto What You Wear original animated illustration\"><img class=\"c05-value-poster\" src=\"/assets/c05/icon04-poster.svg\" width=\"512\" height=\"512\" loading=\"lazy\" decoding=\"async\" alt=\"\" aria-hidden=\"true\"><div class=\"c05-value-player\" aria-hidden=\"true\"></div></div></div><h3>Onto What You Wear</h3><p>Find your favourite fit, add your own touch, and make it entirely yours.</p></li>\n  </ul>\n</section>\n\n<!-- 05 ARTIST'S EDIT -->\n<section class=\"ccab-edit\" aria-labelledby=\"t5\">\n  <div class=\"ccab-edit-left\">\n    <div class=\"ccab-edit-title\">\n      <h2 id=\"t5\" class=\"ccab-rise\"><span class=\"ccab-line\"><span>Your imagination.</span></span><span class=\"ccab-line\"><span>Your canvas. <span class=\"ccab-duo\" aria-hidden=\"true\"><i></i><i></i></span></span></span></h2>\n      <p>Creativity shouldn’t belong only to artists. Through Artist’s Edit, bring your own ideas, artwork and individuality into what you wear. Because personal expression should be personal.</p>\n    </div>\n    <div class=\"ccab-bowl-wrap\"><div class=\"ccab-ph ccab-bowl ccab-forest ccab-grow\" data-label=\"Art 6&#10;Large bowl · 790 × 400\" data-about-art=\"art-06\"></div></div>\n  </div>\n  <div class=\"ccab-edit-right\">\n    <div class=\"ccab-portal ccab-grow\">\n      <div class=\"ccab-ph ccab-art7-native\" data-label=\"Art 7&#10;Original composition · 700 × 735\" data-about-art=\"art-07\"></div>\n      <a class=\"ccab-go\" href=\"/artists-edit/\" aria-label=\"Explore Artist’s Edit\">\n        <svg class=\"ccab-ring\" viewBox=\"0 0 400 400\" aria-hidden=\"true\"><defs><path id=\"ccab-c4\" d=\"M200 36a164 164 0 1 1-.1 0\"/></defs><text><textPath href=\"#ccab-c4\" textLength=\"1022\">Explore Artist’s Edit · Make it yours ·</textPath></text></svg>\n        <b aria-hidden=\"true\">↓</b>\n      </a>\n    </div>\n  </div>\n</section>\n\n<!-- 06 CLOSING -->\n<section class=\"ccab-closing\" aria-labelledby=\"t6\">\n  <div><img class=\"ccab-mark ccab-grow\" src=\"/assets/about/fabric-mark.webp\" width=\"720\" height=\"646\" alt=\"CHAPCHITRA fabric mark\"></div>\n  <div>\n    <h2 id=\"t6\" class=\"ccab-rise\"><span class=\"ccab-line\"><span>Wear something that</span></span><span class=\"ccab-line\"><span>means something.</span></span></h2>\n    <p class=\"ccab-bn\" lang=\"bn\">ছাপচিত্র</p>\n    <p class=\"ccab-tag\">People · Places · Prints</p>\n  </div>\n  <div><a class=\"ccab-badge\" href=\"/shop/\"><svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M99.20 50.00L99.10 50.86L98.80 51.70L98.31 52.53L97.67 53.33L96.92 54.10L96.08 54.84L95.22 55.55L94.37 56.24L93.58 56.90L92.89 57.56L92.33 58.23L91.93 58.91L91.70 59.63L91.65 60.38L91.76 61.19L92.01 62.04L92.37 62.95L92.81 63.91L93.28 64.90L93.75 65.92L94.16 66.95L94.48 67.97L94.66 68.96L94.69 69.90L94.55 70.77L94.21 71.56L93.70 72.27L93.01 72.87L92.18 73.38L91.22 73.80L90.19 74.15L89.10 74.44L88.02 74.69L86.97 74.94L86.00 75.20L85.12 75.52L84.37 75.90L83.75 76.37L83.28 76.95L82.93 77.64L82.71 78.44L82.59 79.35L82.54 80.35L82.53 81.42L82.53 82.53L82.49 83.65L82.40 84.74L82.21 85.78L81.92 86.72L81.50 87.54L80.95 88.22L80.27 88.75L79.47 89.11L78.56 89.31L77.56 89.37L76.51 89.30L75.42 89.14L74.32 88.92L73.24 88.67L72.20 88.45L71.22 88.29L70.32 88.22L69.50 88.27L68.77 88.48L68.11 88.83L67.52 89.35L66.99 90.02L66.49 90.82L66.02 91.73L65.54 92.70L65.05 93.70L64.52 94.69L63.94 95.61L63.31 96.43L62.62 97.11L61.87 97.62L61.07 97.94L60.21 98.06L59.33 97.98L58.41 97.72L57.49 97.29L56.57 96.74L55.66 96.10L54.77 95.42L53.91 94.73L53.08 94.10L52.28 93.56L51.51 93.15L50.75 92.89L50.00 92.80L49.25 92.89L48.49 93.15L47.72 93.56L46.92 94.10L46.09 94.73L45.23 95.42L44.34 96.10L43.43 96.74L42.51 97.29L41.59 97.72L40.67 97.98L39.79 98.06L38.93 97.94L38.13 97.62L37.38 97.11L36.69 96.43L36.06 95.61L35.48 94.69L34.95 93.70L34.46 92.70L33.98 91.73L33.51 90.82L33.01 90.02L32.48 89.35L31.89 88.83L31.23 88.48L30.50 88.27L29.68 88.22L28.78 88.29L27.80 88.45L26.76 88.67L25.68 88.92L24.58 89.14L23.49 89.30L22.44 89.37L21.44 89.31L20.53 89.11L19.73 88.75L19.05 88.22L18.50 87.54L18.08 86.72L17.79 85.78L17.60 84.74L17.51 83.65L17.47 82.53L17.47 81.42L17.46 80.35L17.41 79.35L17.29 78.44L17.07 77.64L16.72 76.95L16.25 76.37L15.63 75.90L14.88 75.52L14.00 75.20L13.03 74.94L11.98 74.69L10.90 74.44L9.81 74.15L8.78 73.80L7.82 73.38L6.99 72.87L6.30 72.27L5.79 71.56L5.45 70.77L5.31 69.90L5.34 68.96L5.52 67.97L5.84 66.95L6.25 65.92L6.72 64.90L7.19 63.91L7.63 62.95L7.99 62.04L8.24 61.19L8.35 60.38L8.30 59.63L8.07 58.91L7.67 58.23L7.11 57.56L6.42 56.90L5.63 56.24L4.78 55.55L3.92 54.84L3.08 54.10L2.33 53.33L1.69 52.53L1.20 51.70L0.90 50.86L0.80 50.00L0.90 49.14L1.20 48.30L1.69 47.47L2.33 46.67L3.08 45.90L3.92 45.16L4.78 44.45L5.63 43.76L6.42 43.10L7.11 42.44L7.67 41.77L8.07 41.09L8.30 40.37L8.35 39.62L8.24 38.81L7.99 37.96L7.63 37.05L7.19 36.09L6.72 35.10L6.25 34.08L5.84 33.05L5.52 32.03L5.34 31.04L5.31 30.10L5.45 29.23L5.79 28.44L6.30 27.73L6.99 27.13L7.82 26.62L8.78 26.20L9.81 25.85L10.90 25.56L11.98 25.31L13.03 25.06L14.00 24.80L14.88 24.48L15.63 24.10L16.25 23.63L16.72 23.05L17.07 22.36L17.29 21.56L17.41 20.65L17.46 19.65L17.47 18.58L17.47 17.47L17.51 16.35L17.60 15.26L17.79 14.22L18.08 13.28L18.50 12.46L19.05 11.78L19.73 11.25L20.53 10.89L21.44 10.69L22.44 10.63L23.49 10.70L24.58 10.86L25.68 11.08L26.76 11.33L27.80 11.55L28.78 11.71L29.68 11.78L30.50 11.73L31.23 11.52L31.89 11.17L32.48 10.65L33.01 9.98L33.51 9.18L33.98 8.27L34.46 7.30L34.95 6.30L35.48 5.31L36.06 4.39L36.69 3.57L37.38 2.89L38.13 2.38L38.93 2.06L39.79 1.94L40.67 2.02L41.59 2.28L42.51 2.71L43.43 3.26L44.34 3.90L45.23 4.58L46.09 5.27L46.92 5.90L47.72 6.44L48.49 6.85L49.25 7.11L50.00 7.20L50.75 7.11L51.51 6.85L52.28 6.44L53.08 5.90L53.91 5.27L54.77 4.58L55.66 3.90L56.57 3.26L57.49 2.71L58.41 2.28L59.33 2.02L60.21 1.94L61.07 2.06L61.87 2.38L62.62 2.89L63.31 3.57L63.94 4.39L64.52 5.31L65.05 6.30L65.54 7.30L66.02 8.27L66.49 9.18L66.99 9.98L67.52 10.65L68.11 11.17L68.77 11.52L69.50 11.73L70.32 11.78L71.22 11.71L72.20 11.55L73.24 11.33L74.32 11.08L75.42 10.86L76.51 10.70L77.56 10.63L78.56 10.69L79.47 10.89L80.27 11.25L80.95 11.78L81.50 12.46L81.92 13.28L82.21 14.22L82.40 15.26L82.49 16.35L82.53 17.47L82.53 18.58L82.54 19.65L82.59 20.65L82.71 21.56L82.93 22.36L83.28 23.05L83.75 23.63L84.37 24.10L85.12 24.48L86.00 24.80L86.97 25.06L88.02 25.31L89.10 25.56L90.19 25.85L91.22 26.20L92.18 26.62L93.01 27.13L93.70 27.73L94.21 28.44L94.55 29.23L94.69 30.10L94.66 31.04L94.48 32.03L94.16 33.05L93.75 34.08L93.28 35.10L92.81 36.09L92.37 37.05L92.01 37.96L91.76 38.81L91.65 39.62L91.70 40.37L91.93 41.09L92.33 41.77L92.89 42.44L93.58 43.10L94.37 43.76L95.22 44.45L96.08 45.16L96.92 45.90L97.67 46.67L98.31 47.47L98.80 48.30L99.10 49.14L99.20 50.00Z\"/></svg><span>Shop prints</span></a></div>\n</section>\n</div>";}
export function mountAbout(root=document.querySelector(".cc-about")){if(!root||root.dataset.mounted)return;root.dataset.mounted="true";
function installArtwork(el,theme='People'){
 // These are now the original C05 stages; preserve their supplied poster images.
 if(el.hasAttribute('data-c05-icon'))return;
 const slot=artworkManifest[el.dataset.aboutArt];if(!slot)return;
 const entry=slot.variants?.[theme]||slot.asset;
 const existing=el.querySelector('img');if(existing)existing.remove();
 const isPPP=el.dataset.aboutArt.startsWith('people-places-prints-');
 if(isPPP){el.dataset.pppTheme=theme;delete el.dataset.artComplete}
 if(entry){const img=document.createElement('img');img.src=entry;img.alt=isPPP?(theme==='Prints'?(el.id==='big'?'Yellow printed T-shirt with design, fabric and colour notes':'Bengali typography and frog illustration'):el.id==='big'?'Illustrated CHAPCHITRA storefront':theme==='People'?'Illustrated portraits':'Illustrated coffeehouse gathering'):slot.alt;img.decoding='async';el.append(img);el.dataset.artComplete='true'}
}
root.querySelectorAll('[data-about-art]').forEach(el=>installArtwork(el));
mountAboutWorkers(root);
const c05Values=root.querySelector('#values[data-c05-values="true"]');
if(c05Values)void import('/motion/c05/values.mjs').then(({mountC05Values})=>mountC05Values(c05Values)).catch(error=>console.warn('Original monochromatic About art fallback retained:',error));
mountArt7(root);
const peopleWorker=mountPeopleWorker(root);
const placesCng=mountPlacesCng(root);

/* Use layout border-box measurements, not animated bounding rectangles.
   Device pixel ratio includes desktop page zoom. The label reports physical
   output pixels; CSS dimensions remain separately available for QA. */
const artSlots=[...root.querySelectorAll('[data-about-art]')];
const shapes={'art-01':'Tall half circle','art-02':'Circle','art-03':'Dome','art-04':'Bowl','art-05':'Tall half circle','people-places-prints-large':'Large half circle','people-places-prints-round':'Circle','value-01':'Circle','value-02':'Pointed arch','value-03':'Circle','value-04':'Inverted arch','art-06':'Large bowl','art-07':'Large circle'};
const artSizes=new WeakMap();
const measureArt=el=>{
 const id=el.dataset.aboutArt,style=getComputedStyle(el),size=artSizes.get(el);
 const w=size?.inlineSize??parseFloat(style.width),h=size?.blockSize??parseFloat(style.height);
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return;
 const dpr=window.devicePixelRatio||1,pxW=Math.round(w*dpr),pxH=Math.round(h*dpr);
 const name=id.startsWith('people-places-prints-')?root.querySelector('#word').textContent:artworkManifest[id].label.split('\n')[0];
 const separator=el.querySelector('.ccab-value-person')?' · ':'\n';
 const label=name+separator+shapes[id]+'\n'+pxW+' × '+pxH+' px';
 if(el.dataset.renderedLabel!==label)el.dataset.renderedLabel=label;
 if(id==="art-02"){el.toggleAttribute("data-compact-art-label",w<90);el.style.setProperty("--ccab-label-size",Math.max(7,Math.min(12.16,w/7))+"px")}
 el.dataset.artCssWidth=String(w);el.dataset.artCssHeight=String(h);
 el.dataset.artPixelWidth=String(pxW);el.dataset.artPixelHeight=String(pxH);
};
const measureAllArt=()=>artSlots.forEach(measureArt);
const artObserver='ResizeObserver' in window?new ResizeObserver(entries=>{for(const e of entries){const size=e.borderBoxSize?.[0]??e.borderBoxSize;if(size)artSizes.set(e.target,size);else artSizes.delete(e.target);measureArt(e.target)}}):null;
artSlots.forEach(el=>artObserver?.observe(el,{box:'border-box'}));
measureAllArt();
let resolution;
const onResolution=()=>{resolution?.removeEventListener('change',onResolution);resolution=window.matchMedia('(resolution: '+window.devicePixelRatio+'dppx)');resolution.addEventListener('change',onResolution);measureAllArt()};
onResolution();
// A display-scale or emulated DPR-only change may not emit a resize.
let lastDpr=window.devicePixelRatio;
const dprCheck=window.setInterval(()=>{if(!document.hidden&&lastDpr!==window.devicePixelRatio){lastDpr=window.devicePixelRatio;onResolution()}},250);
window.addEventListener('resize',measureAllArt,{passive:true});
window.addEventListener('pagehide',e=>{if(!e.persisted){artObserver?.disconnect();window.clearInterval(dprCheck);resolution?.removeEventListener('change',onResolution);window.removeEventListener('resize',measureAllArt)}});

/* Measure the actual navbar-inclusive document offset without scroll-driven resizing. */
const measureOpening=()=>root.style.setProperty('--ccab-opening-top',Math.max(0,root.getBoundingClientRect().top+window.scrollY)+'px');
measureOpening();
const openingHeader=document.querySelector('#app > .site-header');
const openingObserver=openingHeader&&'ResizeObserver' in window?new ResizeObserver(measureOpening):null;
openingObserver?.observe(openingHeader);
window.addEventListener('resize',measureOpening,{passive:true});
window.addEventListener('pagehide',e=>{if(!e.persisted){openingObserver?.disconnect();window.removeEventListener('resize',measureOpening)}});


/* People / Places / Prints switcher */
const themes = [
  ['People','The individuals, characters, artists and everyday encounters that inspire what we create.','forest','sage'],
  ['Places','The streets, landscapes, cultural memories and familiar corners of Bengal that shape our visual language.','prints-beige','clay'],
  ['Prints','Where imagination takes physical form, turning original artwork into something you can wear.','prints-mushroom','prints-forest']
];
mountPppCarousel(root.querySelector('#street-story'), i => {
  const [name, text, round, big] = themes[i];
  root.querySelector('#word').textContent = name;
  root.querySelector('#desc').textContent = text;
  for (const [id, colour, shape] of [['round', round, 'Circle\n600 × 600'], ['big', big, 'Large half circle\n700 × 1330']]) {
    const el = root.querySelector('#'+id);
    el.classList.remove('ccab-forest','ccab-clay','ccab-sage','ccab-prints-beige','ccab-prints-forest','ccab-prints-mushroom'); el.classList.add('ccab-'+colour);
    el.dataset.label = name + '\n' + shape; installArtwork(el,name); measureArt(el);
  }
  peopleWorker.select(name);
  placesCng.select(name);
});

/* reveal on scroll */
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  root.classList.add('cc-about-js');
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('ccab-seen'); io.unobserve(e.target); }
  }), { threshold: .15 });
  root.querySelectorAll('.ccab-rise, .ccab-grow').forEach(el => io.observe(el));
}

}
