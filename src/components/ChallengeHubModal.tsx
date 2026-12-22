import { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  Compass,
  Crown,
  Flame,
  Gift,
  Lock,
  Play,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import {
  BONUS_LEVELS,
  BonusLevelDef,
  DailyChallengeDef,
  WEEKLY_GRAND_REWARD_TOKENS,
  WeeklyStageDef,
  getDailyChallengeDef,
  getIsoWeekKey,
  getUtcDateKey,
  getWeeklyChallengeStages,
} from '../game/challenges';
import { formatStr, getT } from '../game/i18n';
import {
  ACHIEVEMENTS,
  STAR_MILESTONES,
  StarMilestoneDef,
  countTotalCampaignStars,
} from '../game/progression';
import { GEM_META } from '../game/catalog';
import { BoosterInventory, Language, LevelObjective, PersistedProgress } from '../game/types';

export type ChallengeHubTab = 'daily' | 'weekly' | 'bonus' | 'milestones';

interface ChallengeHubModalProps {
  lang: Language;
  progress: PersistedProgress;
  initialTab?: ChallengeHubTab;
  onStartDaily: (daily: DailyChallengeDef) => void;
  onStartWeeklyStage: (stage: WeeklyStageDef) => void;
  onStartBonusLevel: (bonus: BonusLevelDef) => void;
  onClaimMilestone: (milestone: StarMilestoneDef) => void;
  onClose: () => void;
}

export function ChallengeHubModal({
  lang,
  progress,
  initialTab = 'daily',
  onStartDaily,
  onStartWeeklyStage,
  onStartBonusLevel,
  onClaimMilestone,
  onClose,
}: ChallengeHubModalProps) {
  const t = getT(lang);
  const [tab, setTab] = useState<ChallengeHubTab>(initialTab);

  const dateKey = useMemo(() => getUtcDateKey(), []);
  const weekKey = useMemo(() => getIsoWeekKey(), []);
  const daily = useMemo(() => getDailyChallengeDef(dateKey), [dateKey]);
  const weeklyStages = useMemo(() => getWeeklyChallengeStages(weekKey), [weekKey]);

  const dailyDoneToday = progress.dailyChallenge.completedDates.includes(dateKey);
  const activeWeeklyState =
    progress.weeklyChallenge.weekKey === weekKey
      ? progress.weeklyChallenge
      : { weekKey, completedStages: [], bestScores: {}, grandRewardClaimed: false };

  const totalStars = countTotalCampaignStars(progress);
  const highestNormal = progress.normal.maxUnlockedLevel;

  const boosterName = (key: keyof BoosterInventory): string => {
    if (key === 'hammer') return t.hammer;
    if (key === 'paintbrush') return t.paintbrush;
    if (key === 'shuffle') return t.shuffle;
    return t.extraMoves;
  };

  const formatBoosterReward = (key: keyof BoosterInventory): string => {
    if (key === 'extraMoves') return t.extraMoves;
    return `+1 ${boosterName(key)}`;
  };

  const formatObjectiveChip = (obj: LevelObjective, idx: number) => {
    if (obj.kind === 'score') {
      return (
        <span
          key={idx}
          className="px-2 py-0.5 rounded-lg bg-[#EAF3EC] border border-[#82AF90] text-[10px] font-extrabold text-[#2A5A3C] tabular-nums"
        >
          {t.objScore}: {obj.target}
        </span>
      );
    }
    if (obj.kind === 'frost') {
      return (
        <span
          key={idx}
          className="px-2 py-0.5 rounded-lg bg-[#E4F0F8] border border-[#8BB8D6] text-[10px] font-extrabold text-[#215273] tabular-nums"
        >
          {t.objFrost}: {obj.target}
        </span>
      );
    }
    if (obj.kind === 'deliver') {
      return (
        <span
          key={idx}
          className="px-2 py-0.5 rounded-lg bg-[#FCF2DC] border border-[#D49F4F] text-[10px] font-extrabold text-[#7D4F12] tabular-nums"
        >
          {t.objDeliver}: {obj.target}
        </span>
      );
    }
    if (obj.kind === 'ivy') {
      return (
        <span
          key={idx}
          className="px-2 py-0.5 rounded-lg bg-[#E5F2E0] border border-[#78A866] text-[10px] font-extrabold text-[#2F5E24] tabular-nums"
        >
          {t.objIvy}: {obj.target}
        </span>
      );
    }
    if (obj.kind === 'chains') {
      return (
        <span
          key={idx}
          className="px-2 py-0.5 rounded-lg bg-[#E8DEC9] border border-[#B8A182] text-[10px] font-extrabold text-[#4C3C2F] tabular-nums"
        >
          {t.objChains}: {obj.target}
        </span>
      );
    }
    if (obj.kind === 'stones') {
      return (
        <span
          key={idx}
          className="px-2 py-0.5 rounded-lg bg-[#EDE6DA] border border-[#B9A792] text-[10px] font-extrabold text-[#4E3E2E] tabular-nums"
        >
          {t.objStones}: {obj.target}
        </span>
      );
    }
    if (obj.kind === 'special') {
      return (
        <span
          key={idx}
          className="px-2 py-0.5 rounded-lg bg-[#F9EAE4] border border-[#D68B78] text-[10px] font-extrabold text-[#7E3222] tabular-nums"
        >
          {t.objSpecial}: {obj.target}
        </span>
      );
    }
    if (obj.kind === 'color' && obj.color) {
      const meta = GEM_META[obj.color];
      return (
        <span
          key={idx}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F5EFE4] border border-[#D4C3AD] text-[10px] font-extrabold text-[#4B3A2C] tabular-nums"
        >
          <span
            className="w-2 h-2 rounded-full inline-block shrink-0"
            style={{ backgroundColor: meta.color }}
          />
          {lang === 'tr' ? meta.labelTr : meta.label}: {obj.target}
        </span>
      );
    }
    return null;
  };

  const tabs: Array<{ id: ChallengeHubTab; label: string; icon: typeof Calendar; badge?: number }> = [
    { id: 'daily', label: t.tabDaily, icon: Calendar, badge: dailyDoneToday ? 0 : 1 },
    { id: 'weekly', label: t.tabWeekly, icon: Compass },
    { id: 'bonus', label: t.tabBonus, icon: Sparkles },
    {
      id: 'milestones',
      label: t.tabMilestones,
      icon: Trophy,
      badge: STAR_MILESTONES.filter(
        (m) => totalStars >= m.starsRequired && !progress.claimedMilestoneIds.includes(m.id)
      ).length,
    },
  ];

  return (
    <div
      data-testid="challenge-hub-backdrop"
      className="absolute inset-0 z-50 flex items-center justify-center bg-[#2E2219]/64 safe-modal-pad overflow-hidden anim-backdrop-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        data-testid="challenge-hub-modal"
        aria-label={t.challengeHubTitle}
        className="w-full max-w-[392px] max-h-full flex flex-col rounded-[28px] bg-[#FFFDF8] casa-panel anim-modal-pop overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-5 pt-4 pb-3 bg-gradient-to-b from-[#FFFDF8] to-[#F5E8D4] border-b-[2px] border-[#DFCBB0]">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-[#F5C658] to-[#D48A23] border-[2px] border-[#7D4B0C] text-[#FFFDF8] flex items-center justify-center shrink-0 shadow-[0_3px_0_#663C08]">
                <Trophy className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-extrabold text-[#3A2F26] leading-tight truncate">
                  {t.challengeHubTitle}
                </h2>
                <p className="text-[11px] font-semibold text-[#75614F] leading-snug">
                  {t.challengeHubSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="challenge-hub-close"
              aria-label={t.cancel}
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#EFE6D8] hover:bg-[#E2D4C0] text-[#4C3C2F] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 4-Tab Bar (vertical icon+label so TR/EN labels never truncate even on 360px) */}
          <div
            role="tablist"
            aria-label={t.challengeHubTitle}
            className="grid grid-cols-4 gap-1 p-1 mt-3 rounded-2xl bg-[#E7D8C3] border border-[#C8B296]"
          >
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`challenge-tab-${item.id}`}
                  onClick={() => setTab(item.id)}
                  className={`relative h-[48px] px-1 rounded-xl font-display text-[10.5px] leading-tight font-extrabold flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FFFDF8] text-[#3A2F26] shadow-[0_2px_0_rgba(116,86,52,0.22)] border border-[#D4B894]'
                      : 'text-[#644F3E] hover:text-[#3A2F26] border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap tracking-[-0.01em]">{item.label}</span>
                  {(item.badge ?? 0) > 0 && (
                    <span className="absolute top-1 right-1.5 w-2 h-2 rounded-full bg-[#CC5E4B] ring-[1.5px] ring-[#FFFDF8]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-4 py-3.5 space-y-3">
          {tab === 'daily' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#F5EFE4] border-[2px] border-[#D9C6AC] p-3.5 shadow-[0_2.5px_0_rgba(116,86,52,0.14)]">
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#7A614A] tabular-nums">
                  <span>{formatStr(t.dailyDateLabel, { date: daily.dateKey })}</span>
                  {daily.level.archetype && (
                    <span className="text-[#2D6242] font-extrabold">
                      {t.archetypes[daily.level.archetype]}
                    </span>
                  )}
                </div>

                <h3 className="font-display text-[17px] font-extrabold text-[#3A2F26] mt-1 leading-tight">
                  {t.dailyTitle}
                </h3>
                <p className="text-[11.5px] font-semibold text-[#75614F] mt-0.5 leading-snug">
                  {t.dailyDesc}
                </p>

                <div className="mt-2.5 pt-2.5 border-t border-[#E1D2BC] space-y-2">
                  <div className="text-[11px] font-bold text-[#5A4533] tabular-nums">
                    {daily.level.rows}×{daily.level.cols} · {daily.level.moves} {t.moves}
                  </div>
                  {daily.level.objectives && daily.level.objectives.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5">
                      {daily.level.objectives.map((o, idx) => formatObjectiveChip(o, idx))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#DED1BE] px-2.5 py-2 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#D46D2A] shrink-0" />
                    <div className="leading-tight">
                      <div className="text-[9.5px] font-bold text-[#7A6756] uppercase tracking-wide">
                        {t.dailyStreakLabel}
                      </div>
                      <div className="font-display text-[15px] font-black text-[#3A2F26] tabular-nums">
                        {progress.dailyChallenge.streak}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#DED1BE] px-2.5 py-2 flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#B57B20] shrink-0" />
                    <div className="leading-tight">
                      <div className="text-[9.5px] font-bold text-[#7A6756] uppercase tracking-wide">
                        {t.dailyBestStreakLabel}
                      </div>
                      <div className="font-display text-[15px] font-black text-[#3A2F26] tabular-nums">
                        {progress.dailyChallenge.bestStreak}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 px-3 py-2 rounded-xl bg-[#FCF2DC] border border-[#D49F4F] flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#6E4916]">
                  <span className="flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-[#B57B20] shrink-0" />
                    +{daily.rewardTokens}{' '}
                    {lang === 'en' && daily.rewardTokens === 1 ? 'Token' : t.tokens} ·{' '}
                    {formatBoosterReward(daily.rewardBooster)}
                  </span>
                  {dailyDoneToday && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#369C57] text-white text-[10px] shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                      {t.dailyCompletedToday}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                data-testid="daily-start-btn"
                onClick={() => onStartDaily(daily)}
                className="w-full h-12 px-5 rounded-[18px] text-[#FFFDF8] font-display text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer casa-btn-sage"
              >
                <Play className="w-4 h-4 fill-[#FFFDF8]" />
                {dailyDoneToday ? t.dailyReplayBtn : t.dailyPlayBtn}
              </button>
            </div>
          )}

          {tab === 'weekly' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-[#FCF2DC] border-[1.8px] border-[#D99F42] p-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-extrabold text-[#4D3414]">
                    {t.weeklyTitle}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFFDF8] border border-[#D49F4F] text-[10px] font-extrabold text-[#7D4F12] tabular-nums">
                    {activeWeeklyState.completedStages.length}/5
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#755427] mt-0.5">{t.weeklyDesc}</p>
                <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-[#FFFDF8]/85 border border-[#E2BE7C] flex items-center justify-between gap-2 text-[10.5px] font-extrabold text-[#6E4916]">
                  <span className="flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#C7831B] shrink-0" />
                    {activeWeeklyState.grandRewardClaimed
                      ? t.weeklyGrandClaimed
                      : formatStr(t.weeklyGrandReward, { n: WEEKLY_GRAND_REWARD_TOKENS })}
                  </span>
                  {activeWeeklyState.grandRewardClaimed && (
                    <Check className="w-4 h-4 text-[#369C57] shrink-0 stroke-[3]" />
                  )}
                </div>
              </div>

              {weeklyStages.map((stage) => {
                const done = activeWeeklyState.completedStages.includes(stage.stageIndex);
                const prevDone =
                  stage.stageIndex === 0 ||
                  activeWeeklyState.completedStages.includes(stage.stageIndex - 1);
                const unlocked = prevDone || done;
                const best = activeWeeklyState.bestScores[stage.stageIndex] ?? 0;

                return (
                  <div
                    key={stage.stageIndex}
                    className={`rounded-2xl border-[1.8px] p-3 flex items-center justify-between gap-2.5 ${
                      unlocked
                        ? 'bg-[#F5EFE4] border-[#DED1BE]'
                        : 'bg-[#EDE6DA] border-[#CFC1AF] opacity-80'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#4A3A2D] text-[#FFFDF8] text-[9.5px] font-extrabold tabular-nums">
                          {formatStr(t.weeklyStageLabel, { n: stage.stageIndex + 1 })}
                        </span>
                        {stage.level.isBoss && (
                          <span className="px-2 py-0.5 rounded-md bg-[#F2BA45] text-[#4E2C04] text-[9.5px] font-extrabold inline-flex items-center gap-0.5">
                            <Crown className="w-2.5 h-2.5" />
                            {t.bossStageBadge}
                          </span>
                        )}
                        <span className="text-[10px] font-bold text-[#7A6756] tabular-nums">
                          {stage.level.rows}×{stage.level.cols} · +{stage.rewardTokens} {t.tokens}
                        </span>
                      </div>
                      <div className="font-display text-xs font-extrabold text-[#3A2F26] mt-1 truncate">
                        {stage.title[lang]}
                      </div>
                      {best > 0 && (
                        <div className="text-[10px] font-bold text-[#3D7A55] tabular-nums">
                          {t.best}: {best} {t.pts}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked}
                      data-testid={`weekly-stage-${stage.stageIndex}`}
                      onClick={() => onStartWeeklyStage(stage)}
                      className={`h-9 px-3 rounded-xl font-display text-xs font-extrabold shrink-0 flex items-center gap-1 ${
                        !unlocked
                          ? 'bg-[#DDD2C2] border border-[#BCA993] text-[#73614F] cursor-not-allowed'
                          : done
                            ? 'casa-btn-cream text-[#3A2F26] cursor-pointer'
                            : 'casa-btn-sage text-[#FFFDF8] cursor-pointer'
                      }`}
                    >
                      {!unlocked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : done ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#369C57]" />
                          {t.replay}
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {t.play}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'bonus' && (
            <div className="space-y-2.5">
              <div className="px-1">
                <h3 className="font-display text-sm font-extrabold text-[#3A2F26]">
                  {t.bonusTitle}
                </h3>
                <p className="text-[11px] font-semibold text-[#75614F]">{t.bonusDesc}</p>
              </div>

              {BONUS_LEVELS.map((bonus) => {
                const unlocked = highestNormal >= bonus.unlockAtLevel;
                const cleared = progress.bonusLevelsCompleted.includes(bonus.bonusId);
                const best = progress.bonusBestScores[bonus.bonusId] ?? 0;
                return (
                  <div
                    key={bonus.bonusId}
                    className={`rounded-2xl border-[1.8px] p-3 flex items-center justify-between gap-2.5 ${
                      unlocked
                        ? 'bg-[#F5EFE4] border-[#DED1BE]'
                        : 'bg-[#EDE6DA] border-[#CFC1AF] opacity-80'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-display text-xs font-extrabold text-[#3A2F26] truncate">
                          {bonus.title[lang]}
                        </span>
                        {cleared && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#369C57] text-white text-[9px] font-extrabold inline-flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                            {t.bonusClearedBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] font-semibold text-[#75614F] leading-snug">
                        {bonus.subtitle[lang]}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold text-[#6E4916] tabular-nums flex-wrap">
                        <span className="px-1.5 py-0.5 rounded bg-[#E8DEC9] text-[#4C3C2F]">
                          {bonus.level.rows}×{bonus.level.cols}
                        </span>
                        <span>
                          +{bonus.rewardTokens} {t.tokens} · {formatBoosterReward(bonus.rewardBooster)}
                        </span>
                        {best > 0 && (
                          <span className="text-[#3D7A55]">
                            · {t.best}: {best}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked}
                      data-testid={`bonus-play-${bonus.bonusId}`}
                      onClick={() => onStartBonusLevel(bonus)}
                      className={`h-9 px-3 rounded-xl font-display text-xs font-extrabold shrink-0 flex items-center gap-1 ${
                        !unlocked
                          ? 'bg-[#DDD2C2] border border-[#BCA993] text-[#73614F] cursor-not-allowed'
                          : 'casa-btn-sage text-[#FFFDF8] cursor-pointer'
                      }`}
                    >
                      {!unlocked ? (
                        <>
                          <Lock className="w-3 h-3" />
                          <span>{formatStr(t.unlockAtLevel, { lvl: bonus.unlockAtLevel })}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {cleared ? t.replay : t.play}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'milestones' && (
            <div className="space-y-4">
              {/* Total Stars Header */}
              <div className="rounded-2xl bg-[#FCF2DC] border-[1.8px] border-[#D99F42] p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-[#E5AA3C] text-[#7F5414]" />
                  <div>
                    <div className="font-display text-xs font-extrabold text-[#4D3414]">
                      {t.milestonesStarTrack}
                    </div>
                    <div className="text-[10.5px] font-bold text-[#8A5410] tabular-nums">
                      {totalStars} / 300+ {t.stars}
                    </div>
                  </div>
                </div>
                <span className="font-display text-base font-black text-[#8A5410] tabular-nums">
                  {totalStars} ★
                </span>
              </div>

              {/* 7 Star Milestone Chests */}
              <div className="space-y-2">
                {STAR_MILESTONES.map((m) => {
                  const claimed = progress.claimedMilestoneIds.includes(m.id);
                  const reached = totalStars >= m.starsRequired;
                  const canClaim = reached && !claimed;

                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl border-[1.8px] p-2.5 flex items-center justify-between gap-2 ${
                        canClaim
                          ? 'bg-[#EAF5EC] border-[#5CA471]'
                          : claimed
                            ? 'bg-[#F3EDE2] border-[#D8CAB7] opacity-80'
                            : 'bg-[#F5EFE4] border-[#DED1BE]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-[#FCF2DC] border border-[#D49F4F] text-[10px] font-display font-black text-[#7D4F12] tabular-nums">
                            {m.starsRequired} ★
                          </span>
                          <span className="font-display text-xs font-extrabold text-[#3A2F26] truncate">
                            {m.title[lang]}
                          </span>
                        </div>
                        <div className="text-[10px] font-bold text-[#75614F] mt-0.5 tabular-nums">
                          +{m.rewardTokens} {t.tokens}
                          {m.rewardBooster ? ` · ${formatBoosterReward(m.rewardBooster)}` : ''}
                        </div>
                      </div>

                      {claimed ? (
                        <span className="px-2.5 py-1 rounded-xl bg-[#DFD5C5] text-[#6E5C4A] text-[10.5px] font-display font-extrabold inline-flex items-center gap-1 shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                          {t.claimedBadge}
                        </span>
                      ) : canClaim ? (
                        <button
                          type="button"
                          data-testid={`claim-milestone-${m.id}`}
                          onClick={() => onClaimMilestone(m)}
                          className="h-8 px-3 rounded-xl casa-btn-sage text-[#FFFDF8] text-[11px] font-display font-extrabold cursor-pointer shrink-0"
                        >
                          {t.claimRewardBtn}
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-xl bg-[#E8DEC9] text-[#6F5C4A] text-[10.5px] font-display font-bold tabular-nums shrink-0">
                          {Math.min(totalStars, m.starsRequired)}/{m.starsRequired} ★
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* 8 Craftsmanship Achievements */}
              <div className="space-y-2 pt-1">
                <div className="font-display text-xs font-extrabold uppercase tracking-wider text-[#7A6756] px-1">
                  {t.milestonesAchievements}
                </div>
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = progress.unlockedAchievementIds.includes(ach.id);
                  const current = Math.min(ach.target, ach.getCurrent(progress));
                  const pct = Math.min(100, Math.round((current / Math.max(1, ach.target)) * 100));

                  return (
                    <div
                      key={ach.id}
                      className={`rounded-2xl border-[1.8px] p-2.5 ${
                        unlocked
                          ? 'bg-[#EAF5EC] border-[#6BB27F]'
                          : 'bg-[#F5EFE4] border-[#DED1BE]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-display text-xs font-extrabold text-[#3A2F26] truncate">
                            {ach.title[lang]}
                          </div>
                          <div className="text-[10.5px] font-semibold text-[#75614F]">
                            {ach.description[lang]}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          {unlocked ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#369C57] text-white text-[10px] font-display font-extrabold">
                              <Check className="w-3 h-3 stroke-[3]" />
                              {ach.rewardTokens > 0
                                ? `+${ach.rewardTokens}`
                                : ach.rewardBooster
                                  ? formatBoosterReward(ach.rewardBooster)
                                  : t.claimedBadge}
                            </span>
                          ) : (
                            <span className="text-[10px] font-extrabold text-[#8A5410] tabular-nums">
                              {ach.rewardTokens > 0
                                ? `+${ach.rewardTokens} ${t.tokens}`
                                : ach.rewardBooster
                                  ? formatBoosterReward(ach.rewardBooster)
                                  : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-[#E1D4C0] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              unlocked ? 'bg-[#369C57]' : 'bg-[#D99F42]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-extrabold text-[#665444] tabular-nums shrink-0">
                          {current}/{ach.target}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
