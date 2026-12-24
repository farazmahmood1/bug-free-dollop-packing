/** What people can pick from in the design editor. Paths are drawn on a 100 by 100 square. */

export const colours = ["#1c1b19", "#ffffff", "#14281d", "#1f6f4a", "#8fb996", "#1d3f72", "#3b82c4", "#7a1f2b", "#d1352b", "#f58a1f", "#f4c430", "#e8a0b4", "#6b3f8c", "#8a5a33", "#d9d1c5"];

export const fonts = [
  { id: "host", name: "Host Grotesk" },
  { id: "bebas", name: "Bebas Neue" },
  { id: "abril", name: "Abril Fatface" },
  { id: "playfair", name: "Playfair Display" },
  { id: "pacifico", name: "Pacifico" },
  { id: "caveat", name: "Caveat" },
  { id: "mono", name: "Space Mono" },
  { id: "urdu", name: "Noto Nastaliq Urdu" },
] as const;

type Art = { id: string; name: string; group: string; d: string; /** Line width. Without it the shape is filled. */ line?: number };

/** `tile` is the size of one repeat in mm. */
export const patterns: (Art & { tile: number })[] = [
  { id: "stripes", name: "Stripes", group: "Lines", tile: 16, d: "M0 0H50V100H0Z" },
  { id: "diagonal", name: "Diagonal", group: "Lines", tile: 13, line: 14, d: "M-10 10L10 -10M-10 110L110 -10M90 110L110 90" },
  { id: "chevron", name: "Zigzag", group: "Lines", tile: 16, line: 15, d: "M0 75L50 25L100 75" },
  { id: "waves", name: "Waves", group: "Lines", tile: 20, line: 9, d: "M0 25C25 -10 25 -10 50 25S75 60 100 25M0 75C25 40 25 40 50 75S75 110 100 75" },
  { id: "grid", name: "Grid", group: "Lines", tile: 12, line: 5, d: "M50 0V100M0 50H100" },
  { id: "basket", name: "Basket", group: "Lines", tile: 28, line: 7, d: "M4 10H46M4 25H46M4 40H46M60 4V46M75 4V46M90 4V46M54 60H96M54 75H96M54 90H96M10 54V96M25 54V96M40 54V96" },
  { id: "dots", name: "Dots", group: "Shapes", tile: 14, d: "M36 25A11 11 0 1 1 14 25A11 11 0 1 1 36 25ZM86 75A11 11 0 1 1 64 75A11 11 0 1 1 86 75Z" },
  { id: "checks", name: "Checks", group: "Shapes", tile: 22, d: "M0 0H50V50H0ZM50 50H100V100H50Z" },
  { id: "scales", name: "Scales", group: "Shapes", tile: 20, line: 6, d: "M0 50A50 50 0 0 1 100 50M-50 100A50 50 0 0 1 50 100M50 100A50 50 0 0 1 150 100" },
  { id: "terrazzo", name: "Terrazzo", group: "Shapes", tile: 48, d: "M8 12L24 6L30 20L14 26ZM52 8L62 14L56 26L46 18ZM80 22L94 18L92 34L78 36ZM30 42L44 38L48 52L36 58ZM64 48L76 44L84 56L70 64ZM8 58L18 54L22 70L10 74ZM40 74L56 70L58 84L44 90ZM76 80L90 76L92 90L80 94ZM22 88L30 84L32 94L24 96Z" },
  { id: "confetti", name: "Confetti", group: "Shapes", tile: 40, d: "M12 10L18 8L24 26L18 28ZM50 14A6 6 0 1 1 38 14A6 6 0 1 1 50 14ZM74 8L88 14L76 24ZM30 46L48 42L49 48L31 52ZM72 42A5 5 0 1 1 62 42A5 5 0 1 1 72 42ZM88 50L94 48L98 64L92 66ZM10 64L22 60L18 74ZM52 68L58 66L66 82L60 85ZM34 86A5 5 0 1 1 24 86A5 5 0 1 1 34 86ZM76 84L92 82L92 88L77 90Z" },
  { id: "star8", name: "Eight-point star", group: "Shapes", tile: 34, line: 4, d: "M18 18H82V82H18ZM50 5L95 50L50 95L5 50ZM50 5V-1M50 95V101M95 50H101M5 50H-1M18 18L0 0M82 18L100 0M82 82L100 100M18 82L0 100" },
  { id: "leaves", name: "Leaves", group: "Nature", tile: 40, d: "M10 42C8 22 22 8 42 8C42 28 30 42 10 42ZM60 12C78 10 92 22 92 42C74 42 60 32 60 12ZM40 60C42 78 32 92 10 92C10 72 20 60 40 60ZM92 92C74 94 60 82 58 62C78 60 90 74 92 92Z" },
  { id: "sprigs", name: "Sprigs", group: "Nature", tile: 44, line: 3.4, d: "M25 92C24 60 26 34 30 8M27 40C16 38 11 30 10 21C20 22 26 30 27 40M28 30C38 28 44 21 45 12C35 13 29 20 28 30M25 64C14 62 8 54 7 45C18 46 24 54 25 64M26 54C37 52 43 45 44 36C33 37 27 44 26 54M75 42C74 28 76 14 78 2M75 98C76 88 74 78 75 66M75 88C65 86 60 79 59 71C69 72 74 79 75 88M75 78C85 76 91 69 92 61C81 62 76 69 75 78M76 26C66 24 61 17 60 9C70 10 75 17 76 26" },
  { id: "flowers", name: "Flowers", group: "Nature", tile: 36, d: "M25 25C10 22 14 4 25 12C36 4 40 22 25 25C40 28 36 46 25 38C14 46 10 28 25 25ZM75 75C60 72 64 54 75 62C86 54 90 72 75 75C90 78 86 96 75 88C64 96 60 78 75 75ZM80 25A5 5 0 1 1 70 25A5 5 0 1 1 80 25ZM30 75A5 5 0 1 1 20 75A5 5 0 1 1 30 75Z" },
  { id: "hearts", name: "Hearts", group: "Nature", tile: 26, d: "M25 40C2 24 12 6 25 17C38 6 48 24 25 40ZM75 90C52 74 62 56 75 67C88 56 98 74 75 90Z" },
];

