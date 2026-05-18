/**
 * components/smart/SmartPricingWidget.jsx
 * Smart Price Suggestion tool for the vendor product creation form.
 * Calls /api/pricing/suggest and displays results with a confidence gauge.
 */

import React, { useState } from 'react';
import { Sparkles, TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import api, { formatPrice } from '../../utils/api';

const TREND_OPTIONS = [
  { value: 'rising',  label: 'Rising ↑', icon: <TrendingUp size={14} /> },
  { value: 'stable',  label: 'Stable →', icon: <Minus size={14} /> },
  { value: 'falling', label: 'Falling ↓', icon: <TrendingDown size={14} /> },
];

export default function SmartPricingWidget({ category, onApply }) {
  const [form, setForm]       = useState({ costPrice: '', competitorPrice: '', trendSignal: 'stable', currentStock: '' });
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSuggest = async () => {
    if (!form.costPrice) { setError('Please enter your cost price to get an accurate suggestion.'); return; }
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/pricing/suggest', {
        category,
        costPrice       : parseFloat(form.costPrice),
        competitorPrice : form.competitorPrice ? parseFloat(form.competitorPrice) : undefined,
        trendSignal     : form.trendSignal,
        currentStock    : form.currentStock ? parseInt(form.currentStock) : undefined,
      });
      setResult(data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get price suggestion.');
    } finally {
      setLoading(false);
    }
  };

  const confidence = result ? Math.round(result.confidenceScore * 100) : 0;

  return (
    <div style={{
      border: '1.5px solid var(--primary)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      background: 'white',
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary), #1a5dc8)',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        color: 'white',
      }}>
        <Sparkles size={18} />
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15 }}>AI Price Suggester</div>
          <div style={{ fontSize: 11, opacity: 0.85 }}>Get data-driven pricing for maximum sales</div>
        </div>
      </div>

      <div style={{ padding: 16 }}>
        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div className="form-group">
            <label className="form-label">Your Cost Price (₹) *</label>
            <input
              className="form-input"
              type="number"
              placeholder="e.g. 500"
              value={form.costPrice}
              onChange={(e) => handleChange('costPrice', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Competitor Price (₹)</label>
            <input
              className="form-input"
              type="number"
              placeholder="Optional"
              value={form.competitorPrice}
              onChange={(e) => handleChange('competitorPrice', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Market Trend</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {TREND_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleChange('trendSignal', opt.value)}
                  style={{
                    flex: 1, padding: '7px 4px', borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid',
                    borderColor: form.trendSignal === opt.value ? 'var(--primary)' : 'var(--border)',
                    background: form.trendSignal === opt.value ? 'var(--primary-light)' : 'transparent',
                    color: form.trendSignal === opt.value ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: 700, fontSize: 11, fontFamily: 'var(--font-display)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', gap: 3, transition: 'all 0.15s',
                  }}
                >
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Current Stock</label>
            <input
              className="form-input"
              type="number"
              placeholder="Optional"
              value={form.currentStock}
              onChange={(e) => handleChange('currentStock', e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div style={{ background: '#ffebee', color: 'var(--error)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', fontSize: 13, marginBottom: 12 }}>
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleSuggest}
          disabled={loading}
          className="btn btn-primary"
          style={{ width: '100%' }}
        >
          <Sparkles size={15} />
          {loading ? 'Analysing market data…' : 'Get AI Price Suggestion'}
        </button>

        {/* Results */}
        {result && (
          <div style={{ marginTop: 16, animation: 'fadeInUp 0.3s ease' }}>
            <div style={{ background: 'var(--bg-page)', borderRadius: 'var(--radius-md)', padding: 16 }}>

              {/* Main suggestion */}
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>RECOMMENDED PRICE</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 32, color: 'var(--success)' }}>
                  {formatPrice(result.suggestedPrice)}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  Range: {formatPrice(result.priceRange.low)} – {formatPrice(result.priceRange.high)}
                </div>
              </div>

              {/* Confidence gauge */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Confidence</span>
                  <span style={{ color: confidence >= 70 ? 'var(--success)' : confidence >= 50 ? 'var(--warning)' : 'var(--error)' }}>
                    {confidence}%
                  </span>
                </div>
                <div style={{ height: 8, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 99, transition: 'width 0.8s ease',
                    width: `${confidence}%`,
                    background: confidence >= 70 ? 'var(--success)' : confidence >= 50 ? 'var(--warning)' : 'var(--error)',
                  }} />
                </div>
              </div>

              {/* Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                {[
                  { label: 'After Cost Margin', val: formatPrice(result.breakdown.basePriceFromCost) },
                  { label: 'After Demand Index', val: formatPrice(result.breakdown.afterDemand) },
                  { label: 'After Seasonal Adj.', val: formatPrice(result.breakdown.afterSeasonal) },
                  { label: 'Final (Psychological)', val: formatPrice(result.breakdown.finalSuggestion), highlight: true },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      background: row.highlight ? 'var(--primary-light)' : 'white',
                      border: `1px solid ${row.highlight ? 'var(--primary)' : 'var(--border-light)'}`,
                      borderRadius: 'var(--radius-sm)',
                      padding: '8px 10px',
                    }}
                  >
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 2 }}>{row.label}</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: row.highlight ? 'var(--primary)' : 'var(--text-primary)' }}>
                      {row.val}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => onApply && onApply(result.suggestedPrice)}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Apply This Price
                </button>
                <button
                  type="button"
                  onClick={() => onApply && onApply(result.priceRange.low)}
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                >
                  Apply Low ({formatPrice(result.priceRange.low)})
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
