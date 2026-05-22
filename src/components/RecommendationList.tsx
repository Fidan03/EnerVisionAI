import React from 'react';
import { Recommendation } from '../types';
import { Sparkles, ArrowRight, CornerDownRight, CheckCircle, Flame, AlertCircle, HelpCircle } from 'lucide-react';

interface RecommendationListProps {
  recommendations: Recommendation[];
  isLoading: boolean;
  geminiUsed: boolean;
}

export default function RecommendationList({ recommendations, isLoading, geminiUsed }: RecommendationListProps) {
  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'High':
        return 'bg-rose-50 text-rose-700 border border-rose-150';
      case 'Medium':
        return 'bg-amber-50 text-amber-800 border border-amber-150';
      default:
        return 'bg-emerald-50 text-emerald-850 border border-emerald-150';
    }
  };

  const getDifficultyBadge = (d: string) => {
    switch (d) {
      case 'Hard':
        return 'bg-slate-100 text-rose-900 border border-rose-200/30';
      case 'Medium':
        return 'bg-slate-100 text-amber-900 border border-amber-200/30';
      default:
        return 'bg-slate-100 text-emerald-900 border border-emerald-200/30';
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm text-slate-850 h-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-tight text-slate-900">Dynamic AI HVAC Action Matrix</h3>
            <p className="text-xs text-slate-500">Targeted thermomechanical & scheduling initiatives</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
            geminiUsed 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'bg-amber-50 text-amber-750 border border-amber-200'
          }`}>
            {geminiUsed ? '● Gemini 3.5 Active' : '● Climate Heuristics Active'}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="w-8 h-8 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-medium">Re-calculating thermodynamic models...</p>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-sm text-slate-555">No active recommendations. Select or submit a building profile above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec, index) => (
            <div 
              key={index} 
              className="bg-slate-50/50 hover:bg-white border border-slate-150 hover:border-slate-300 rounded-xl p-4.5 transition-all shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${getPriorityBadge(rec.priority)}`}>
                      {rec.priority} Priority
                    </span>
                    <span className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded ${getDifficultyBadge(rec.difficulty)}`}>
                      {rec.difficulty} Install
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 tracking-wide mt-1.5">{rec.title}</h4>
                </div>
                
                <div className="text-right sm:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg self-start">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold leading-none">Est Monthly Save</span>
                  <span className="text-base sm:text-lg font-extrabold text-emerald-600 font-mono leading-none mt-1 inline-block">
                    +${rec.estimatedMonthlySaving.toLocaleString()}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">{rec.description}</p>
              
              <div className="bg-white border border-slate-200/60 p-2.5 rounded-lg flex items-start space-x-2">
                <CornerDownRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                <p className="text-[10.5px] text-slate-600 leading-normal">
                  <strong className="text-slate-800">Engineering Diagnostic:</strong> {rec.reason}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