export const shapes: Art[] = [
  { id: "circle", name: "Circle", group: "Basic", d: "M98 50A48 48 0 1 1 2 50A48 48 0 1 1 98 50Z" },
  { id: "square", name: "Square", group: "Basic", d: "M2 2H98V98H2Z" },
  { id: "rounded", name: "Rounded square", group: "Basic", d: "M22 2H78A20 20 0 0 1 98 22V78A20 20 0 0 1 78 98H22A20 20 0 0 1 2 78V22A20 20 0 0 1 22 2Z" },
  { id: "triangle", name: "Triangle", group: "Basic", d: "M50 6L98 94H2Z" },
  { id: "bar", name: "Bar", group: "Basic", d: "M2 44H98V56H2Z" },
  { id: "ring", name: "Ring", group: "Basic", line: 7, d: "M94 50A44 44 0 1 1 6 50A44 44 0 1 1 94 50Z" },
  { id: "arch", name: "Arch", group: "Basic", d: "M10 98V46A40 40 0 0 1 90 46V98Z" },
  { id: "star", name: "Star", group: "Basic", d: "M50 3L62 37H98L69 58L80 93L50 72L20 93L31 58L2 37H38Z" },
  { id: "heart", name: "Heart", group: "Decorative", d: "M50 92C-18 44 10 -6 50 26C90 -6 118 44 50 92Z" },
  { id: "burst", name: "Burst", group: "Decorative", d: "M50 2L59 17L74 9L76 26L93 26L85 41L98 50L85 59L93 74L76 74L74 91L59 83L50 98L41 83L26 91L24 74L7 74L15 59L2 50L15 41L7 26L24 26L26 9L41 17Z" },
  { id: "blob", name: "Blob", group: "Decorative", d: "M30 8C56 -2 92 14 95 44C98 72 76 98 48 94C20 92 2 74 5 48C7 28 14 14 30 8Z" },
  { id: "leaf", name: "Leaf", group: "Decorative", d: "M8 92C2 36 34 6 94 6C96 62 66 96 14 88L60 40Z" },
  { id: "sparkle", name: "Sparkle", group: "Decorative", d: "M50 2C54 36 64 46 98 50C64 54 54 64 50 98C46 64 36 54 2 50C36 46 46 36 50 2Z" },
  { id: "frame", name: "Frame", group: "Decorative", line: 3, d: "M4 4H96V96H4ZM10 10H90V90H10Z" },
  { id: "divider", name: "Divider", group: "Decorative", line: 3, d: "M2 50H38M62 50H98M50 38L62 50L50 62L38 50Z" },
  { id: "geo", name: "Eight-point star", group: "Decorative", line: 4, d: "M18 18H82V82H18ZM50 5L95 50L50 95L5 50Z" },
  { id: "up", name: "This way up", group: "Handling", d: "M28 8L50 38H37V78H19V38H6ZM72 8L94 38H81V78H63V38H50ZM6 86H94V94H6Z" },
  { id: "fragile", name: "Fragile", group: "Handling", d: "M22 4H48L41 22L55 30L47 46L64 26L52 19L57 4H78C82 34 74 54 55 58V84H72V94H28V84H45V58C26 54 18 34 22 4Z" },
  { id: "dry", name: "Keep dry", group: "Handling", d: "M47 4H53V11C80 13 95 32 96 54C88 46 78 46 72 54C67 47 60 45 53 47V80C53 98 27 98 27 80H34C34 90 46 90 46 80V47C40 45 33 47 28 54C22 46 12 46 4 54C5 32 20 13 47 11Z" },
  { id: "recycle", name: "Recycle", group: "Handling", line: 9, d: "M36 34L50 10L66 36M52 34L67 37L72 23M78 52L90 74H60M72 62L59 74L71 87M42 74H10L25 48M11 53L26 47L31 62" },
  { id: "phone", name: "Phone", group: "Contact", d: "M24 6L40 10L44 32L32 42C38 54 46 62 58 68L68 56L90 60L94 76C92 90 84 95 72 93C38 88 12 62 7 28C5 16 10 8 24 6Z" },
  { id: "mail", name: "Email", group: "Contact", line: 7, d: "M6 20H94V80H6ZM6 22L50 56L94 22" },
  { id: "globe", name: "Website", group: "Contact", line: 6, d: "M94 50A44 44 0 1 1 6 50A44 44 0 1 1 94 50ZM6 50H94M50 6C24 32 24 68 50 94C76 68 76 32 50 6" },
  { id: "pin", name: "Address", group: "Contact", d: "M50 98C24 66 14 52 14 38A36 36 0 0 1 86 38C86 52 76 66 50 98ZM64 38A14 14 0 1 0 36 38A14 14 0 1 0 64 38Z" },
];

