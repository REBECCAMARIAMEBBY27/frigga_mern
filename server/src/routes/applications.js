const router = require('express').Router();
const controller = require('../controllers/applicationController');

router.get('/', controller.list);
router.post('/', controller.create);
router.get('/stats', controller.stats); // must come before '/:id'
router.get('/:id', controller.getOne);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
