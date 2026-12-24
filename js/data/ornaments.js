/**
 * Rich collection of interactive ornaments adorning the Christmas tree.
 * Coordinates (x, y) map directly onto the 700x880 SVG tree viewBox.
 * Structured as plain data so new wishes, user-added ornaments, or storage sync
 * can be layered cleanly on top in future iterations.
 */
export const ORNAMENTS = [
  {
    id: 'north-star',
    type: 'star-topper',
    name: 'The Golden North Star',
    category: 'Tree Topper · Light & Guidance',
    x: 350,
    y: 96,
    scale: 1,
    primaryColor: '#f8d88a',
    accentColor: '#fff5d4',
    message:
      'May your path always be lit by gentle wonder, clear skies, and the quiet certainty that you are deeply cherished wherever the year carries you.',
    signature: '— With starlight & warmth'
  },
  {
    id: 'starlight-dove',
    type: 'dove',
    name: 'Starlight Peace Dove',
    category: 'Upper Bough · Serenity',
    x: 350,
    y: 218,
    scale: 0.94,
    primaryColor: '#f7f1e3',
    accentColor: '#e9bd6b',
    message:
      'Wishing your heart the softest kind of peace — slow mornings, unhurried breaths, and evenings where every worry gently sets itself down.',
    signature: '— Wishing you calm & comfort'
  },
  {
    id: 'ice-snowflake',
    type: 'snowflake',
    name: 'Crystalline Snowflake',
    category: 'Winter Crystal · Uniqueness',
    x: 308,
    y: 274,
    scale: 0.94,
    primaryColor: '#c9ecff',
    accentColor: '#ffffff',
    message:
      'Just like a snowfall where no two flakes match, there is nobody in this world quite like you — thank you for bringing your own rare magic into every room.',
    signature: '— Grateful for you'
  },
  {
    id: 'ruby-velvet-bauble',
    type: 'bauble-swirl',
    name: 'Crimson Velvet Bauble',
    category: 'Classic Glass · Warmth',
    x: 392,
    y: 278,
    scale: 0.96,
    primaryColor: '#b92b3a',
    accentColor: '#f6cf78',
    message:
      'May your home and your heart stay wrapped in the warmest laughter, cozy blankets, and moments so bright they glow all through winter.',
    signature: '— Sent with a warm hug'
  },
  {
    id: 'brass-jingle-bell',
    type: 'bell',
    name: 'Antique Jingle Bell',
    category: 'Golden Chime · Joy',
    x: 276,
    y: 352,
    scale: 1,
    primaryColor: '#eab85a',
    accentColor: '#c93a49',
    message:
      'Here is to small unexpected delights — good news out of the blue, songs that make you smile, and laughter ringing out when you least expect it.',
    signature: '— Ringing in good things'
  },
  {
    id: 'hearth-lantern',
    type: 'lantern',
    name: 'Warm Hearth Lantern',
    category: 'Candlelight · Hope',
    x: 352,
    y: 342,
    scale: 1,
    primaryColor: '#2d3b46',
    accentColor: '#ffcf6b',
    message:
      'Even on the longest, coldest nights of the year, remember there is a little lantern burning brightly just for you — steady, tender, and never far away.',
    signature: '— Always in your corner'
  },
  {
    id: 'peppermint-cane',
    type: 'candy-cane',
    name: 'Peppermint Candy Cane',
    category: 'Sweet Tradition · Delight',
    x: 424,
    y: 356,
    scale: 1,
    primaryColor: '#fff8f2',
    accentColor: '#cf3442',
    message:
      'May the season sprinkle sweetness into your ordinary days — warm mugs between cold hands, favorite treats, and playful memories worth keeping.',
    signature: '— Sweetest wishes to you'
  },
  {
    id: 'snowglobe-bauble',
    type: 'snowglobe',
    name: 'Midnight Snowglobe',
    category: 'Sapphire Glass · Wonder',
    x: 242,
    y: 440,
    scale: 1.02,
    primaryColor: '#265c8a',
    accentColor: '#dff2ff',
    message:
      'Look closely at the quiet beauty you have built around yourself this year. You made it through every storm, and look how brightly you still shine.',
    signature: '— So proud of you'
  },
  {
    id: 'gingerbread-heart',
    type: 'gingerbread',
    name: 'Spiced Gingerbread Heart',
    category: 'Bakery Charm · Affection',
    x: 324,
    y: 432,
    scale: 1,
    primaryColor: '#b9713b',
    accentColor: '#fff5e6',
    message:
      'Sending you a heart full of spiced warmth, gentle kindness, and the reminder that you are loved much more deeply than words on a card can hold.',
    signature: '— Baked with love'
  },
  {
    id: 'emerald-bauble',
    type: 'bauble-filigree',
    name: 'Emerald Pine Orb',
    category: 'Evergreen Glass · Renewal',
    x: 402,
    y: 444,
    scale: 1,
    primaryColor: '#1a6e51',
    accentColor: '#f3cb74',
    message:
      'Like an evergreen holding its color beneath the frost, may your hope stay rooted, resilient, and gently growing through every season ahead.',
    signature: '— For fresh beginnings'
  },
  {
    id: 'champagne-finial',
    type: 'finial',
    name: 'Champagne Teardrop',
    category: 'Heirloom Glass · Grace',
    x: 468,
    y: 448,
    scale: 1,
    primaryColor: '#e8c47a',
    accentColor: '#fff4d6',
    message:
      'May every tear you ever shed turn to relief, every heavy chapter turn softer, and the coming year bring you graceful surprises.',
    signature: '— With gentle devotion'
  },
  {
    id: 'knit-stocking',
    type: 'stocking',
    name: 'Hand-Knit Stocking',
    category: 'Fireside Knit · Cozy Care',
    x: 204,
    y: 532,
    scale: 1.02,
    primaryColor: '#c23645',
    accentColor: '#faf3e8',
    message:
      'May your pockets stay warm, your socks stay cozy, and your days be filled with people who show up for you with open hands and kind hearts.',
    signature: '— Fireside warmth for you'
  },
  {
    id: 'holly-wreath',
    type: 'wreath',
    name: 'Gilded Holly Wreath',
    category: 'Winter Garland · Togetherness',
    x: 296,
    y: 536,
    scale: 1.02,
    primaryColor: '#1d6949',
    accentColor: '#d93848',
    message:
      'Circle up close with the ones who make you feel truly seen. You deserve a seat right at the center of warmth, belonging, and celebration.',
    signature: '— Forever grateful for your company'
  },
  {
    id: 'rose-gold-bauble',
    type: 'bauble-star',
    name: 'Rose-Gold Starlight Orb',
    category: 'Blush Glass · Tenderness',
    x: 384,
    y: 526,
    scale: 1,
    primaryColor: '#d98a82',
    accentColor: '#fce6d4',
    message:
      'Be extra gentle with yourself this winter. You do not have to earn rest, joy, or love — you are already worthy of all three just by being here.',
    signature: '— Gently yours'
  },
  {
    id: 'cinnamon-orange',
    type: 'citrus',
    name: 'Spiced Citrus & Star Anise',
    category: 'Woodland Spice · Nostalgia',
    x: 476,
    y: 538,
    scale: 1.02,
    primaryColor: '#e38736',
    accentColor: '#f6c36c',
    message:
      'May the simplest scents and sounds of this season — pine needles, cinnamon, warm rain or crisp snow — bring back your fondest memories and spark new ones.',
    signature: '— Cherishing old & new moments'
  },
  {
    id: 'cozy-mitten',
    type: 'mitten',
    name: 'Snowflake Winter Mitten',
    category: 'Woven Charm · Holding Close',
    x: 174,
    y: 636,
    scale: 1.04,
    primaryColor: '#36658c',
    accentColor: '#f4efe4',
    message:
      'Whenever the winter wind feels a little too sharp, imagine a warm hand slipping right into yours — steady, caring, and reminding you that you are never alone.',
    signature: '— Hand in hand through winter'
  },
  {
    id: 'royal-keepsake-orb',
    type: 'bauble-diamond',
    name: 'Royal Ruby Keepsake',
    category: 'Heirloom Bauble · Gratitude',
    x: 268,
    y: 646,
    scale: 1.04,
    primaryColor: '#9e2135',
    accentColor: '#f4cb73',
    message:
      'Thank you for every small kindness you offered this year without even realizing how much it mattered. Your goodness ripples further than you know.',
    signature: '— Thank you for being you'
  },
  {
    id: 'ribbon-gift-charm',
    type: 'gift',
    name: 'Velvet Ribbon Parcel',
    category: 'Little Treasure · Blessing',
    x: 354,
    y: 634,
    scale: 1.04,
    primaryColor: '#bd3343',
    accentColor: '#f5cf76',
    message:
      'The very best gift of the season cannot be wrapped in paper or tied with a bow — it is the quiet joy of having you in this world.',
    signature: '— With all my heart'
  },
  {
    id: 'silver-crescent',
    type: 'crescent',
    name: 'Moonlit Silver Crescent',
    category: 'Celestial Charm · Dreams',
    x: 446,
    y: 650,
    scale: 1.02,
    primaryColor: '#dce6f2',
    accentColor: '#f8d88a',
    message:
      'Keep dreaming softly under the December sky. The wishes you are carrying quietly in your heart are already finding their way toward you.',
    signature: '— Sweet dreams & bright tomorrows'
  },
  {
    id: 'golden-pinecone',
    type: 'pinecone',
    name: 'Gilded Woodland Pinecone',
    category: 'Forest Charm · Courage',
    x: 524,
    y: 640,
    scale: 1.02,
    primaryColor: '#8d5d38',
    accentColor: '#efc46d',
    message:
      'May the new year meet you with gentle courage, sunlit mornings, and quiet moments where you pause and realize how lovely life feels.',
    signature: '— Merry Christmas & warm wishes'
  }
];
