require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./models/Category');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const cats = await Category.find();
  console.log(cats.map(c => c.name));
  process.exit();
});
