"use client";

import { useEffect, useState } from 'react';
import { AIInsightCard } from './ai-insight-card';
import { AIOutput } from '@/lib/ai/schema';
import { Loader2 } from 'lucide-react';

export function AIInsightWrapper() {
  const [insight, setInsight] = useState<AIOutput | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchInsight() {
      try {
        const res = await fetch('/api/ai/insight');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setInsight(data);
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchInsight();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <p className="text-gray-500 text-sm">Generating personalized health intelligence...</p>
      </div>
    );
  }

  if (error || !insight) {
    return (
      <div className="p-4 bg-red-50 text-red-500 rounded-xl text-center text-sm">
        Unable to load AI Health Intelligence at this time.
      </div>
    );
  }

  return <AIInsightCard insight={insight} />;
}
