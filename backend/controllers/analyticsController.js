const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const mockDb = require('../utils/mockDb');

// @desc    Get dashboard analytics
// @route   GET /api/analytics
// @access  Private/Admin
const getDashboardAnalytics = async (req, res) => {
  try {
    let totalRevenue = 0;
    let totalSalesCount = 0;
    let customerCount = 0;
    let lowStockCount = 0;
    let recentOrders = [];
    let monthlySales = [];
    let categoryDistribution = {};

    // Real database aggregates
      const paidOrders = await Order.find({ isPaid: true });
      totalSalesCount = paidOrders.length;
      totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalPrice, 0);

      customerCount = await User.countDocuments({ role: 'customer' });
      lowStockCount = await Product.countDocuments({ stock: { $lte: 10 } });

      const rawRecent = await Order.find({})
        .populate('user', 'name')
        .sort('-createdAt')
        .limit(5);

      recentOrders = rawRecent.map(o => ({
        id: o._id,
        userName: o.user ? o.user.name : 'Unknown User',
        totalPrice: o.totalPrice,
        status: o.status,
        createdAt: o.createdAt
      }));

      // Group monthly sales via aggregation pipeline
      const salesAggregate = await Order.aggregate([
        { $match: { isPaid: true } },
        {
          $group: {
            _id: { $month: "$createdAt" },
            revenue: { $sum: "$totalPrice" },
            orders: { $sum: 1 }
          }
        },
        { $sort: { "_id": 1 } }
      ]);

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      monthlySales = salesAggregate.map(item => ({
        name: monthNames[item._id - 1] || 'Month',
        revenue: Math.round(item.revenue * 100) / 100,
        orders: item.orders
      }));

      if (monthlySales.length === 0) {
        monthlySales = [{ name: 'May', revenue: 0, orders: 0 }];
      }

      // Category counts
      const products = await Product.find({});
      products.forEach(p => {
        categoryDistribution[p.category] = (categoryDistribution[p.category] || 0) + 1;
      });

    // Convert categoryDistribution map to array for standard charting
    const categoryData = Object.keys(categoryDistribution).map(cat => ({
      name: cat,
      value: categoryDistribution[cat]
    }));

    res.json({
      success: true,
      analytics: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalSalesCount,
        customerCount,
        lowStockCount,
        recentOrders,
        monthlySales,
        categoryDistribution: categoryData
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardAnalytics };
