import React, { useState, useEffect } from 'react';
import { api, HistoryRecord } from '../services/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, Activity } from 'lucide-react';

export const Analytics: React.FC = () => {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await api.getHistory();
        setHistory(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-4">
        <div className="h-8 w-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-zinc-400 text-xs font-semibold">Compiling metrics...</span>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="glass-card p-12 text-center flex flex-col items-center justify-center gap-4 min-h-[400px] fade-in">
        <BarChart3 className="h-12 w-12 text-zinc-300 dark:text-zinc-700 animate-pulse-slow" />
        <div>
          <h3 className="font-extrabold text-base text-zinc-800 dark:text-zinc-200">No Analytics Data Available</h3>
          <p className="text-xs text-zinc-400 max-w-sm mt-1 mx-auto leading-relaxed">
            Charts and metrics will populate here automatically once you log exercises on the Predictor page.
          </p>
        </div>
      </div>
    );
  }

  // 1. Most predicted exercises data preparation
  const exerciseCounts: Record<string, number> = {};
  history.forEach(h => {
    exerciseCounts[h.predicted_exercise] = (exerciseCounts[h.predicted_exercise] || 0) + 1;
  });
  const exerciseData = Object.entries(exerciseCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 2. Model usage stats
  const modelCounts: Record<string, number> = {};
  history.forEach(h => {
    const key = h.model_used.replace('_', ' ').toUpperCase();
    modelCounts[key] = (modelCounts[key] || 0) + 1;
  });
  const modelData = Object.entries(modelCounts).map(([name, value]) => ({ name, value }));

  // 3. Weekly activity and calories burned data (grouped by date)
  const caloriesByDate: Record<string, { date: string; calories: number; count: number }> = {};
  // Sort history ascending to draw line chronologically
  const sortedHistory = [...history].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  
  sortedHistory.forEach(h => {
    const dateStr = new Date(h.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
    if (!caloriesByDate[dateStr]) {
      caloriesByDate[dateStr] = { date: dateStr, calories: 0, count: 0 };
    }
    caloriesByDate[dateStr].calories += h.calories_burned;
    caloriesByDate[dateStr].count += 1;
  });
  const timelineData = Object.values(caloriesByDate);

  // 4. Exercise category/difficulty distribution
  const difficultyCounts: Record<string, number> = {};
  history.forEach(h => {
    difficultyCounts[h.difficulty] = (difficultyCounts[h.difficulty] || 0) + 1;
  });
  const difficultyData = Object.entries(difficultyCounts).map(([name, count]) => ({ name, count }));

  // Colors for pie charts
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="text-2xl font-black tracking-tight">Performance Analytics</h2>
        <p className="text-xs text-zinc-400">View real-time predictions distribution, model choices, and workout metrics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Most Predicted Exercises Bar Chart */}
        <div className="glass-card p-6 space-y-4">
          <div>
            <h3 className="font-extrabold text-sm">Most Predicted Exercises</h3>
            <p className="text-[10px] text-zinc-400">Frequencies of classified workouts in history logs</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={exerciseData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.95)', border: 'none', borderRadius: '12px' }}
                  labelStyle={{ color: '#ffffff', fontWeight: 'bold', fontSize: '11px' }}
                  itemStyle={{ color: '#10b981', fontSize: '11px' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Model Usage Pie Chart */}
        <div className="glass-card p-6 space-y-4">
          <div>
            <h3 className="font-extrabold text-sm">Classifier Model Distribution</h3>
            <p className="text-[10px] text-zinc-400">Which pre-trained model is used most for predictions</p>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={modelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {modelData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.95)', border: 'none', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '11px' }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '10px', fontWeight: '600' }}
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Caloric Burn Over Time Area Chart */}
        <div className="glass-card p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm">Estimated Calories Burned Trend</h3>
              <p className="text-[10px] text-zinc-400">Daily calorie burn logs calculated based on exercise specifications</p>
            </div>
            <div className="flex items-center gap-1 text-emerald-500 font-semibold text-xs">
              <TrendingUp className="h-4 w-4" />
              <span>Caloric Track</span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.95)', border: 'none', borderRadius: '12px' }}
                  labelStyle={{ color: '#ffffff', fontWeight: 'bold', fontSize: '11px' }}
                  itemStyle={{ color: '#10b981', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="calories" name="Calories (kcal)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCalories)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Difficulty Level & Prediction Counts */}
        <div className="glass-card p-6 space-y-4 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-4">
            <div>
              <h3 className="font-extrabold text-sm">Workout Intensity Split</h3>
              <p className="text-[10px] text-zinc-400">Breakdown of exercises by recommendation difficulty</p>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={difficultyData} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <XAxis type="number" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.95)', border: 'none', borderRadius: '12px' }}
                    itemStyle={{ color: '#3b82f6', fontSize: '11px' }}
                  />
                  <Bar dataKey="count" name="Frequency" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-zinc-200/50 dark:border-zinc-800 rounded-2xl p-5 space-y-4 bg-zinc-50/50 dark:bg-zinc-950/20">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-500" />
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">Inference Statistics</h4>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-semibold">Total Logs Logged:</span>
                <span className="font-black text-sm">{history.length}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-semibold">Total Estimated Energy:</span>
                <span className="font-black text-sm text-orange-500">{history.reduce((sum, h) => sum + h.calories_burned, 0)} kcal</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-semibold">Total Workout Volume:</span>
                <span className="font-black text-sm text-blue-500">{history.reduce((sum, h) => sum + h.duration_minutes, 0)} mins</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-semibold">Avg. Confidence Index:</span>
                <span className="font-black text-sm text-purple-500">
                  {(() => {
                    const confRecords = history.filter(h => h.confidence !== null && h.confidence !== undefined);
                    if (confRecords.length === 0) return "N/A";
                    const sum = confRecords.reduce((s, h) => s + (h.confidence || 0), 0);
                    return `${(sum / confRecords.length).toFixed(1)}%`;
                  })()}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
export default Analytics;
