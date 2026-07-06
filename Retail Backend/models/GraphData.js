const mongoose = require('mongoose');

const graphDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  graphType: {
    type: String,
    required: true,
    enum: ['bar', 'line', 'pie', 'area', 'scatter']
  },
  title: {
    type: String,
    required: true
  },
  xAxis: {
    label: String,
    data: [mongoose.Schema.Types.Mixed]
  },
  yAxis: {
    label: String,
    data: [mongoose.Schema.Types.Mixed]
  },
  chartData: [{
    type: mongoose.Schema.Types.Mixed
  }],
  filters: {
    dateRange: {
      start: Date,
      end: Date
    },
    category: String,
    customFilters: mongoose.Schema.Types.Mixed
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('GraphData', graphDataSchema);