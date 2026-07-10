import React, { useState, useEffect } from 'react';
import { api, HistoryRecord } from '../services/api';
import { 
  Activity, 
  Flame, 
  Clock, 
  Dumbbell, 
  Cpu, 
  Compass, 
  Calendar, 
  Award 
} from 'lucide-react';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [models, setModels] = useState<string[]>([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const histData = await api.getHistory();
        setHistory(histData);
        
        const modelData = await api.getModels();
        setModels(modelData.models);
      } catch (error) {
        console.error("Dashboard failed to load initial data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Compute stats
  const totalWorkouts = history.length;
  const totalCalories = history.reduce((sum, h) => sum + h.calories_burned, 0);
  const avgDuration = totalWorkouts > 0 
    ? Math.round(history.reduce((sum, h) => sum + h.duration_minutes, 0) / totalWorkouts) 
    : 0;
  const avgRating = totalWorkouts > 0 
    ? (history.reduce((sum, h) => sum + h.rating, 0) / totalWorkouts).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6 fade-in">
      {/* Top Header Card */}
      <div className="relative overflow-hidden bg-gradient-to-r from-zinc-900 to-zinc-800 dark:from-zinc-900 dark:to-zinc-950 rounded-3xl p-6 md:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 h-64 w-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="bg-emerald-500/20 text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">Active Fitness Intelligence</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Optimize Your Gym Routine</h2>
            <p className="text-zinc-300 max-w-xl text-sm md:text-base">
              Predict exercises using 5 state-of-the-art ML models, log history, and receive direct form and technique recommendations.
            </p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setActiveTab('predict')}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-5 py-3 rounded-2xl shadow-lg shadow-emerald-500/10 transition-all duration-200 active:scale-98 flex items-center gap-2 whitespace-nowrap text-sm"
            >
              <Dumbbell className="h-4 w-4" /> Start Prediction
            </button>
            <button 
              onClick={() => setActiveTab('coach')}
              className="bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 font-semibold px-5 py-3 rounded-2xl transition-all duration-200 active:scale-98 text-sm"
            >
              Ask Coach
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="p-3.5 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Total Logs</p>
            <h3 className="text-2xl font-extrabold mt-0.5">{totalWorkouts}</h3>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="p-3.5 bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-2xl">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Est. Calories</p>
            <h3 className="text-2xl font-extrabold mt-0.5">{totalCalories} <span className="text-xs font-normal text-zinc-400">kcal</span></h3>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="p-3.5 bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Avg. Duration</p>
            <h3 className="text-2xl font-extrabold mt-0.5">{avgDuration} <span className="text-xs font-normal text-zinc-400">mins</span></h3>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="glass-card p-5 flex items-center gap-4">
          <div className="p-3.5 bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-2xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Avg. Rating</p>
            <h3 className="text-2xl font-extrabold mt-0.5">{avgRating} <span className="text-xs font-normal text-zinc-400">/10</span></h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model Status Card */}
        <div className="glass-card p-6 space-y-4 lg:col-span-1">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-emerald-500" />
            <h3 className="font-extrabold text-base">Model Health Status</h3>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Five pre-trained models are hosted directly in memory for low-latency calculations.
          </p>
          <div className="space-y-2">
            {['random_forest', 'xgboost', 'svm', 'knn', 'mlp'].map((m) => {
              const loaded = models.includes(m);
              return (
                <div key={m} className="flex items-center justify-between p-3 rounded-xl bg-zinc-100/50 dark:bg-zinc-800/40 border border-zinc-200/30 dark:border-zinc-800/30 text-xs">
                  <span className="font-semibold capitalize">{m.replace('_', ' ')}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                    loaded ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                           : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {loaded ? 'Loaded' : 'Missing'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Workouts Card */}
        <div className="glass-card p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-500" />
              <h3 className="font-extrabold text-base">Recent Workouts</h3>
            </div>
            {history.length > 0 && (
              <button 
                onClick={() => setActiveTab('history')} 
                className="text-xs font-semibold text-emerald-500 hover:text-emerald-600 hover:underline"
              >
                View all logs
              </button>
            )}
          </div>
          
          {loading ? (
            <div className="h-48 flex items-center justify-center text-sm text-zinc-400">Loading recent data...</div>
          ) : history.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl gap-3 text-center p-4">
              <Dumbbell className="h-8 w-8 text-zinc-300 dark:text-zinc-700" />
              <p className="text-xs text-zinc-400 max-w-xs">
                No workouts logged yet. Go to the Exercise Predictor page to classify your first exercise!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {history.slice(0, 4).map((h) => (
                <div key={h.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm">{h.predicted_exercise}</h4>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>Model: <span className="font-semibold text-zinc-500 capitalize">{h.model_used.replace('_', ' ')}</span></span>
                      <span>•</span>
                      <span>Rating: <span className="font-semibold text-zinc-500">{h.rating}</span></span>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <span className={`status-badge text-[10px] ${
                      h.difficulty === 'Beginner' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      h.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {h.difficulty}
                    </span>
                    <p className="text-xs text-zinc-400">{new Date(h.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fitness Tip of the Day */}
      <div className="glass-card p-6 flex flex-col md:flex-row items-center gap-6">
        <div className="p-4 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 rounded-3xl">
          <Compass className="h-8 w-8 animate-spin-slow" />
        </div>
        <div className="space-y-1 flex-1">
          <h4 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-200">Coach's Pro Tip of the Day</h4>
          <p className="text-xs text-zinc-500 leading-relaxed">
            "Consistency is the true accelerator of muscular and cardiovascular performance. Prioritize perfect execution technique over heavy weights. Ensure your rest times are controlled using a stopwatch to keep cardiac load optimized."
          </p>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