type Line = { text: string; font: (typeof fonts)[number]["id"]; /** Letter height as a share of the face. */ size: number; y: number; bold?: boolean; italic?: boolean };
/** Ready-made text. y is the distance from the middle, as a share of the face. */
export const textStyles: { id: string; name: string; lines: Line[] }[] = [
  { id: "bold", name: "Bold greeting", lines: [{ text: "Hello\nthere,", font: "host", size: 0.15, y: -0.08, bold: true }, { text: "thank you for your order", font: "host", size: 0.055, y: 0.16 }] },
  { id: "script", name: "Script greeting", lines: [{ text: "Hello there", font: "pacifico", size: 0.16, y: -0.05 }, { text: "THIS ONE IS FOR YOU", font: "host", size: 0.05, y: 0.13 }] },
  { id: "tall", name: "Tall capitals", lines: [{ text: "OPEN ME", font: "bebas", size: 0.28, y: 0 }] },
  { id: "serif", name: "Classic", lines: [{ text: "Your brand", font: "abril", size: 0.17, y: -0.03 }, { text: "Made in Pakistan", font: "playfair", size: 0.06, y: 0.14, italic: true }] },
  { id: "hand", name: "Handwritten", lines: [{ text: "Packed with care", font: "caveat", size: 0.15, y: 0, bold: true }] },
  { id: "urdu", name: "Urdu thank you", lines: [{ text: "شکریہ", font: "urdu", size: 0.2, y: 0 }] },
  { id: "eid", name: "Eid greeting", lines: [{ text: "عید مبارک", font: "urdu", size: 0.17, y: -0.08 }, { text: "Eid Mubarak", font: "playfair", size: 0.08, y: 0.18 }] },
  { id: "label", name: "To and from", lines: [{ text: "To: ______________\nFrom: ____________", font: "mono", size: 0.055, y: 0 }] },
];

