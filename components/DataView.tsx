import React, { useState } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Loader2, TrendingUp, Search, AlertCircle } from 'lucide-react';
import { generateChartData } from '../services/geminiService';
import { ChartResponse } from '../types';

const DataView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState<ChartResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setChartData(null);

    try {
      const data = await generateChartData(prompt);
      setChartData(data);
    } catch (err) {
      setError("Failed to generate data. Please try a clearer prompt.");
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  const renderChart = () => {
    if (!chartData) return null;

    const CommonProps = {
      data: chartData.data,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (chartData.chartType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart {...CommonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#333', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart {...CommonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#333', color: '#fff' }} 
              />
              <Legend />
              <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData.data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#333', color: '#fff' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
      case 'bar':
      default:
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...CommonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                 cursor={{fill: '#ffffff10'}}
                 contentStyle={{ backgroundColor: '#18181b', borderColor: '#333', color: '#fff' }} 
              />
              <Legend />
              <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className="h-full bg-background p-6 md:p-10 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <TrendingUp className="text-green-400" />
            Generative Analytics
          </h2>
          <p className="text-gray-400 max-w-lg mx-auto">
            Describe the data you want to see. Gemini will generate the dataset and visualize it instantly.
          </p>
        </div>

        {/* Input Section */}
        <div className="relative max-w-2xl mx-auto mb-12">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            placeholder="E.g., Show me monthly EV sales growth for 2024..."
            className="w-full bg-surface border border-white/10 rounded-full py-4 pl-6 pr-32 text-white placeholder-gray-500 focus:outline-none focus:border-green-500/50 shadow-lg shadow-black/20"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="absolute right-2 top-2 bottom-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 rounded-full font-medium hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
            <span className="hidden sm:inline">Generate</span>
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-200">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Visualization Area */}
        {chartData && (
          <div className="bg-surface border border-white/5 rounded-3xl p-8 shadow-2xl animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-white mb-2">{chartData.title}</h3>
              <p className="text-gray-400">{chartData.description}</p>
            </div>

            <div className="h-[400px] w-full">
              {renderChart()}
            </div>

            {/* Data Table Preview */}
            <div className="mt-8 pt-8 border-t border-white/5">
              <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Source Data</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-400">
                  <thead className="text-xs uppercase bg-white/5 text-gray-300">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Label</th>
                      <th className="px-4 py-3">Value</th>
                      <th className="px-4 py-3 rounded-r-lg">Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.data.slice(0, 5).map((row, idx) => (
                      <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 font-medium text-white">{row.name}</td>
                        <td className="px-4 py-3">{row.value}</td>
                        <td className="px-4 py-3">{row.category || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {chartData.data.length > 5 && (
                  <p className="text-xs text-center mt-2 text-gray-600">
                    ...and {chartData.data.length - 5} more rows
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataView;