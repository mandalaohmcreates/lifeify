import { requireUser } from "@/lib/auth";
import { getUserGamificationData } from "@/lib/actions/gamification";
import Link from "next/link";
import { ArrowLeft, Flame, Award, Zap, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "XP & Achievements | LIFEIFY Personal Health OS",
  description: "Track your consistency streaks, levels, and earned badges across all health routines.",
};

const TIER_EMOJI: Record<string, string> = {
  bronze: "🥉",
  silver: "🥈",
  gold: "🥇",
  diamond: "💎",
};

export default async function AchievementsPage() {
  await requireUser();
  const { profile, badges } = await getUserGamificationData();

  const nextLevelThresholds = [100, 250, 500, 1000, 2500];
  const currentLevelMax = nextLevelThresholds[profile.level - 1] || 2500;
  const prevLevelMax = profile.level > 1 ? nextLevelThresholds[profile.level - 2] : 0;
  const progressInLevel = Math.max(0, profile.points - prevLevelMax);
  const pointsNeeded = currentLevelMax - prevLevelMax;
  const levelPercent = Math.min(100, Math.round((progressInLevel / pointsNeeded) * 100));

  const earnedCount = badges.filter((b) => b.isEarned).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏆</span>
            <h1 className="text-2xl font-black tracking-tight text-ink">Health XP & Badges</h1>
          </div>
          <p className="text-sm text-ink-muted mt-1">
            Gamification rewards your discipline and tracking consistency — never comparing against others.
          </p>
        </div>
        <Link href="/app/dashboard" className="lif-btn-secondary text-xs flex items-center gap-1.5 py-2 px-3.5">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </Link>
      </div>

      {/* Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted uppercase">Discipline Level</span>
            <span className="text-xl">⚡</span>
          </div>
          <div className="text-3xl font-black text-primary">Level {profile.level}</div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold text-ink-muted">
              <span>{profile.points} XP total</span>
              <span>Next: {currentLevelMax} XP</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
              <div className="h-full bg-primary transition-all duration-500 rounded-full" style={{ width: `${levelPercent}%` }} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted uppercase">Active Streak</span>
            <span className="text-xl">🔥</span>
          </div>
          <div className="text-3xl font-black text-accent">{profile.streak} Days</div>
          <p className="text-xs text-ink-soft">
            Consecutive daily check-ins and completed medication rounds.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-ink-muted uppercase">Badges Unlocked</span>
            <span className="text-xl">🎖️</span>
          </div>
          <div className="text-3xl font-black text-ink">{earnedCount} / {badges.length}</div>
          <p className="text-xs text-ink-soft">
            Earn badges by maintaining tracking discipline over 7, 30, and 90 days.
          </p>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-ink flex items-center gap-2">
          <Award className="w-5 h-5 text-accent" />
          <span>Health Discipline Badges</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {badges.map((badge) => {
            const tierEmoji = TIER_EMOJI[badge.tier] || "🥉";

            return (
              <div
                key={badge.code}
                className={`rounded-2xl border p-4 transition-all flex items-start gap-3.5 ${
                  badge.isEarned
                    ? "border-primary/40 bg-primary-soft/30 shadow-xs"
                    : "border-line/70 bg-surface opacity-60 grayscale"
                }`}
              >
                <div className="text-3xl p-2.5 rounded-2xl bg-surface shrink-0 shadow-xs border border-line/50">
                  {tierEmoji}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-ink">{badge.name}</h3>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted bg-surface px-2 py-0.5 rounded-md border border-line/60">
                      {badge.tier}
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft leading-relaxed">{badge.description}</p>
                  <div className="pt-1 text-[11px] font-semibold">
                    {badge.isEarned ? (
                      <span className="text-success font-bold flex items-center gap-1">
                        ✓ Unlocked
                      </span>
                    ) : (
                      <span className="text-ink-muted">🔒 Locked</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
