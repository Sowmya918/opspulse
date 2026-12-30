const express = require('express');
const controller = require('../controllers/incidentController');
const router = express.Router();

router.get('/stats', controller.stats);
router.route('/').get(controller.list).post(controller.create);
router.route('/:id').get(controller.getOne).patch(controller.update).delete(controller.remove);
module.exports = router;
