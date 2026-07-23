import { useState, useEffect } from 'react';
import { GitCompare, Camera, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { ScoreRing } from '../components/ui/ScoreRing';
import { SectionLoader } from '../components/ui/LoadingSpinner';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';
import { useNavigate } from 'react-router-dom';

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function DeltaBadge({ delta }) {
  if (delta > 0) return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
      <TrendingUp className="w-3 h-3" /> +{delta}
    </span>
  );
  if (delta < 0) return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
      <TrendingDown className="w-3 h-3" /> {delta}
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
      <Minus className="w-3 h-3" /> 0
    </span>
  );
}

function AnalysisSelector({ label, analyses, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value || null)}
        className="input-field"
      >
        <option value="">Select analysis...</option>
        {analyses.map(a => (
          <option key={a.id} value={a.id}>
            {formatDate(a.created_at)} — Score {a.skin_score}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ComparePage() {
  const [analyses, setAnalyses] = useState([]);
  const [loadingAnalyses, setLoadingAnalyses] = useState(true);
  const [error, setError] = useState(null);
  const [beforeId, setBeforeId] = useState(null);
  const [afterId, setAfterId] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [result, setResult] = useState(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/analyses?limit=50')
      .then(res => {
        const items = res.data.items || [];
        setAnalyses(items);
        if (items.length >= 2) {
          setBeforeId(String(items[items.length - 1].id));
          setAfterId(String(items[0].id));
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoadingAnalyses(false));
  }, []);

  async function runCompare() {
    if (!beforeId || !afterId) { addToast('Please select both analyses', 'error'); return; }
    if (beforeId === afterId) { addToast('Cannot compare an analysis with itself', 'error'); return; }
    setComparing(true);
    setResult(null);
    try {
      const res = await api.post('/compare', { beforeId: parseInt(beforeId), afterId: parseInt(afterId) });
      setResult(res.data);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setComparing(false);
    }
  }

  if (loadingAnalyses) return <SectionLoader message="Loading analyses..." />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  if (analyses.length < 2) return (
    <EmptyState
      icon={GitCompare}
      title="Need more analyses to compare"
      message="You need at least 2 analyses to create a comparison. Start by analyzing your skin a couple of times."
      action={{ label: 'Start an analysis', onClick: () => navigate('/analyze') }}
    />
  );

  const beforeAnalysis = result?.beforeAnalysis;
  const afterAnalysis = result?.afterAnalysis;
  const delta = result?.comparison?.score_delta;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Before & After Compare</h1>
        <p className="text-sm text-gray-500 mt-1">Select two analyses to see how your skin has improved</p>
      </div>

      {/* Selector */}
      <div className="card card-body">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Choose analyses to compare</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <AnalysisSelector
            label="Before (earlier)"
            analyses={analyses}
            value={beforeId}
            onChange={setBeforeId}
          />
          <AnalysisSelector
            label="After (more recent)"
            analyses={analyses}
            value={afterId}
            onChange={setAfterId}
          />
        </div>
        <button
          onClick={runCompare}
          disabled={comparing || !beforeId || !afterId}
          className="btn-primary gap-2 disabled:opacity-50"
        >
          {comparing ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Comparing...</>
          ) : (
            <><GitCompare className="w-4 h-4" /> Compare Now</>
          )}
        </button>
      </div>

      {/* Results */}
      {result && beforeAnalysis && afterAnalysis && (
        <div className="space-y-6">
          {/* Score Delta Summary */}
          <div className="card card-body bg-gradient-to-r from-primary-50 to-violet-50 border-primary-100">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Score Changes</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Skin Score', delta: delta?.skin_score, before: beforeAnalysis.skin_score, after: afterAnalysis.skin_score },
                { label: 'Hydration', delta: delta?.hydration_score, before: beforeAnalysis.hydration_score, after: afterAnalysis.hydration_score },
                { label: 'Texture', delta: delta?.texture_score, before: beforeAnalysis.texture_score, after: afterAnalysis.texture_score },
              ].map(({ label, delta: d, before, after }) => (
                <div key={label} className="text-center">
                  <div className="text-xs text-gray-500 mb-2">{label}</div>
                  <div className="text-sm text-gray-500 mb-1">{before} → {after}</div>
                  <DeltaBadge delta={d} />
                </div>
              ))}
            </div>
          </div>

          {/* Side by Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: 'BEFORE', analysis: beforeAnalysis, colors: { primary: 'rose', emerald: 'amber', violet: 'rose' } },
              { label: 'AFTER', analysis: afterAnalysis, colors: { primary: 'primary', emerald: 'emerald', violet: 'violet' } },
            ].map(({ label, analysis, colors }) => (
              <div key={label} className="card overflow-hidden">
                <div className={`px-4 py-2 text-xs font-bold tracking-widest ${label === 'BEFORE' ? 'bg-gray-100 text-gray-600' : 'bg-primary-600 text-white'}`}>
                  {label}
                </div>
                {analysis.image_url && (
                  <img
                    src={analysis.image_url}
                    alt={label}
                    className="w-full h-52 object-cover"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                )}
                <div className="card-body space-y-4">
                  <div className="text-xs text-gray-500">{formatDate(analysis.created_at)}</div>

                  <div className="flex gap-4 justify-center">
                    <ScoreRing score={analysis.skin_score} label="Skin" color={label === 'AFTER' ? 'primary' : 'amber'} size="sm" />
                    <ScoreRing score={analysis.hydration_score} label="Hydration" color={label === 'AFTER' ? 'emerald' : 'amber'} size="sm" />
                    <ScoreRing score={analysis.texture_score} label="Texture" color={label === 'AFTER' ? 'violet' : 'amber'} size="sm" />
                  </div>

                  {analysis.skin_tone && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Tone:</span> {analysis.skin_tone}
                    </div>
                  )}

                  {(analysis.concerns || []).length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-gray-500 mb-1.5">Concerns</div>
                      <div className="flex flex-wrap gap-1">
                        {analysis.concerns.slice(0, 3).map(c => (
                          <span key={c} className="badge-warning text-xs capitalize">{c}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.overall_summary && (
                    <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">{analysis.overall_summary}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Improvement summary */}
          {delta && (
            <div className="card card-body">
              <h3 className="text-base font-semibold text-gray-900 mb-3">
                {(delta.skin_score + delta.hydration_score + delta.texture_score) > 0
                  ? '🎉 Great progress!'
                  : '📊 Progress overview'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Overall Skin Score', delta: delta.skin_score },
                  { label: 'Hydration Level', delta: delta.hydration_score },
                  { label: 'Texture Quality', delta: delta.texture_score },
                ].map(({ label, delta: d }) => (
                  <div key={label} className={`p-4 rounded-xl border ${d > 0 ? 'bg-emerald-50 border-emerald-200' : d < 0 ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="text-xs font-medium text-gray-600 mb-2">{label}</div>
                    <div className={`text-2xl font-bold ${d > 0 ? 'text-emerald-600' : d < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                      {d > 0 ? '+' : ''}{d}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {d > 0 ? 'improvement' : d < 0 ? 'decline' : 'no change'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={() => { setResult(null); }} className="btn-secondary gap-2">
            <RefreshCw className="w-4 h-4" /> Compare different analyses
          </button>
        </div>
      )}
    </div>
  );
}
