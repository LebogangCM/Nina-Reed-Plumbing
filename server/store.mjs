import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const dataDir = path.join(root, 'data');
const storePath = process.env.DATA_FILE || path.join(dataDir, 'store.json');
fs.mkdirSync(path.dirname(storePath), { recursive: true });

const listedHours = [
  { day: 'Monday', hours: '7:00 AM – 5:00 PM' },
  { day: 'Tuesday', hours: '7:00 AM – 5:00 PM' },
  { day: 'Wednesday', hours: '7:00 AM – 5:00 PM' },
  { day: 'Thursday', hours: '7:00 AM – 5:00 PM' },
  { day: 'Friday', hours: '7:00 AM – 5:00 PM' },
  { day: 'Saturday', hours: '7:00 AM – 5:00 PM' },
  { day: 'Sunday', hours: '7:00 AM – 5:00 PM' }
];

const categories = [
  { id: 'cat-plumbing-pipes', name: 'Plumbing pipes & fittings', slug: 'plumbing-pipes-fittings', group: 'Plumbing materials', description: 'Pipes, connectors and fitting types for plumbing enquiries.', image: '/images/plumbing-materials.jpg' },
  { id: 'cat-water-supply', name: 'Water supply components', slug: 'water-supply-components', group: 'Plumbing materials', description: 'Water-system component types for project and trade enquiries.', image: '/images/valves-fittings.jpg' },
  { id: 'cat-drainage', name: 'Drainage products', slug: 'drainage-products', group: 'Plumbing materials', description: 'Drainage pipe and fitting types for residential and trade requirements.', image: '/images/civil-drainage.jpg' },
  { id: 'cat-valves', name: 'Valves & connectors', slug: 'valves-connectors', group: 'Plumbing materials', description: 'Valve, connector and water-control component types.', image: '/images/valves-fittings.jpg' },
  { id: 'cat-civil-drainage', name: 'Civil drainage & stormwater', slug: 'civil-drainage-stormwater', group: 'Civil construction', description: 'Drainage and stormwater material types for civil projects.', image: '/images/civil-drainage.jpg' },
  { id: 'cat-sewerage', name: 'Sewerage-related materials', slug: 'sewerage-materials', group: 'Civil construction', description: 'Sewerage-related pipe and fitting types for enquiry.', image: '/images/civil-drainage.jpg' },
  { id: 'cat-underground', name: 'Underground pipe systems', slug: 'underground-pipe-systems', group: 'Civil construction', description: 'Underground infrastructure pipe and system component types.', image: '/images/civil-drainage.jpg' },
  { id: 'cat-accessories', name: 'Installation accessories', slug: 'installation-accessories', group: 'Plumbing materials', description: 'Installation accessory types for plumbing and maintenance work.', image: '/images/plumbing-materials.jpg' }
];

