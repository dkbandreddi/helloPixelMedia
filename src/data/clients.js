// 26 logos: 24 extracted from page 9 of the company profile (temporary, low resolution) plus Platinum Group and Authentize (supplied files, prepared transparent WebP). See public/clients/SOURCES.md.
// Original extractions, unmodified. An entry with `exclude: '<reason>'` stays in this file but is not rendered (nothing is excluded today:
// all 26 files exist, decode and are real logo artwork).
const all = [
  { name: "Midtown", src: '/clients/midtown.jpg', width: 126, height: 126 },
  { name: "RUA Salon", src: '/clients/rua-salon.jpg', width: 226, height: 135 },
  { name: "OSJ Aesthetic Solution", src: '/clients/osj-aesthetic-solution.jpg', width: 209, height: 126 },
  { name: "EasyCare", src: '/clients/easycare.jpg', width: 244, height: 128 },
  { name: "Vicks", src: '/clients/vicks.jpg', width: 144, height: 143 },
  { name: "JBL", src: '/clients/jbl.jpg', width: 205, height: 144 },
  { name: "Annapoorani", src: '/clients/annapoorani.jpg', width: 301, height: 81 },
  { name: "MAKK Pictures", src: '/clients/makk-pictures.jpg', width: 313, height: 122 },
  { name: "Rise & Shine, The Young Learners", src: '/clients/rise-and-shine.jpg', width: 174, height: 142 },
  { name: "Sunfeast YiPPee!", src: '/clients/sunfeast-yippee.jpg', width: 188, height: 117 },
  { name: "Philips", src: '/clients/philips.jpg', width: 122, height: 122 },
  { name: "CEAT", src: '/clients/ceat.svg', width: 438, height: 151 },
  { name: "Future Kart Solution", src: '/clients/future-kart-solution.jpg', width: 195, height: 122 },
  { name: "GCC Hotel and Club", src: '/clients/gcc-hotel-and-club.jpg', width: 280, height: 78 },
  { name: "Steel Group", src: '/clients/steel-group.jpg', width: 308, height: 105 },
  { name: "Mom's Cuisine (name to confirm)", src: '/clients/moms-cuisine.jpg', width: 126, height: 131 },
  { name: "Payafta", src: '/clients/payafta.jpg', width: 139, height: 120 },
  { name: "Shree Shyam", src: '/clients/shree-shyam.png', width: 414, height: 180 },
  { name: "Caviure", src: '/clients/caviure.jpg', width: 183, height: 183 },
  { name: "Gold \"S\" emblem (name pending)", src: '/clients/gold-s-emblem.jpg', width: 170, height: 170 },
  { name: "me & my Perfect Kitchen Ware", src: '/clients/me-and-my.jpg', width: 246, height: 81 },
  { name: "Joshi Bandhu", src: '/clients/joshi-bandhu.jpg', width: 220, height: 137 },
  { name: "Shagun", src: '/clients/shagun.jpg', width: 313, height: 148 },
  { name: "Niharika Glam Studio", src: '/clients/niharika-glam-studio.png', width: 430, height: 330 },
  { name: "Platinum Group", src: '/clients/platinum-group.webp', width: 480, height: 329 },
  { name: "Authentize", src: '/clients/authentize.webp', width: 294, height: 281 },
];
export const clients = all.filter(c => !c.exclude);
export const excludedClients = all.filter(c => c.exclude);
