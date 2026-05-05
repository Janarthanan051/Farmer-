const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// @route   POST /api/transactions/add
// @desc    Add a new transaction (income or expense)
// @access  Private
router.post('/add', auth, [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('category').isIn(['fuel', 'food', 'movie', 'medical', 'loan', 'salary', 'investment', 'others']).withMessage('Invalid category'),
  body('division').isIn(['personal', 'office']).withMessage('Division must be personal or office'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 200 }).withMessage('Description too long'),
  body('date').optional().isISO8601().withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, amount, category, division, description, date } = req.body;

    const transaction = new Transaction({
      userId: req.userId,
      type,
      amount,
      category,
      division,
      description,
      date: date || new Date()
    });

    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/transactions
// @desc    Get all transactions for the logged-in user with filters
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { category, division, startDate, endDate, type } = req.query;
    
    // Build query
    const query = { userId: req.userId };
    
    if (category) query.category = category;
    if (division) query.division = division;
    if (type) query.type = type;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/transactions/edit/:id
// @desc    Edit a transaction (only within 12 hours)
// @access  Private
router.put('/edit/:id', auth, [
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('category').optional().isIn(['fuel', 'food', 'movie', 'medical', 'loan', 'salary', 'investment', 'others']).withMessage('Invalid category'),
  body('division').optional().isIn(['personal', 'office']).withMessage('Division must be personal or office'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty').isLength({ max: 200 }).withMessage('Description too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Check if transaction is within 12 hours
    const hoursSinceCreation = (Date.now() - transaction.createdAt.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceCreation > 12) {
      return res.status(403).json({ 
        message: 'Cannot edit transaction after 12 hours',
        canEdit: false 
      });
    }

    // Update fields
    const { type, amount, category, division, description } = req.body;
    
    if (type) transaction.type = type;
    if (amount !== undefined) transaction.amount = amount;
    if (category) transaction.category = category;
    if (division) transaction.division = division;
    if (description) transaction.description = description;

    await transaction.save();
    res.json(transaction);
  } catch (error) {
    console.error('Edit transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/transactions/:id
// @desc    Delete a transaction
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/transactions/summary
// @desc    Get summary of income and expenses
// @access  Private
router.get('/summary/all', auth, async (req, res) => {
  try {
    const userId = req.userId;

    // Get current date
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    // Calculate date ranges
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
    
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59);

    // Monthly summary
    const monthlyTransactions = await Transaction.find({
      userId,
      date: { $gte: startOfMonth, $lte: endOfMonth }
    });

    // Weekly summary
    const weeklyTransactions = await Transaction.find({
      userId,
      date: { $gte: startOfWeek, $lte: endOfWeek }
    });

    // Yearly summary
    const yearlyTransactions = await Transaction.find({
      userId,
      date: { $gte: startOfYear, $lte: endOfYear }
    });

    // All-time summary
    const allTransactions = await Transaction.find({ userId });

    const calculateSummary = (transactions) => {
      const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        income,
        expense,
        balance: income - expense
      };
    };

    res.json({
      monthly: calculateSummary(monthlyTransactions),
      weekly: calculateSummary(weeklyTransactions),
      yearly: calculateSummary(yearlyTransactions),
      allTime: calculateSummary(allTransactions)
    });
  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
