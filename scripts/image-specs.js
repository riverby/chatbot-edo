// gpt-image-1 이미지 자산 명세 (조선풍 UI 7장)
// 별도 모듈로 분리해 단위 테스트(tests/image-specs.test.js)에서 검증한다.

export const STYLE_BASE = `A traditional Korean Joseon dynasty painted illustration on aged hanji paper (warm beige and off-white background with subtle fibrous texture). Rendered in painterly, hand-brushed style using deep sumi ink for primary linework and forms, with restrained dancheong five-color palette (muted indigo blue, oxidized cinnabar red, ochre yellow, bone white, charcoal black) and occasional vermilion seal-red accents. Desaturated, archival, scholarly atmosphere reminiscent of 15th-century court documentary paintings and minhwa folk art. Soft natural lighting, no harsh shadows, no photographic realism, no digital glow. Composition is balanced, symmetrical where appropriate, with generous negative space. Strictly no text, no letters, no Hanja, no Hangul, no calligraphy strokes that resemble characters, no signatures, no watermarks.`;

export const SPECS = [
  {
    name: 'header-banner',
    size: '1536x1024',
    prompt: `${STYLE_BASE} A horizontal landscape composition inspired by the Joseon royal screen "Irworobongdo" (Sun, Moon and Five Peaks): five stylized symmetrical mountain peaks rising from a calm sea with rhythmic stylized waves, a round red sun on the upper right and a round white moon on the upper left, two flanking pine trees with twisted trunks and tufted needles in muted indigo and ochre. Painted in flat gouache-like opaque pigments with crisp ink outlines, archival muted palette on aged hanji. Centered symmetrical composition with wide empty sky area at the top suitable for UI overlay. Avoid: any text, characters, human figures, faces, modern elements, photographic realism, cartoon style, neon colors, 3D render, lens flare, watermark.`,
  },
  {
    name: 'welcome-illustration',
    size: '1024x1024',
    prompt: `${STYLE_BASE} A still-life vignette of a Joseon-era royal study desk viewed from a slight three-quarter angle: an empty unrolled paper scroll lying open across a low wooden writing platform, a black stone inkstone with a small pool of glossy ink, two slender bamboo-handled brushes resting on a carved brush rest, a small vermilion seal box beside them. Behind the desk, a hint of a low royal throne seat with a folded cushion in muted indigo and cinnabar. Painted in soft layered ink wash with delicate dancheong color accents, warm beige hanji background, contemplative quiet mood, centered composition with breathing room. Avoid: any text, writing on the scroll, calligraphy marks, human figures, faces, hands, modern stationery, photographic style, cartoon style, glitter or sparkle effects.`,
  },
  {
    name: 'avatar-user',
    size: '1024x1024',
    prompt: `${STYLE_BASE} A simple centered iconic illustration of a single rolled paper petition scroll tied with a thin hemp cord, depicted from a frontal angle as if standing upright. Rendered as a clean monochromatic sumi-ink silhouette with subtle ink-wash gradation suggesting paper roundness, on a flat warm beige hanji background. Minimal commoner aesthetic, humble and unadorned, no ornamentation, suitable as a small circular avatar. Strong central composition with even margin around the scroll, bold readable shape at small sizes. Avoid: any text, writing on the scroll, seal marks resembling characters, human figures, faces, hands, color beyond ink black and paper beige, gradients beyond simple ink wash, 3D shading, decorative borders.`,
  },
  {
    name: 'avatar-sejong',
    size: '1024x1024',
    prompt: `${STYLE_BASE} A centered iconic illustration of a royal Joseon insignia: a stylized circular dragon roundel showing a coiled five-clawed dragon swirling among stylized cloud scrolls within a perfect circle, rendered in deep sumi ink linework filled with muted vermilion red and ochre gold dancheong tones on warm beige hanji background. Symmetrical, formal, dignified heraldic composition reminiscent of royal robe embroidery patterns. Clean silhouette suitable as a small circular avatar, with even margin around the roundel. Avoid: any text, Hanja characters, Hangul, seal script that looks like letters, human figures, human faces, realistic dragon photography, Western dragon style, fire or smoke effects, glitter, metallic gradients.`,
  },
  {
    // 텍스처는 균일성을 위해 STYLE_BASE 미적용 — 인물·도상이 들어가면 안 된다.
    name: 'paper-texture',
    size: '1024x1024',
    prompt: `A seamless tileable hanji paper texture (Korean mulberry paper): warm beige and off-white handmade paper showing fine irregular fibrous strands, subtle organic mottling, faint age spots in muted ochre, and very gentle horizontal grain. Edges designed to tile perfectly without visible seams. Extremely flat overall value range, no strong focal points, no lighting hotspots, no vignetting. Calm uniform distribution of texture across the entire square so it can repeat as a CSS background tile. Strictly no text, no letters, no Hangul, no Hanja, no calligraphy, no characters of any kind. Avoid: patterns, motifs, figures, objects, logos, high-contrast areas, center focal point, edge gradients, lighting effects, color saturation beyond muted beige tones.`,
  },
  {
    name: 'dancheong-divider',
    size: '1536x1024',
    prompt: `${STYLE_BASE} A horizontal decorative band of traditional Korean dancheong architectural ornament patterns, the kind painted on temple eaves and palace beams. Rhythmic repeating geometric motifs of stylized lotus medallions, scrolling cloud forms, and angular bracket patterns arranged in mirror symmetry along a horizontal axis. Strict palette of muted indigo blue, oxidized cinnabar red, ochre yellow, bone white, and charcoal black outlines. The decorative band occupies the central horizontal third of the canvas with wide empty hanji-beige space above and below for clean cropping into a thin divider strip. Flat painterly gouache style, crisp ink contours. Avoid: any text, characters, human figures, faces, animals, photographic realism, 3D, gradient shading, neon brightness, asymmetry, modern geometric shapes.`,
  },
  {
    name: 'error-state',
    size: '1024x1024',
    prompt: `${STYLE_BASE} A melancholic still-life vignette: a torn and crumpled paper scroll lying askew on a flat surface, its edges frayed and one corner ripped, with a small spilled puddle of black ink bleeding across the paper in soft irregular wash, an overturned inkstone beside it, a single brush fallen on its side. Composition slightly off-center to convey quiet disorder. Painted in subdued ink-wash style with the dancheong palette desaturated even further, cool muted tones, soft diffused atmosphere suggesting something has gone wrong but with restraint and dignity rather than violence. Warm beige hanji background framing the scene with generous negative space. Avoid: any text, error symbols, exclamation marks, warning icons, skulls, human figures, faces, blood, dramatic lighting, cartoon distress effects, modern UI elements, photographic realism, glow effects.`,
  },
];
