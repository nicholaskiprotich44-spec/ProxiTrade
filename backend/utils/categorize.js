// Works out which category a listing belongs to from its name (and description).
// Example: "Wooden dining table" -> Furniture.
// To teach ProxiTrade a new word, add it to the right list below. Nothing else needs to change.

const CATEGORIES = [
  'Furniture',
  'Electronics',
  'Phones & Tablets',
  'Appliances',
  'Home & Kitchen',
  'Vehicles',
  'Fashion',
  'Baby & Kids',
  'Sports & Fitness',
  'Books & Stationery',
  'Tools & Equipment',
  'Musical Instruments',
  'Other',
];

// Listed in order of priority: when two categories score the same, the earlier one wins.
const KEYWORDS = {
  Furniture: [
    'table', 'tables', 'chair', 'chairs', 'sofa', 'sofas', 'couch', 'couches', 'seat', 'seater', 'armchair', 'recliner', 'ottoman', 'pouf',
    'bed', 'beds', 'bunk bed', 'mattress', 'mattresses', 'bedframe', 'bed frame', 'headboard', 'wardrobe', 'wardrobes', 'closet', 'cupboard', 'cupboards',
    'drawer', 'drawers', 'dresser', 'chest of drawers', 'cabinet', 'cabinets', 'shelf', 'shelves', 'shelving', 'bookshelf', 'bookcase', 'tv stand', 'tv unit',
    'desk', 'desks', 'office chair', 'stool', 'stools', 'bench', 'benches', 'coffee table', 'dining table', 'dining set', 'side table', 'bedside', 'nightstand',
    'sideboard', 'shoe rack', 'wall unit', 'furniture', 'divan', 'futon', 'hammock', 'wardrobe', 'vanity', 'bar stool',
  ],
  Electronics: [
    'tv', 'television', 'smart tv', 'laptop', 'laptops', 'macbook', 'notebook', 'computer', 'desktop', 'monitor', 'keyboard', 'mouse', 'printer', 'scanner',
    'camera', 'dslr', 'gopro', 'drone', 'speaker', 'speakers', 'soundbar', 'subwoofer', 'home theatre', 'home theater', 'headphones', 'headphone', 'earphones', 'earbuds', 'airpods',
    'playstation', 'ps4', 'ps5', 'xbox', 'nintendo', 'console', 'gaming', 'projector', 'router', 'modem', 'hard drive', 'flash disk', 'power bank', 'charger',
    'amplifier', 'dvd player', 'decoder', 'dstv', 'startimes', 'smartwatch', 'smart watch', 'tripod', 'ups', 'cctv', 'radio',
  ],
  'Phones & Tablets': [
    'phone', 'phones', 'smartphone', 'iphone', 'samsung galaxy', 'galaxy', 'tecno', 'infinix', 'itel', 'oppo', 'xiaomi', 'redmi', 'huawei', 'nokia', 'pixel',
    'tablet', 'ipad', 'android', 'mobile', 'phone case', 'phone cover', 'screen protector',
  ],
  Appliances: [
    'fridge', 'refrigerator', 'freezer', 'microwave', 'oven', 'cooker', 'gas cooker', 'electric cooker', 'stove', 'washing machine', 'washer', 'dryer', 'dishwasher',
    'blender', 'toaster', 'kettle', 'iron', 'fan', 'heater', 'water dispenser', 'dispenser', 'air conditioner', 'aircon', 'vacuum', 'vacuum cleaner', 'air fryer',
    'rice cooker', 'mixer', 'juicer', 'coffee maker', 'water heater', 'shower', 'cooker hood', 'generator', 'inverter', 'solar panel', 'sewing machine',
  ],
  'Home & Kitchen': [
    'sufuria', 'sufurias', 'pot', 'pots', 'pan', 'pans', 'saucepan', 'frying pan', 'cookware', 'cutlery', 'plates', 'plate', 'dinner set', 'mug', 'mugs', 'cups', 'glasses',
    'flask', 'jug', 'bucket', 'basin', 'curtain', 'curtains', 'carpet', 'rug', 'mat', 'bedsheet', 'bedsheets', 'duvet', 'blanket', 'blankets', 'pillow', 'pillows', 'towel', 'towels',
    'lamp', 'lampshade', 'mirror', 'clock', 'vase', 'decor', 'decoration', 'candle', 'storage box', 'laundry basket', 'hanger', 'hangers', 'water tank', 'jerrycan', 'cooler box',
  ],
  Vehicles: [
    'car', 'cars', 'vehicle', 'toyota', 'nissan', 'honda', 'mazda', 'subaru', 'suzuki', 'mitsubishi', 'isuzu', 'volkswagen', 'mercedes', 'bmw', 'ford',
    'motorbike', 'motorcycle', 'bike', 'boda', 'scooter', 'tuk tuk', 'tuktuk', 'bicycle', 'bicycles', 'pickup', 'van', 'truck', 'lorry', 'tractor', 'wheel', 'wheels', 'tyre', 'tyres', 'tire', 'tires',
    'car seat cover', 'spare parts', 'car battery', 'rims',
  ],
  Fashion: [
    'shoes', 'shoe', 'sneakers', 'sneaker', 'boots', 'boot', 'heels', 'sandals', 'sandal', 'loafers', 'slippers', 'dress', 'dresses', 'gown', 'suit', 'suits', 'blazer', 'jacket', 'jackets', 'coat', 'sweater',
    'hoodie', 'shirt', 'shirts', 'tshirt', 't-shirt', 'trousers', 'jeans', 'skirt', 'shorts', 'kitenge', 'ankara', 'bag', 'bags', 'handbag', 'backpack', 'purse', 'wallet', 'belt', 'tie', 'watch',
    'wristwatch', 'sunglasses', 'jewellery', 'jewelry', 'necklace', 'bracelet', 'ring', 'earrings', 'wig', 'clothes', 'clothing', 'uniform', 'cap', 'hat', 'scarf',
  ],
  'Baby & Kids': [
    'baby', 'babies', 'infant', 'toddler', 'kids', 'kid', 'children', 'child', 'cot', 'crib', 'stroller', 'pram', 'buggy', 'baby car seat', 'highchair', 'high chair', 'diaper', 'nappy', 'nappies',
    'toy', 'toys', 'lego', 'doll', 'dolls', 'playpen', 'walker', 'school bag', 'tricycle', 'swing', 'baby bath', 'feeding bottle', 'breast pump',
  ],
  'Sports & Fitness': [
    'treadmill', 'dumbbell', 'dumbbells', 'barbell', 'weights', 'weight plates', 'kettlebell', 'gym', 'exercise bike', 'yoga mat', 'yoga', 'skipping rope', 'punching bag', 'boxing',
    'football', 'soccer', 'basketball', 'volleyball', 'netball', 'rugby', 'tennis', 'table tennis', 'ping pong', 'racket', 'racquet', 'golf', 'cricket', 'bat', 'swimming', 'goggles',
    'fitness', 'bench press', 'resistance bands', 'sports', 'jersey', 'cleats', 'boots football', 'camping', 'tent', 'sleeping bag', 'fishing', 'skates', 'skateboard', 'darts', 'pool table', 'snooker', 'foosball',
  ],
  'Books & Stationery': [
    'book', 'books', 'textbook', 'textbooks', 'novel', 'novels', 'bible', 'quran', 'dictionary', 'encyclopedia', 'notebook paper', 'exercise book', 'stationery', 'pen', 'pens', 'pencil',
    'calculator', 'scientific calculator', 'folder', 'files', 'binder', 'stapler', 'whiteboard', 'marker', 'magazine', 'set books', 'revision', 'kcse', 'kcpe',
  ],
  'Tools & Equipment': [
    'drill', 'drills', 'hammer', 'saw', 'chainsaw', 'grinder', 'welding', 'welder', 'toolbox', 'tool box', 'tools', 'toolkit', 'spanner', 'wrench', 'screwdriver', 'pliers', 'ladder',
    'wheelbarrow', 'lawn mower', 'mower', 'sprayer', 'pump', 'water pump', 'compressor', 'jackhammer', 'cement mixer', 'power tools', 'machine', 'sewing', 'wheel barrow', 'panga', 'jembe', 'shovel', 'axe',
  ],
  'Musical Instruments': [
    'guitar', 'guitars', 'bass guitar', 'piano', 'keyboard piano', 'keyboard synth', 'synthesizer', 'drums', 'drum kit', 'drum set', 'violin', 'saxophone', 'trumpet', 'flute', 'harmonica',
    'ukulele', 'microphone', 'mic', 'mixer console', 'dj controller', 'turntable', 'nyatiti', 'orutu', 'accordion', 'amp', 'guitar amp', 'cajon', 'bongo', 'bongos',
  ],
};

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RULES = Object.entries(KEYWORDS).flatMap(([category, words], priority) =>
  [...new Set(words)].map((w) => ({ category, priority, word: w, size: w.split(' ').length, re: new RegExp(`(^|[^a-z0-9])${escapeRe(w)}($|[^a-z0-9])`, 'i') })),
);

