const Expert = require('../models/Expert');

// @desc    Get all experts (filter by faculty, availability, search)
// @route   GET /api/experts
// @access  Public
const getExperts = async (req, res) => {
  try {
    const { faculty, available, search } = req.query;
    const filter = {};

    // Filter by faculty
    if (faculty) {
      filter.facultyOfConsulting = faculty;
    }

    // Filter by availability
    // if (available === 'true') {
    //   filter.isAvailable = true;
    // } else if (available === 'false') {
    //   filter.isAvailable = false;
    // }

    // Search (name, title, specialization)
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
      ];
    }

    const experts = await Expert.find(filter).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: experts.length,
      data: experts,
    });
  } catch (error) {
    console.error('Get experts error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching experts',
    });
  }
};

// @desc    Get single expert
// @route   GET /api/experts/:id
// @access  Public
const getExpert = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) {
      return res.status(404).json({
        success: false,
        message: 'Expert not found',
      });
    }
    res.status(200).json({ success: true, data: expert });
  } catch (error) {
    console.error('Get expert error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching expert',
    });
  }
};

// ⚠️ QODOB MUHIIM AH: export-ka sax
module.exports = { getExperts, getExpert };