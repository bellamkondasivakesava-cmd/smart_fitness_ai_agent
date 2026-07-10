import React, { useState, useEffect } from 'react';
import { api, PredictPayload, PredictResponseData } from '../services/api';
import { 
  BrainCircuit, 
  HelpCircle, 
  Flame, 
  Clock, 
  RotateCcw, 
  ShieldAlert, 
  Sparkles,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

export const Prediction: React.FC = () => {
  const [models, setModels] = useState<string[]>([]);
  const [featureColumns, setFeatureColumns] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [selectedModel, setSelectedModel] = useState<string>('random_forest');
  const [formData, setFormData] = useState<Record<string, any>>({
    Rating: 8.5,
    Desc: '',
    BodyPart: 'Shoulders',
    Equipment: 'Dumbbell',
    Type: 'Strength',
    Level: 'Beginner',
    RatingDesc: 'Excellent exercise'
  });

  // Prediction output state
  const [predictionResult, setPredictionResult] = useState<PredictResponseData | null>(null);

  useEffect(() => {
    const fetchModelDetails = async () => {
      try {
        const data = await api.getModels();
        setModels(data.models);
        setFeatureColumns(data.feature_columns);
        if (data.models.length > 0) {
          setSelectedModel(data.models[0]);
        }
      } catch (err: any) {
        setError('Failed to fetch machine learning model schemas from server. Make sure backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchModelDetails();
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setPredictionResult(null);

    // Validate Rating is a number
    if (isNaN(parseFloat(formData.Rating)) || parseFloat(formData.Rating) < 0 || parseFloat(formData.Rating) > 10) {
      setError("Rating must be a numeric value between 0.0 and 10.0.");
      setSubmitting(false);
      return;
    }

    try {
      const payload: PredictPayload = {
        model_name: selectedModel,
        Rating: parseFloat(formData.Rating),
        ...formData
      };
      
      const response = await api.predictExercise(payload);
      setPredictionResult(response);
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Inference execution failed. Please verify inputs.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      Rating: 8.5,
      Desc: '',
      BodyPart: 'Shoulders',
      Equipment: 'Dumbbell',
      Type: 'Strength',
      Level: 'Beginner',
      RatingDesc: 'Excellent exercise'
    });
    setPredictionResult(null);
    setError(null);
  };

  // Dropdown list configurations
  const descOptions = [
    { value: '', label: 'Select or write a description...' },
    { value: 'The cable seated row is a popular exercise to train the muscles of the upper back, including the lats (latissimus dorsi), traps, rhomboids, and rear deltoids, using a cable stack. It also targets the biceps to a lesser degree.', label: 'Seated Cable Row Description' },
    { value: 'The decline bar press sit-up is a weighted core exercise targeting the abdominal muscles, particularly the lower abs. It also challenges the shoulders and upper back.', label: 'Decline Sit-up Description' },
    { value: 'The dumbbell step-up is a great exercise for building lower-body strength and power. It targets all the same muscles as bodyweight step-ups, such as the quads, glutes, and hamstrings.', label: 'Dumbbell Step-up Description' },
    { value: 'The seated rear delt fly is an upper-body exercise that targets the real deltoid of the shoulder. By performing the movement seated, it eliminates momentum from the rest of the body.', label: 'Seated Rear Delt Fly Description' },
  ];

  const bodyParts = ['Shoulders', 'Middle Back', 'Quadriceps', 'Chest', 'Lats', 'Glutes', 'Abs'];
  const equipments = ['Dumbbell', 'Cable', 'Barbell', 'Bodyweight', 'Kettlebell', 'Machine'];
  const levels = ['Beginner', 'Intermediate', 'Advanced'];

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-4">
        <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-400 text-sm font-semibold">Synchronizing ML models...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 fade-in">
      
      {/* Input Form Column */}
      <div className="lg:col-span-6 space-y-6">
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 text-emerald-500 p-2.5 rounded-xl">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg">Predictor Console</h2>
              <p className="text-xs text-zinc-400">Classify exercise by selecting a model and workout properties.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Model Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Classification Model</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m.replace('_', ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic fields from feature_columns.pkl */}
            {featureColumns.map((col) => {
              if (col === 'Rating') {
                return (
                  <div key={col} className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Rating (0.0 - 10.0)</label>
                      <span className="text-xs font-bold text-emerald-500">{formData[col]} / 10.0</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="10.0"
                      step="0.1"
                      value={formData[col] ?? 8.5}
                      onChange={(e) => handleInputChange(col, parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                );
              }
              
              if (col === 'Desc') {
                return (
                  <div key={col} className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Description / Target Cues</label>
                    <select
                      value={formData[col]}
                      onChange={(e) => handleInputChange(col, e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      {descOptions.map((opt, i) => (
                        <option key={i} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <textarea
                      placeholder="Or enter custom exercise details manually..."
                      value={formData[col]}
                      onChange={(e) => handleInputChange(col, e.target.value)}
                      className="w-full px-4 py-3 h-20 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-sm text-zinc-700 dark:text-zinc-300 resize-none mt-2"
                    />
                  </div>
                );
              }

              if (col === 'BodyPart') {
                return (
                  <div key={col} className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Body Part</label>
                    <select
                      value={formData[col]}
                      onChange={(e) => handleInputChange(col, e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      {bodyParts.map((bp) => (
                        <option key={bp} value={bp}>{bp}</option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (col === 'Equipment') {
                return (
                  <div key={col} className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Equipment</label>
                    <select
                      value={formData[col]}
                      onChange={(e) => handleInputChange(col, e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-sm text-zinc-700 dark:text-zinc-300"
                    >
                      {equipments.map((eq) => (
                        <option key={eq} value={eq}>{eq}</option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (col === 'Level') {
                return (
                  <div key={col} className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Experience Level</label>
                    <div className="flex gap-2">
                      {levels.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleInputChange(col, lvl)}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all duration-150 ${
                            formData[col] === lvl 
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm' 
                              : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              // Default text input for dynamic columns like 'Type', 'RatingDesc'
              return (
                <div key={col} className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">{col}</label>
                  <input
                    type="text"
                    value={formData[col] ?? ''}
                    onChange={(e) => handleInputChange(col, e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 focus:border-brand-500 outline-none text-sm text-zinc-700 dark:text-zinc-300"
                    placeholder={`Enter ${col}...`}
                  />
                </div>
              );
            })}

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-xs font-semibold rounded-xl flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="btn-secondary flex-1"
                disabled={submitting}
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
              <button
                type="submit"
                className="btn-primary flex-[2]"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Calculating...
                  </>
                ) : (
                  <>
                    Predict Exercise <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      </div>

      {/* Prediction Output Column */}
      <div className="lg:col-span-6 flex flex-col justify-start">
        {!predictionResult && !submitting && (
          <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[400px]">
            <div className="h-16 w-16 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500">
              <BrainCircuit className="h-8 w-8 animate-bounce" />
            </div>
            <div className="space-y-1">
              <h3 className="font-extrabold text-zinc-800 dark:text-zinc-200">Awaiting Input Parameters</h3>
              <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
                Complete the dynamic input form on the left and submit to receive class predictions from our pre-trained AI agent.
              </p>
            </div>
          </div>
        )}

        {submitting && (
          <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[400px]">
            <div className="relative">
              <div className="h-14 w-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-emerald-500">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-zinc-700 dark:text-zinc-300">Processing Classifier Pipeline</h3>
              <p className="text-[11px] text-zinc-400 mt-1">Scaling rating values & matching one-hot categories...</p>
            </div>
          </div>
        )}

        {predictionResult && (
          <div className="space-y-6 fade-in">
            {/* Header Result Card */}
            <div className="glass-card p-6 bg-gradient-to-br from-white to-zinc-50/50 dark:from-zinc-900 dark:to-zinc-900/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 -translate-y-8 translate-x-8 h-32 w-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Classification Complete
                    </span>
                    {predictionResult.confidence !== null && predictionResult.confidence !== undefined && (
                      <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        Conf: {predictionResult.confidence.toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-black tracking-tight text-gradient">{predictionResult.exercise_name}</h3>
                  <p className="text-xs text-zinc-400">
                    Model: <span className="font-bold text-zinc-500 capitalize">{predictionResult.model_used.replace('_', ' ')}</span>
                  </p>
                </div>
                <span className={`status-badge text-[10px] ${
                  predictionResult.difficulty === 'Beginner' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  predictionResult.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {predictionResult.difficulty}
                </span>
              </div>

              {/* Main Description */}
              <p className="text-xs text-zinc-500 leading-relaxed mt-4 border-t border-zinc-100 dark:border-zinc-800/50 pt-4">
                {predictionResult.description}
              </p>
            </div>

            {/* Parameters Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="glass-card p-4 flex flex-col items-center justify-center text-center gap-1.5">
                <Flame className="h-5 w-5 text-orange-500" />
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Est. Calories</span>
                <span className="font-extrabold text-sm">{predictionResult.calories_burned} kcal</span>
              </div>
              <div className="glass-card p-4 flex flex-col items-center justify-center text-center gap-1.5">
                <Clock className="h-5 w-5 text-blue-500" />
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Duration</span>
                <span className="font-extrabold text-sm">{predictionResult.workout_duration} mins</span>
              </div>
              <div className="glass-card p-4 flex flex-col items-center justify-center text-center gap-1.5">
                <TrendingUp className="h-5 w-5 text-purple-500" />
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Rep Structure</span>
                <span className="font-extrabold text-sm">{predictionResult.recommended_sets}x{predictionResult.recommended_repetitions}</span>
              </div>
            </div>

            {/* Muscle Targets */}
            <div className="glass-card p-5 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Primary Muscles Targeted</h4>
              <div className="flex flex-wrap gap-2">
                {predictionResult.primary_muscles.map((muscle, idx) => (
                  <span key={idx} className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs px-3 py-1 rounded-lg font-medium">
                    {muscle}
                  </span>
                ))}
              </div>
            </div>

            {/* Safety Guidelines */}
            <div className="glass-card p-5 border-l-4 border-l-amber-500 space-y-3 bg-amber-50/20 dark:bg-amber-950/10">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <HelpCircle className="h-4.5 w-4.5" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Coach Safety Tips</h4>
              </div>
              <ul className="space-y-1.5 list-disc pl-4 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {predictionResult.safety_tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>

          </div>
        )}
      </div>

    </div>
  );
};
export default Prediction;
