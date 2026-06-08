require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');
const Category = require('./backend/models/Category');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const cats = await Category.find();
  console.log(cats.map(c => c.name));
  process.exit();
});
