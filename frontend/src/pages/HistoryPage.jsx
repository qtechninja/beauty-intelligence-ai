import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Calendar, Trash2, ChevronLeft, ChevronRight, Droplets, Layers, Heart } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { ScoreRing } from '../components/ui/ScoreRing';
import { SectionLoader } from '../components/ui/LoadingSpinner';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';

const PAGE_SIZE = 9;

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function ScoreLabel({ score }) {
  if (score >= 85) return <span className="badge-success">Excellent</span>;
  if (score >= 70) return <span className="badge-primary">Good</span>;
  if (score >= 55) return <span className="badge-warning">Fair</span>;
  return <span className="badge-danger">Needs Care</span>;
}

function AnalysisModal({ analysis, onClose, onDelete }) {
  if (!analysis) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Analysis Detail</h2>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              <Calendar className="w-3.5 h-3.5" /> {formatDate(analysis.created_at)}
            </p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500">✕</button>
        </div>

        <div className="p-6 space-y-5">
          {analysis.image_url && (
            <img src={analysis.image_url} alt="Analysis" className="w-full h-52 object-cover rounded-xl border border-gray-100" onError={e => { e.target.style.display = 'none'; }} />
          )}

          <div className="flex gap-6 justify-center">
            <ScoreRing score={analysis.skin_score} label="Skin" color="primary" size="sm" />
            <ScoreRing score={analysis.hydration_score} label="Hydration" color="emerald" size="sm" />
            <ScoreRing score={analysis.texture_score} label="Texture" color="violet" size="sm" />
          </div>

          {analysis.skin_tone && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">Skin Tone</div>
                <div className="text-sm font-semibold">{analysis.skin_tone}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-xs text-gray-500 mb-1">Skin Type</div>
                <div className="text-sm font-semibold">{analysis.skin_type}</div>
              </div>
            </div>
          )}

          {analysis.overall_summary && (
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Summary</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{analysis.overall_summary}</p>
            </div>
          )}

          {(analysis.concerns || []).length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Concerns</h4>
              <div className="flex flex-wrap gap-1.5">
                {analysis.concerns.map(c => <span key={c} className="badge-warning capitalize">{c}</span>)}
              </div>
            </div>
          )}

          {(analysis.recommendations || []).length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Recommendations</h4>
              <div className="space-y-2">
                {analysis.recommendations.map((r, i) => (
                  <div key={i} className="text-sm flex gap-2">
                    <span className="text-primary-600 font-medium shrink-0">{r.category}:</span>
                    <span className="text-gray-700">{r.product}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => onDelete(analysis.id)}
            className="w-full btn-danger gap-2 mt-2"
          >
            <Trash2 className="w-4 h-4" /> Delete this analysis
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  function loadPage(p) {
    setLoading(true);
    api.get(`/analyses?limit=${PAGE_SIZE}&offset=${p * PAGE_SIZE}`)
      .then(res => { setData(res.data); setPage(p); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadPage(0); }, []);

  async function handleDelete(id) {
    try {
      await api.delete(`/analyses/${id}`);
      setSelected(null);
      addToast('Analysis deleted', 'success');
      loadPage(page);
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  if (loading && !data) return <SectionLoader message="Loading your history..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadPage(0)} />;

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analysis History</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} total {total === 1 ? 'analysis' : 'analyses'}</p>
        </div>
        <button onClick={() => navigate('/analyze')} className="btn-primary gap-2 self-start">
          <Camera className="w-4 h-4" /> New Analysis
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No analyses yet"
          message="Upload a photo to start tracking your skin health journey."
          action={{ label: 'Start first analysis', onClick: () => navigate('/analyze') }}
        />
      ) : (
        <>
          {loading && (
            <div className="flex justify-center py-4"><div className="animate-spin w-6 h-6 border-2 border-gray-200 border-t-primary-600 rounded-full" /></div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(a => (
              <div
                key={a.id}
                onClick={() => setSelected(a)}
                className="card hover:shadow-md transition-all duration-200 cursor-pointer hover:-translate-y-0.5"
              >
                <div className="h-44 bg-gray-100 rounded-t-xl overflow-hidden">
                  {a.image_url ? (
                    <img src={a.image_url} alt="Analysis" className="w-full h-full object-cover" onError={e => { e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg></div>'; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera className="w-10 h-10 text-gray-300" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <ScoreLabel score={a.skin_score} />
                    <span className="text-xs text-gray-400">{formatDate(a.created_at)}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { icon: Heart, value: a.skin_score, color: 'text-primary-600' },
                      { icon: Droplets, value: a.hydration_score, color: 'text-emerald-600' },
                      { icon: Layers, value: a.texture_score, color: 'text-violet-600' },
                    ].map(({ icon: Icon, value, color }, i) => (
                      <div key={i} className="text-center bg-gray-50 rounded-lg py-2">
                        <Icon className={`w-3.5 h-3.5 mx-auto mb-1 ${color}`} />
                        <div className={`text-sm font-bold ${color}`}>{value}</div>
                      </div>
                    ))}
                  </div>
                  {a.skin_tone && (
                    <div className="mt-3 text-xs text-gray-500">
                      {a.skin_tone} · {a.skin_type}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => loadPage(page - 1)}
                disabled={page === 0}
                className="btn-secondary p-2 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-gray-600 px-3">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => loadPage(page + 1)}
                disabled={page >= totalPages - 1}
                className="btn-secondary p-2 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      <AnalysisModal
        analysis={selected}
        onClose={() => setSelected(null)}
        onDelete={handleDelete}
      />
    </div>
  );
}
