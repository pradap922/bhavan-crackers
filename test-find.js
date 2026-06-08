const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:41105/').then(async () => {
  const Product = require('./backend/models/Product');
  const p = await Product.findOne({ sku: 'SF-URR8JD' });
  console.log(p ? p._id : 'Not found');
  process.exit(0);
});
