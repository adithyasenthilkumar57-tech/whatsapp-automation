const router = require('express').Router();
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require ADMIN role
router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/users', adminController.listUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);
router.get('/stats', adminController.getSystemStats);
router.get('/logs', adminController.getActivityLogs);

module.exports = router;
