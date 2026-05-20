'use client';

import { useEffect, useState } from 'react';
import { AdminLayout } from "~/app/admin/_components/admin-layout";

interface FeedbackEntry {
  id: string;
  rating: number;
  fit: 'yes' | 'partial' | 'no';
  tags: string[];
  comment: string;
  userName?: string;
  userEmail?: string;
  storeId: string;
  productId?: string;
  createdAt: string;
}

export default function FeedbackPage() {
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'yes' | 'partial' | 'no'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/feedback')
      .then((r) => r.json())
      .then((data) => {
        setEntries(data.entries ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = filter === 'all'
    ? entries
    : entries.filter((e) => e.fit === filter);

  const avgRating = entries.length
    ? (entries.reduce((a, e) => a + e.rating, 0) / entries.length).toFixed(1)
    : '—';

  const fitRate = entries.length
    ? Math.round((entries.filter((e) => e.fit === 'yes').length / entries.length) * 100)
    : 0;

  function stars(n: number) {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  function fitColor(fit: string) {
    if (fit === 'yes') return { bg: '#f0fdf4', color: '#15803d', border: '#16a34a' };
    if (fit === 'no') return { bg: '#fef2f2', color: '#b91c1c', border: '#dc2626' };
    return { bg: '#fffbeb', color: '#b45309', border: '#d97706' };
  }

  function timeAgo(ts: string) {
    const diff = (Date.now() - new Date(ts).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
    return `${Math.round(diff / 86400)}d ago`;
  }

  return (
    <AdminLayout>
    <div style={{ maxWidth: '1220px', margin: '0 auto', fontFamily: 'inter' }}>

      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>Feedback</h1>
        <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0' }}>
          Widget fit feedback from shoppers
        </p>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total responses', value: entries.length },
          { label: 'Avg rating', value: `${avgRating} / 5` },
          { label: 'Fit accuracy', value: `${fitRate}%` },
        ].map((m) => (
          <div key={m.label} style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '14px 16px' }}>
            <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>{m.label}</div>
            <div style={{ fontSize: '22px', fontWeight: 600 }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '1rem' }}>
        {(['all', 'yes', 'partial', 'no'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '5px 14px',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: filter === f ? '#2563eb' : '#e5e7eb',
              background: filter === f ? '#eff6ff' : '#f9fafb',
              color: filter === f ? '#1d4ed8' : '#6b7280',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: filter === f ? 500 : 400,
            }}
          >
            {f === 'all' ? 'All' : f === 'yes' ? 'Fit: yes' : f === 'partial' ? 'Fit: partial' : 'Fit: no'}
          </button>
        ))}
      </div>

      {/* Entries */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af', fontSize: '13px' }}>
          Loading…
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af', fontSize: '13px' }}>
          No feedback entries yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((entry, i) => {
            const fc = fitColor(entry.fit);
            return (
              <div key={entry.id ?? i} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <div style={{ color: '#f59e0b', fontSize: '16px', letterSpacing: '2px' }}>{stars(entry.rating)}</div>
                    <div style={{ marginTop: '6px' }}>
                      <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', background: fc.bg, color: fc.color, border: `1px solid ${fc.border}` }}>
                        {entry.fit === 'yes' ? '✓ Fit perfectly' : entry.fit === 'no' ? '✗ Did not fit' : '~ Partially fit'}
                      </span>
                    </div>
                  </div>
                  <div style={{ fontSize: '11px', color: '#9ca3af', textAlign: 'right' }}>
                    <div>{timeAgo(entry.createdAt)}</div>
                    {entry.userName && (
    <div style={{ marginTop: '2px', fontWeight: 500, color: '#6b7280' }}>
      {entry.userName}
    </div>
  )}
  {entry.userEmail && (
    <div style={{ marginTop: '1px' }}>{entry.userEmail}</div>
  )}
                    {entry.productId && <div style={{ marginTop: '2px' }}>Item: {entry.productId}</div>}
                  </div>
                </div>

                {entry.tags?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                    {entry.tags.map((t) => (
                      <span key={t} style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', background: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb' }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {entry.comment && (
                  <div style={{ fontSize: '12px', color: '#6b7280', borderLeft: '2px solid #e5e7eb', paddingLeft: '10px', lineHeight: 1.5 }}>
                    {entry.comment}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
    </AdminLayout>
  );
}