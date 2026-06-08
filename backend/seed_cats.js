require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');

const missingCategories = [
  { name: 'Sound Crackers', slug: 'sound-crackers', description: 'Sound Crackers', isActive: true, displayOrder: 1 },
  { name: 'Flower Pots', slug: 'flower-pots', description: 'Flower Pots', isActive: true, displayOrder: 3 },
  { name: 'Aerial Comets', slug: 'aerial-comets', description: 'Aerial Comets', isActive: true, displayOrder: 5 },
  { name: 'Fancy Novelties', slug: 'fancy-novelties', description: 'Fancy Novelties', isActive: true, displayOrder: 9 },
  { name: 'Chotta Aerial', slug: 'chotta-aerial', description: 'Chotta Aerial', isActive: true, displayOrder: 11 }
];

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  let addedCount = 0;
  for (const cat of missingCategories) {
    const exists = await Category.findOne({ slug: cat.slug });
    if (!exists) {
      await Category.create(cat);
      addedCount++;
      console.log(`Added missing category: ${cat.name}`);
    }
  }
  console.log(`Finished adding ${addedCount} missing categories.`);
  process.exit();
}).catch(err => {
  console.error(err);
  process.exit(1);
});
