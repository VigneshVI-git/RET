import React, { useState, useMemo } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3, PieChart as PieIcon, TrendingUp, Activity as ScatterIcon, BarChart2, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Link } from 'react-router-dom';

const CustomGraphs = () => {
  const { userData } = useAuth();
  const [selectedGraph, setSelectedGraph] = useState('bar');
  const [xColumn, setXColumn] = useState('');
  const [yColumn, setYColumn] = useState('');
  const [groupBy, setGroupBy] = useState('');

  const hasData = userData?.generalData && userData.generalData.length > 0;

  // Get available columns from raw data
  const availableColumns = useMemo(() => {
    if (!hasData) return [];
    return userData.availableColumns || Object.keys(userData.generalData[0] || {}).filter(key => key.trim() !== '');
  }, [userData?.availableColumns, userData?.generalData, hasData]);

  // Get numeric columns
  const numericColumns = useMemo(() => {
    if (!hasData) return [];
    
    // Use stored column mapping if available
    if (userData.columnMapping?.numericColumns) {
      return userData.columnMapping.numericColumns;
    }
    
    // Fallback to detection
    return availableColumns.filter(col => {
      const sampleValues = userData.generalData.slice(0, 5).map(row => row[col]);
      return sampleValues.some(val => !isNaN(parseFloat(val)) && isFinite(val));
    });
  }, [availableColumns, userData?.generalData, userData?.columnMapping, hasData]);

  // Get categorical columns
  const categoricalColumns = useMemo(() => {
    if (!hasData) return [];
    return availableColumns.filter(col => !numericColumns.includes(col));
  }, [availableColumns, numericColumns, hasData]);

  // Prepare data for visualization
  const prepareChartData = () => {
    if (!hasData || !xColumn) return [];

    let processedData = userData.generalData.map(row => {
      const newRow = {};
      Object.keys(row).forEach(key => {
        const value = row[key];
        // Try to convert to number if possible
        const numValue = parseFloat(value);
        newRow[key] = !isNaN(numValue) && isFinite(numValue) ? numValue : value;
      });
      return newRow;
    });

    if (groupBy && groupBy !== xColumn) {
      // Group data by the groupBy column
      const grouped = {};
      processedData.forEach(row => {
        const groupKey = row[groupBy];
        if (!grouped[groupKey]) {
          grouped[groupKey] = [];
        }
        grouped[groupKey].push(row);
      });

      // Aggregate data
      processedData = Object.entries(grouped).map(([group, rows]) => {
        const result = { [groupBy]: group };
        
        if (yColumn && numericColumns.includes(yColumn)) {
          result[yColumn] = rows.reduce((sum, row) => sum + (row[yColumn] || 0), 0);
        }
        
        if (numericColumns.includes(xColumn)) {
          result[xColumn] = rows.reduce((sum, row) => sum + (row[xColumn] || 0), 0);
        } else {
          result[xColumn] = group;
        }
        
        return result;
      });
    }

    return processedData.slice(0, 50); // Limit to 50 data points for performance
  };

  const chartData = prepareChartData();

  const graphTypes = [
    { id: 'bar', name: 'Bar Chart', icon: BarChart3, description: 'Compare categories' },
    { id: 'pie', name: 'Pie Chart', icon: PieIcon, description: 'Show proportions' },
    { id: 'line', name: 'Line Chart', icon: TrendingUp, description: 'Show trends over time' },
    { id: 'scatter', name: 'Scatter Plot', icon: ScatterIcon, description: 'Show relationships' },
    { id: 'histogram', name: 'Histogram', icon: BarChart2, description: 'Show distribution' }
  ];

  const renderChart = () => {
    if (!chartData.length || !xColumn) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <p>Select columns to generate chart</p>
        </div>
      );
    }

    const colors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

    switch (selectedGraph) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xColumn} />
              <YAxis />
              <Tooltip />
              <Bar dataKey={yColumn || xColumn} fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        const pieData = chartData.slice(0, 10).map((item, index) => ({
          name: item[xColumn],
          value: item[yColumn] || 1,
          fill: colors[index % colors.length]
        }));
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={120}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xColumn} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey={yColumn || xColumn} stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={xColumn} />
              <YAxis dataKey={yColumn} />
              <Tooltip />
              <Scatter fill="#3b82f6" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case 'histogram':
        // Create histogram bins
        const values = chartData.map(item => item[xColumn]).filter(val => typeof val === 'number');
        if (values.length === 0) return <div className="text-center text-gray-500">No numeric data for histogram</div>;
        
        const min = Math.min(...values);
        const max = Math.max(...values);
        const binCount = 10;
        const binSize = (max - min) / binCount;
        
        const bins = Array.from({ length: binCount }, (_, i) => ({
          range: `${(min + i * binSize).toFixed(1)}-${(min + (i + 1) * binSize).toFixed(1)}`,
          count: 0,
          binStart: min + i * binSize
        }));
        
        values.forEach(value => {
          const binIndex = Math.min(Math.floor((value - min) / binSize), binCount - 1);
          bins[binIndex].count++;
        });

        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={bins}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="range" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  if (!hasData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Custom Graphs</h1>
            <p className="text-gray-600 mt-2">Create custom visualizations from your uploaded data</p>
          </div>

          <div className="card text-center">
            <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600 mb-4">Upload your data to create custom graphs and visualizations</p>
            <Link to="/upload" className="btn-primary">
              Upload Data
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Custom Graphs</h1>
          <p className="text-gray-600 mt-2">Create custom visualizations from your uploaded data</p>
        </div>

        {/* Graph Type Selection */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Graph Type</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {graphTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedGraph(type.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedGraph === type.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <type.icon className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                <h4 className="font-medium text-gray-900">{type.name}</h4>
                <p className="text-xs text-gray-500 mt-1">{type.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Column Selection */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Configure Chart</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">X-Axis Column</label>
              <select
                value={xColumn}
                onChange={(e) => setXColumn(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select column...</option>
                {availableColumns.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>

            {selectedGraph !== 'pie' && selectedGraph !== 'histogram' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Y-Axis Column</label>
                <select
                  value={yColumn}
                  onChange={(e) => setYColumn(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select column...</option>
                  {numericColumns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Group By (Optional)</label>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">No grouping</option>
                {categoricalColumns.map(col => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Chart Display */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {graphTypes.find(t => t.id === selectedGraph)?.name || 'Chart'}
          </h3>
          {renderChart()}
        </div>

        {/* Data Summary */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Total Records</p>
              <p className="text-2xl font-bold text-blue-900">{userData.generalData.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-600 font-medium">Available Columns</p>
              <p className="text-2xl font-bold text-green-900">{availableColumns.length}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-purple-600 font-medium">Numeric Columns</p>
              <p className="text-2xl font-bold text-purple-900">{numericColumns.length}</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <h4 className="font-medium text-gray-900 mb-2">Available Columns:</h4>
            <div className="flex flex-wrap gap-2">
              {availableColumns.map(col => (
                <span
                  key={col}
                  className={`px-3 py-1 rounded-full text-sm ${
                    numericColumns.includes(col)
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {col} {numericColumns.includes(col) ? '(numeric)' : '(text)'}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomGraphs;