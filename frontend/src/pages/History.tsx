import React, { useState, useEffect } from 'react';
import { api, HistoryRecord } from '../services/api';
import { 
  Search, 
  Trash2, 
  Download, 
  Calendar, 
  AlertCircle
} from 'lucide-react';

export const History: React.FC = () => {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('');
  const [showConfirmDelete, setShowConfirmDelete] = useState<boolean>(false);
  const [models, setModels] = useState<string[]>([]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getHistory({
        search: search || undefined,
        model_name: selectedModel || undefined,
        difficulty: selectedDifficulty || undefined
      });
      setHistory(data);
    } catch (error) {
      console.error("Failed to fetch history logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [selectedModel, selectedDifficulty]);

  useEffect(() => {
    // Fetch unique models list for dropdown filter
    const fetchModels = async () => {
      try {
        const data = await api.getModels();
        setModels(data.models);
      } catch (error) {
        console.error(error);
      }
    };
    fetchModels();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleClearHistory = async () => {
    try {
      await api.clearHistory();
      setHistory([]);
      setShowConfirmDelete(false);
    } catch (error) {
      console.error("Failed to clear history database:", error);
    }
  };

  const handleExportCSV = () => {
    if (history.length === 0) return;
    
    // Define headers
    const headers = [
      'ID', 
      'Timestamp', 
      'Model Used', 
      'Rating', 
      'Predicted Exercise', 
      'Confidence %', 
      'Calories Burned', 
      'Duration Mins', 
      'Difficulty',
      'Input Desc',
      'Input BodyPart',
      'Input Equipment'
    ];
    
    // Map records to rows
    const rows = history.map(h => [
      h.id,
      new Date(h.timestamp).toISOString(),
      h.model_used,
      h.rating,
      h.predicted_exercise,
      h.confidence !== null && h.confidence !== undefined ? h.confidence.toFixed(2) : 'N/A',
      h.calories_burned,
      h.duration_minutes,
      h.difficulty,
      `"${(h.desc || '').replace(/"/g, '""')}"`,
      h.body_part || '',
      h.equipment || ''
    ]);
    
    // Construct CSV String
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      
    // Create download element
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `workout_history_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 fade-in">
      
      {/* Header View */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Workout Logs & History</h2>
          <p className="text-xs text-zinc-400">View, search, filter, and export your classified exercises logs.</p>
        </div>
        
        {history.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="btn-secondary py-2 px-4 text-xs font-bold"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button
              onClick={() => setShowConfirmDelete(true)}
              className="bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all duration-150 flex items-center gap-2 active:scale-98"
            >
              <Trash2 className="h-4 w-4" /> Clear Logs
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Console */}
      <div className="glass-card p-5">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search bar */}
          <div className="md:col-span-5 relative">
            <input
              type="text"
              placeholder="Search by exercise or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-xs text-zinc-700 dark:text-zinc-300"
            />
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
          </div>

          {/* Model Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-xs text-zinc-700 dark:text-zinc-300 font-semibold"
            >
              <option value="">All ML Models</option>
              {models.map(m => (
                <option key={m} value={m}>{m.replace('_', ' ').toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-xs text-zinc-700 dark:text-zinc-300 font-semibold"
            >
              <option value="">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Search Action Button */}
          <div className="md:col-span-1">
            <button
              type="submit"
              className="btn-primary w-full py-2.5 px-3 h-full"
            >
              Go
            </button>
          </div>
        </form>
      </div>

      {/* Main Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-zinc-400 text-xs font-semibold">Filtering logs...</span>
          </div>
        ) : history.length === 0 ? (
          <div className="py-16 text-center flex flex-col items-center justify-center gap-3">
            <AlertCircle className="h-10 w-10 text-zinc-300 dark:text-zinc-700" />
            <div>
              <h3 className="font-extrabold text-sm text-zinc-800 dark:text-zinc-200">No workout logs found</h3>
              <p className="text-[11px] text-zinc-400 max-w-xs mt-1 mx-auto leading-relaxed">
                Try modifying your search query or submit predictions to capture classified gym sessions in the database.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-100/50 dark:bg-zinc-800/40 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider font-bold">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Model</th>
                  <th className="px-6 py-4">Predicted Exercise</th>
                  <th className="px-6 py-4">Confidence</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4">Est. Burn</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50">
                {history.map((record) => (
                  <tr 
                    key={record.id}
                    className="hover:bg-zinc-100/30 dark:hover:bg-zinc-800/20 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-zinc-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(record.timestamp).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold capitalize text-zinc-600 dark:text-zinc-400">
                      {record.model_used.replace('_', ' ')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-extrabold text-zinc-900 dark:text-white">
                      {record.predicted_exercise}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {record.confidence !== null && record.confidence !== undefined ? (
                        <span className="text-blue-500">{record.confidence.toFixed(1)}%</span>
                      ) : (
                        <span className="text-zinc-400">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold">
                      {record.rating.toFixed(1)} <span className="text-zinc-400 text-[10px]">/10</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-orange-500 font-bold">
                      {record.calories_burned} kcal
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold">
                      {record.duration_minutes} mins
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`status-badge text-[10px] ${
                        record.difficulty === 'Beginner' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        record.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {record.difficulty}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showConfirmDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 fade-in">
            <h3 className="text-lg font-black text-red-500">Delete Workout Logs</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Are you sure you want to permanently clear all predictions and workout history from the local database? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowConfirmDelete(false)}
                className="btn-secondary py-2.5 px-4 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleClearHistory}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 px-5 rounded-xl text-xs transition-colors duration-150"
              >
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default History;