const productSeed = [
  ['Pressure pipe systems', 'cat-plumbing-pipes', 'plumbing-materials.jpg', 'An example catalogue entry for pressure pipe requirements. Diameter, material, length and standard must be confirmed with the business.', ['Pipe material and diameter', 'Length and pressure specification']],
  ['Pipe fittings & connectors', 'cat-plumbing-pipes', 'valves-fittings.jpg', 'An example entry for fitting and connector requirements. Confirm the fitting type, thread, size and material before ordering.', ['Fitting type and size', 'Thread or connection specification']],
  ['Water-control valves', 'cat-valves', 'valves-fittings.jpg', 'An example entry for valve requirements. Valve type, size, material and pressure rating require confirmation.', ['Valve type and size', 'Material and pressure rating']],
  ['Drainage pipe systems', 'cat-drainage', 'civil-drainage.jpg', 'An example entry for drainage pipe requirements. Confirm diameter, material, length and joint type with the business.', ['Diameter and material', 'Length and joint type']],
  ['Stormwater components', 'cat-civil-drainage', 'civil-drainage.jpg', 'An example entry for stormwater material requirements. Confirm dimensions, material and project specification.', ['Dimensions and material', 'Project specification']],
  ['Sewerage pipe & fittings', 'cat-sewerage', 'civil-drainage.jpg', 'An example entry for sewerage-related materials. Confirm pipe or fitting type, diameter and applicable standard.', ['Pipe or fitting type', 'Diameter and standard']],
  ['Underground infrastructure pipes', 'cat-underground', 'civil-drainage.jpg', 'An example entry for underground pipe system requirements. Confirm material, diameter, length and installation specification.', ['Material and diameter', 'Length and installation specification']],
  ['Plumbing installation accessories', 'cat-accessories', 'plumbing-materials.jpg', 'An example entry for installation accessory requirements. Confirm the exact accessory and specification before ordering.', ['Accessory type', 'Size and specification']]
].map((item, index) => ({
  id: `prod-example-${index + 1}`,
  name: item[0],
  slug: item[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  categoryId: item[1],
  image: `/images/${item[2]}`,
  description: item[3],
  specifications: item[4],
  reference: `EXAMPLE-${String(index + 1).padStart(3, '0')}`,
  variants: [],
  price: null,
  stock: null,
  published: true,
  example: true,
  inventoryConfirmed: false,
  createdAt: new Date().toISOString()
}));

const initial = {
  settings: {
    businessName: 'Nina Reed Plumbing & Civils Supplies',
    category: 'Construction material wholesaler',
    phoneDisplay: '072 073 8578',
    phoneInternational: '+27720738578',
    whatsappInternational: '27720738578',
    address: 'Plot 5, Sandpark, Unit 6 Kya Sand Rd, Kya Sand, Randburg, 1748, South Africa',
    shortAddress: 'Kya Sand, Randburg',
    hours: listedHours,
    hoursNote: 'These are the hours supplied in the business listing and may differ. Please call before travelling to confirm opening hours.',
    introduction: 'A plumbing and civil construction materials wholesaler serving trade enquiries from Kya Sand, Randburg.',
    about: 'Nina Reed Plumbing & Civils Supplies is a construction material wholesaler based in Kya Sand, Randburg. This website brings plumbing and civil material categories together so contractors, builders and other trade buyers can explore requirements and send product or quotation enquiries.',
    premisesImageNote: 'Premises reference image supplied for this website project. Please confirm that it is current before publishing it as a business photograph.'
  },
  categories,
  products: productSeed,
  enquiries: [],
  enquirySequence: 0,
  faqs: [
    { id: 'faq-1', question: 'Can I check current stock or prices on this website?', answer: 'Current stock and prices are not published because verified inventory and pricing information has not been supplied. Use a product enquiry or quotation request, or call 072 073 8578 so the business can confirm.' },
    { id: 'faq-2', question: 'Which customers can use the quotation form?', answer: 'The form is intended for plumbing contractors, construction and civil contractors, builders, developers, maintenance companies, infrastructure contractors, independent tradespeople and other trade buyers.' },
    { id: 'faq-3', question: 'Can I include more than one product in a quotation request?', answer: 'Yes. Add multiple catalogue items to one request and include quantities and specifications where you know them. The business can review the request and prepare an official quotation.' },
    { id: 'faq-4', question: 'Are the listed products confirmed inventory?', answer: 'No. The initial catalogue entries are example product types for enquiry structuring. They are marked as examples and must not be read as confirmed stock. An administrator can replace them with verified products.' },
    { id: 'faq-5', question: 'What are the opening hours?', answer: 'The supplied listing states 7:00 AM – 5:00 PM for every day, including Sunday. The listing says hours may differ, so please call before travelling.' },
    { id: 'faq-6', question: 'Where is the business located?', answer: 'Plot 5, Sandpark, Unit 6 Kya Sand Rd, Kya Sand, Randburg, 1748, South Africa. Use the directions link for navigation and call ahead if you need to confirm access or hours.' }
  ]
};

function normaliseStore(value) {
  if (!value || typeof value !== 'object') return structuredClone(initial);
  return {
    settings: { ...initial.settings, ...(value.settings || {}) },
    categories: Array.isArray(value.categories) ? value.categories : structuredClone(categories),
    products: Array.isArray(value.products) ? value.products : structuredClone(productSeed),
    enquiries: Array.isArray(value.enquiries) ? value.enquiries : [],
    enquirySequence: Number.isInteger(value.enquirySequence) ? value.enquirySequence : 0,
    faqs: Array.isArray(value.faqs) ? value.faqs : structuredClone(initial.faqs)
  };
}

let store;
try {
  store = normaliseStore(JSON.parse(fs.readFileSync(storePath, 'utf8')));
} catch {
  store = structuredClone(initial);
  save();
}

function save() {
  fs.mkdirSync(path.dirname(storePath), { recursive: true });
  const temporary = `${storePath}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(store, null, 2));
  fs.renameSync(temporary, storePath);
}

export function getStore() { return store; }
export function updateStore(mutator) {
  const result = mutator(store);
  save();
  return result;
}
export function resetStore() {
  store = structuredClone(initial);
  save();
  return store;
}
export function makeId(prefix) {
  return `${prefix}-${crypto.randomUUID()}`;
}
export function makeReference() {
  const year = new Date().getFullYear();
  const highestExisting = store.enquiries.reduce((maximum, enquiry) => {
    const match = typeof enquiry.reference === 'string' ? enquiry.reference.match(new RegExp(`^NR-${year}-(\\d+)$`)) : null;
    return match ? Math.max(maximum, Number(match[1])) : maximum;
  }, 0);
  const next = Math.max(Number.isInteger(store.enquirySequence) ? store.enquirySequence : 0, highestExisting) + 1;
  store.enquirySequence = next;
  return `NR-${year}-${String(next).padStart(4, '0')}`;
}
export { storePath, dataDir };
