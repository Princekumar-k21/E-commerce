const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', reviewController.addReview);
router.delete('/:id', reviewController.deleteReview);

module.exports = router;
