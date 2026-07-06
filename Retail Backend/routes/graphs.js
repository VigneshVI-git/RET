const express = require('express');
const GraphData = require('../models/GraphData');
const auth = require('../middleware/auth');

const router = express.Router();

// Save graph data
router.post('/save', auth, async (req, res) => {
  try {
    const { graphType, title, xAxis, yAxis, chartData, filters } = req.body;

    const graphData = new GraphData({
      userId: req.user._id,
      graphType,
      title,
      xAxis,
      yAxis,
      chartData,
      filters
    });

    await graphData.save();

    res.status(201).json({
      message: 'Graph data saved successfully',
      graphId: graphData._id
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's saved graphs
router.get('/user-graphs', auth, async (req, res) => {
  try {
    const graphs = await GraphData.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json({ graphs });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get specific graph
router.get('/:id', auth, async (req, res) => {
  try {
    const graph = await GraphData.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!graph) {
      return res.status(404).json({ message: 'Graph not found' });
    }
    
    res.json({ graph });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update graph
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, chartData, filters, isPublic } = req.body;
    
    const graph = await GraphData.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, chartData, filters, isPublic },
      { new: true }
    );

    if (!graph) {
      return res.status(404).json({ message: 'Graph not found' });
    }

    res.json({ message: 'Graph updated successfully', graph });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete graph
router.delete('/:id', auth, async (req, res) => {
  try {
    const graph = await GraphData.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!graph) {
      return res.status(404).json({ message: 'Graph not found' });
    }
    
    res.json({ message: 'Graph deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;