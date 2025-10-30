const express = require('express');
const addressService = require('../services/address.service');
const { isValidUUID } = require('../utils/helpers');

const router = express.Router();

// @route   GET /api/users/:userId/addresses
// @desc    Get all addresses for a user
// @access  Public
router.get('/users/:userId/addresses', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!isValidUUID(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    const result = await addressService.getUserAddresses(userId);
    res.status(200).json(result);
  } catch (error) {
    if (error.message === 'User not found') {
      res.status(404).json({
        success: false,
        message: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
});

// @route   GET /api/addresses/:addressId
// @desc    Get address by ID
// @access  Public
router.get('/:addressId', async (req, res) => {
  try {
    const { addressId } = req.params;

    if (!isValidUUID(addressId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID format'
      });
    }

    const result = await addressService.getAddressById(addressId);
    res.status(200).json(result);
  } catch (error) {
    if (error.message === 'Address not found') {
      res.status(404).json({
        success: false,
        message: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
});

// @route   POST /api/addresses
// @desc    Create a new address
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { user_id, address_line1, address_line2, city, state, country, postal_code, address_type, is_default } = req.body;

    if (!user_id || !address_line1 || !city || !postal_code) {
      return res.status(400).json({
        success: false,
        message: 'user_id, address_line1, city, and postal_code are required'
      });
    }

    if (!isValidUUID(user_id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    const addressData = {
      user_id,
      address_line1,
      address_line2: address_line2 || '',
      city,
      state: state || '',
      country: country || 'US',
      postal_code,
      address_type: address_type || 'home',
      is_default: is_default || false
    };

    const result = await addressService.createAddress(addressData);
    res.status(201).json(result);
  } catch (error) {
    if (error.message.includes('User not found') || error.message.includes('User does not exist')) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    } else if (error.message.includes('already has a default address')) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    } else {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
});

// @route   PUT /api/addresses/:addressId
// @desc    Update address by ID
// @access  Public
router.put('/:addressId', async (req, res) => {
  try {
    const { addressId } = req.params;
    const { address_line1, address_line2, city, state, country, postal_code, address_type, is_default } = req.body;

    if (!isValidUUID(addressId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID format'
      });
    }

    const addressData = {
      address_line1,
      address_line2,
      city,
      state,
      country,
      postal_code,
      address_type,
      is_default
    };

    // 移除未定义的字段
    Object.keys(addressData).forEach(key => {
      if (addressData[key] === undefined) {
        delete addressData[key];
      }
    });

    const result = await addressService.updateAddress(addressId, addressData);
    res.status(200).json(result);
  } catch (error) {
    if (error.message === 'Address not found') {
      res.status(404).json({
        success: false,
        message: error.message
      });
    } else if (error.message.includes('already has a default address') || error.message.includes('Cannot change address ownership')) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    } else {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
});

// @route   DELETE /api/addresses/:addressId
// @desc    Delete address by ID
// @access  Public
router.delete('/:addressId', async (req, res) => {
  try {
    const { addressId } = req.params;

    if (!isValidUUID(addressId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID format'
      });
    }

    const result = await addressService.deleteAddress(addressId);
    res.status(200).json(result);
  } catch (error) {
    if (error.message === 'Address not found') {
      res.status(404).json({
        success: false,
        message: error.message
      });
    } else {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
});

// @route   PATCH /api/users/:userId/addresses/:addressId/default
// @desc    Set default address for user
// @access  Public
router.patch('/users/:userId/addresses/:addressId/default', async (req, res) => {
  try {
    const { addressId, userId } = req.params;

    if (!isValidUUID(addressId) || !isValidUUID(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID or user ID format'
      });
    }

    const result = await addressService.setDefaultAddress(addressId, userId);
    res.status(200).json(result);
  } catch (error) {
    if (error.message.includes('not found') || error.message.includes('does not belong')) {
      res.status(404).json({
        success: false,
        message: error.message
      });
    } else {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
});

// @route   GET /api/users/:userId/addresses/default
// @desc    Get user's default address
// @access  Public
router.get('/users/:userId/addresses/default', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!isValidUUID(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    const result = await addressService.getDefaultAddress(userId);
    res.status(200).json(result);
  } catch (error) {
    if (error.message === 'User not found') {
      res.status(404).json({
        success: false,
        message: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
});

module.exports = router;
