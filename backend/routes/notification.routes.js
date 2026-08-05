const express = require('express');
const router = express.Router();

const notificationController = require('../controllers/notification.controller');
const notificationValidator = require('../validators/notification.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', verifyToken, notificationController.getMyNotifications);
router.get('/admin', verifyToken, isAdmin, notificationController.getAllNotifications);
router.patch('/:id/read', verifyToken, notificationController.markAsRead);
router.get('/:id', verifyToken, notificationController.getNotificationById);
router.post('/', verifyToken, isAdmin, notificationValidator.validateNotification, notificationController.createNotification);
router.put('/:id', verifyToken, isAdmin, notificationValidator.validateNotificationUpdate, notificationController.updateNotification);
router.delete('/:id', verifyToken, isAdmin, notificationController.deleteNotification);

module.exports = router;
