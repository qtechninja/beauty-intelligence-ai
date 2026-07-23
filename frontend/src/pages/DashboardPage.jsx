import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, ArrowRight, TrendingUp, Calendar, Droplets, Layers, Heart } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ScoreRing } from '../components/ui/ScoreRing';
import { SectionLoader } from '../components/ui/LoadingSpinner';
import { ErrorState, EmptyState } from '../components/ui/EmptyState';

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function ScoreLabel({ score }) {
  if (score >= 85) return <span className="badge-success">Excellent</span>;
  if (score >= 70) return <span className="badge-primary">Good</span>;
  if (score >= 55) return <span className="badge-warning">Fair</span>;
  return <span className="badge-danger">Needs Care</span>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/analyses?limit=5')
      .then(res => setData(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SectionLoader message="Loading your dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  const latest = data?.items?.[0];
  const recent = data?.items?.slice(1, 4) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {latest ? `Last analysis on ${formatDate(latest.created_at)}` : 'Start your first skin analysis'}
          </p>
        </div>
        <Link to="/analyze" className="btn-primary gap-2 self-start">
          <Camera className="w-4 h-4" /> New Analysis
        </Link>
      </div>

      {!latest ? (
        <EmptyState
          icon={Camera}
          title="No analyses yet"
          message="Upload your first photo to get a complete skin health report with personalized recommendations."
          action={{ label: 'Start first analysis', onClick: () => navigate('/analyze') }}
        />
      ) : (
        <>
          {/* Latest Analysis Card */}
          <div className="card card-body">
            <div className="flex flex-col sm:flex-row sm:items-start gap-6">
              {latest.image_url && (
                <img
                  src={latest.image_url}
                  alt="Latest analysis"
                  className="w-full sm:w-36 h-36 object-cover rounded-xl border border-gray-100 shrink-0"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Latest Analysis</h2>
                  <ScoreLabel score={latest.skin_score} />
                  <span className="text-xs text-gray-400">{formatDate(latest.created_at)}</span>
                </div>

                <div className="flex flex-wrap gap-8 justify-center sm:justify-start mb-6">
                  <ScoreRing score={latest.skin_score} label="Skin Score" color="primary" size="md" />
                  <ScoreRing score={latest.hydration_score} label="Hydration" color="emerald" size="md" />
                  <ScoreRing score={latest.texture_score} label="Texture" color="violet" size="md" />
                </div>

                {latest.overall_summary && (
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 mb-4">
                    {latest.overall_summary}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {(latest.concerns || []).slice(0, 3).map(c => (
                    <span key={c} className="badge-warning capitalize">{c}</span>
                  ))}
                  {(latest.strengths || []).slice(0, 2).map(s => (
                    <span key={s} className="badge-success capitalize">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Metrics Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Skin Score', value: latest.skin_score, icon: Heart, color: 'text-primary-600 bg-primary-50' },
              { label: 'Hydration', value: latest.hydration_score, icon: Droplets, color: 'text-emerald-600 bg-emerald-50' },
              { label: 'Texture', value: latest.texture_score, icon: Layers, color: 'text-violet-600 bg-violet-50' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card card-body flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{value}<span className="text-sm font-normal text-gray-500">/100</span></div>
                  <div className="text-sm text-gray-500">{label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Recommendations */}
          {latest.recommendations?.length > 0 && (
            <div className="card card-body">
              <h3 className="text-base font-semibold text-gray-900 mb-4">AI Recommendations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {latest.recommendations.slice(0, 3).map((rec, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-4">
                    <div className="text-xs font-medium text-primary-600 uppercase tracking-wide mb-1">{rec.category}</div>
                    <div className="text-sm font-semibold text-gray-900 mb-1">{rec.product}</div>
                    <div className="text-xs text-gray-500">{rec.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Analyses */}
          {recent.length > 0 && (
            <div className="card card-body">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-gray-900">Recent Analyses</h3>
                <Link to="/history" className="flex items-center gap-1 text-sm text-primary-600 hover:underline font-medium">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="space-y-3">
                {recent.map(a => (
                  <div key={a.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    {a.image_url ? (
                      <img src={a.image_url} alt="" className="w-12 h-12 rounded-lg object-cover border border-gray-100" onError={e => { e.target.style.display = 'none'; }} />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Camera className="w-5 h-5 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">Score {a.skin_score}</span>
                        <ScoreLabel score={a.skin_score} />
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                        <Calendar className="w-3 h-3" /> {formatDate(a.created_at)}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="text-xs text-gray-400">Hydration</div>
                        <div className="text-sm font-semibold text-emerald-600">{a.hydration_score}</div>
                      </div>
                      <div className="text-right hidden sm:block">
                        <div className="text-xs text-gray-400">Texture</div>
                        <div className="text-sm font-semibold text-violet-600">{a.texture_score}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { to: '/analyze', icon: Camera, label: 'New Analysis', desc: 'Upload a new photo for analysis', color: 'bg-primary-600 hover:bg-primary-700 text-white' },
              { to: '/history', icon: TrendingUp, label: 'View History', desc: `${data.total} analyses recorded`, color: 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-200' },
              { to: '/compare', icon: ArrowRight, label: 'Compare Results', desc: 'See your before & after', color: 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-200' },
            ].map(({ to, icon: Icon, label, desc, color }) => (
              <Link key={to} to={to} className={`${color} rounded-xl p-5 flex items-start gap-3 transition-colors shadow-sm`}>
                <Icon className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-sm">{label}</div>
                  <div className={`text-xs mt-0.5 ${color.includes('white') ? 'text-gray-500' : 'opacity-80'}`}>{desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