/** "top" is the main face of the box and "front" is the smaller one. Cartons and tuck boxes use their front and sides instead. */
type Piece = { face: "top" | "front" } & ({ text: string; font: (typeof fonts)[number]["id"]; size: number; bold?: boolean } | { shape: string; size: number }) & { x?: number; y?: number; color: string };
/** Whole designs to start from. Sizes and positions are shares of the shorter side of the face. */
export const templates: { id: string; name: string; back?: { color?: string; pattern?: string; ink?: string; scale?: number }; pieces: Piece[] }[] = [
  { id: "simple", name: "Simple name", pieces: [{ face: "top", text: "Your brand", font: "host", size: 0.15, bold: true, color: "#1c1b19" }, { face: "front", text: "yourbrand.pk", font: "host", size: 0.14, color: "#1c1b19" }] },
  { id: "badge", name: "Badge on stripes", back: { color: "#f6f3ec", pattern: "stripes", ink: "#f58a1f" }, pieces: [{ face: "top", shape: "circle", size: 0.66, color: "#14281d" }, { face: "top", text: "Your\nbrand", font: "abril", size: 0.13, color: "#ffffff" }] },
  { id: "garden", name: "Garden", back: { color: "#14281d", pattern: "sprigs", ink: "#8fb996" }, pieces: [{ face: "top", shape: "rounded", size: 0.6, color: "#f6f3ec" }, { face: "top", text: "Your\nbrand", font: "playfair", size: 0.13, color: "#14281d" }] },
  { id: "geometry", name: "Star geometry", back: { color: "#1d3f72", pattern: "star8", ink: "#f4c430" }, pieces: [{ face: "top", shape: "circle", size: 0.62, color: "#1d3f72" }, { face: "top", text: "Your\nbrand", font: "abril", size: 0.13, color: "#ffffff" }] },
  { id: "party", name: "Party", back: { color: "#ffffff", pattern: "confetti", ink: "#d1352b" }, pieces: [{ face: "top", shape: "burst", size: 0.72, color: "#f4c430" }, { face: "top", text: "OPEN\nME", font: "bebas", size: 0.2, color: "#1c1b19" }] },
  { id: "corner", name: "Big type", back: { color: "#f58a1f" }, pieces: [{ face: "top", text: "HELLO", font: "bebas", size: 0.5, color: "#1c1b19" }, { face: "front", text: "your new favourite thing is inside", font: "host", size: 0.11, color: "#1c1b19" }] },
  { id: "dots", name: "Dots", back: { color: "#e8a0b4", pattern: "dots", ink: "#ffffff" }, pieces: [{ face: "top", shape: "heart", size: 0.62, color: "#7a1f2b" }, { face: "top", text: "Your\nbrand", font: "caveat", size: 0.15, bold: true, y: -0.02, color: "#ffffff" }] },
];
