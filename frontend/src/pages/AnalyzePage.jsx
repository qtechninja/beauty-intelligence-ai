import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, Camera, Sparkles, CheckCircle, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { ScoreRing } from '../components/ui/ScoreRing';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const TIPS = [
  'Use natural daylight or bright, even indoor lighting',
  'Face the camera directly with a neutral expression',
  'Remove heavy makeup for the most accurate analysis',
  'Keep the background simple and uncluttered',
];

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AnalyzePage() {
  const [preview, setPreview] = useState(null);
  const [imageData, setImageData] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  async function handleFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { addToast('Please upload an image file', 'error'); return; }
    if (file.size > 10 * 1024 * 1024) { addToast('Image must be under 10MB', 'error'); return; }
    const data = await readFileAsDataURL(file);
    setPreview(data);
    setImageData(data);
    setResult(null);
  }

  const onDrop = useCallback(async (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    await handleFile(file);
  }, []);

  async function analyze() {
    if (!imageData) return;
    setLoading(true);
    try {
      const res = await api.post('/analyze', { imageData });
      setResult(res.data);
      addToast('Analysis complete!', 'success');
    } catch (err) {
      addToast(err.message || 'Analysis failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">New Skin Analysis</h1>
        <p className="text-sm text-gray-500 mt-1">Upload a clear photo to receive your personalized beauty report</p>
      </div>

      {!result ? (
        <>
          {/* Upload Area */}
          <div className="card card-body">
            {!preview ? (
              <div
                onDrop={onDrop}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors duration-150 ${
                  dragging ? 'border-primary-400 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-7 h-7 text-primary-600" />
                </div>
                <p className="text-base font-semibold text-gray-900 mb-1">Drop your photo here</p>
                <p className="text-sm text-gray-500 mb-4">or click to browse files</p>
                <div className="inline-flex items-center gap-2 btn-secondary text-xs">
                  <Camera className="w-3.5 h-3.5" /> Choose photo
                </div>
                <p className="text-xs text-gray-400 mt-3">JPG, PNG, WEBP up to 10MB</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => handleFile(e.target.files[0])}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <img src={preview} alt="Preview" className="w-full max-h-80 object-contain rounded-xl border border-gray-100 bg-gray-50" />
                  <button
                    onClick={() => { setPreview(null); setImageData(null); }}
                    className="absolute top-3 right-3 w-8 h-8 bg-gray-900/70 hover:bg-gray-900 text-white rounded-full flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={analyze}
                    disabled={loading}
                    className="btn-primary flex-1 gap-2 py-3"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Analyzing your skin...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Analyze My Skin
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => { setPreview(null); setImageData(null); }}
                    className="btn-secondary"
                  >
                    Change photo
                  </button>
                </div>
                {loading && (
                  <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-sm text-primary-700">
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      <span>AI is analyzing your skin — this takes a few seconds...</span>
                    </div>
                    <div className="mt-2 w-full bg-primary-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-primary-500 h-1.5 rounded-full animate-pulse w-2/3" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="card card-body">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Camera className="w-4 h-4 text-primary-600" /> Tips for best results
            </h3>
            <ul className="space-y-2">
              {TIPS.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        /* Results View */
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-emerald-600 font-semibold">
            <CheckCircle className="w-5 h-5" />
            Analysis complete!
          </div>

          {/* Score Rings */}
          <div className="card card-body">
            <h2 className="text-base font-semibold text-gray-900 mb-6">Your Skin Scores</h2>
            <div className="flex flex-wrap gap-10 justify-center">
              <ScoreRing score={result.skin_score} label="Overall Skin Score" color="primary" size="lg" />
              <ScoreRing score={result.hydration_score} label="Hydration" color="emerald" size="lg" />
              <ScoreRing score={result.texture_score} label="Texture" color="violet" size="lg" />
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card card-body">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Skin Profile</h3>
              <div className="space-y-2">
                {[
                  { label: 'Skin Tone', value: result.skin_tone },
                  { label: 'Skin Type', value: result.skin_type },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-medium text-gray-900">{value || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card card-body">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Findings</h3>
              <div className="flex flex-wrap gap-1.5">
                {(result.concerns || []).map(c => (
                  <span key={c} className="badge-warning capitalize text-xs">{c}</span>
                ))}
                {(result.strengths || []).map(s => (
                  <span key={s} className="badge-success capitalize text-xs">{s}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          {result.overall_summary && (
            <div className="card card-body">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">AI Summary</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{result.overall_summary}</p>
              {(result.next_steps || []).length > 0 && (
                <div className="mt-4 space-y-2">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Next Steps</h4>
                  {result.next_steps.map((step, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold">{i + 1}</span>
                      {step}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Recommendations */}
          {(result.recommendations || []).length > 0 && (
            <div className="card card-body">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Product Recommendations</h3>
              <div className="space-y-3">
                {result.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-primary-600 uppercase">{rec.category}</div>
                      <div className="text-sm font-semibold text-gray-900">{rec.product}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{rec.reason}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={() => { setResult(null); setPreview(null); setImageData(null); }} className="btn-secondary flex-1">
              Analyze another photo
            </button>
            <button onClick={() => navigate('/history')} className="btn-primary flex-1">
              View history
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