const clean = (s) => String(s || '').toLowerCase().replace(/[’']s\b/g, '').replace(/[^a-z0-9\-&+ ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Scores each category for one piece of text. A longer phrase beats a single word, and the
// last word of the name counts extra, because it is usually what the thing is ("coffee TABLE", "phone CASE").
const score = (text) => {
  const t = clean(text);
  if (!t) return {};
  const last = t.split(' ').pop();
  const totals = {};
  for (const r of RULES) {
    if (!r.re.test(t)) continue;
    let pts = 4 * r.size;
    if (r.word.split(' ').pop() === last) pts += 3;
    totals[r.category] = Math.max(totals[r.category] || 0, pts) + (totals[r.category] ? 0.5 : 0);
  }
  return totals;
};

const best = (totals) => {
  let top = null;
  for (const [category, pts] of Object.entries(totals)) {
    const p = KEYWORDS_PRIORITY[category];
    if (!top || pts > top.pts || (pts === top.pts && p < top.p)) top = { category, pts, p };
  }
  return top && top.category;
};
const KEYWORDS_PRIORITY = Object.fromEntries(Object.keys(KEYWORDS).map((c, i) => [c, i]));

// The name decides. The description is only used when the name gives no clue at all ("Brand new set").
const detectCategory = (name, description = '') => {
  const fromName = best(score(name));
  if (fromName) return fromName;
  const fromDescription = best(score(String(description || '').slice(0, 400)));
  return fromDescription || 'Other';
};

const isCategory = (value) => CATEGORIES.includes(value);

// Fills in the category for older listings that were posted before categories existed.
const backfillCategories = async (Item) => {
  const { Op } = require('sequelize');
  const rows = await Item.findAll({ where: { [Op.or]: [{ category: null }, { category: '' }] }, attributes: ['id', 'name', 'description'] });
  for (const row of rows) await Item.update({ category: detectCategory(row.name, row.description) }, { where: { id: row.id } });
  return rows.length;
};

module.exports = { CATEGORIES, detectCategory, isCategory, backfillCategories };
