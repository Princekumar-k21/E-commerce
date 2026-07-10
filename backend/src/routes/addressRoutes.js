const express = require('express');
const addressController = require('../controllers/addressController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(addressController.getAddresses)
  .post(addressController.addAddress);

router.route('/:id')
  .patch(addressController.updateAddress)
  .delete(addressController.deleteAddress);

module.exports = router;
