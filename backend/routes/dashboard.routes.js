const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboard.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', verifyToken, isAdmin, dashboardController.getDashboardSummary);
router.get('/me', verifyToken, dashboardController.getMyDashboard);

module.exports = router;
