import React, { useState } from 'react';
import {
  AvatarConfig,
  CustomGrooveConfig,
  MusicComposition,
  PlayerProfile,
  SavedAvatar,
  TrackDefinition,
  TrackRecord,
} from '../types/game';
import { CrownCharacter } from './CrownCharacter';
import { Compass, Disc3, Music2, Play, RotateCcw, Save, Sliders, User } from 'lucide-react';

interface ProfileViewProps {
  profile: PlayerProfile;
  onUpdateProfile: (next: PlayerProfile) => void;
  avatar: AvatarConfig;
  savedAvatars: SavedAvatar[];
  savedSongs: MusicComposition[];
  savedGrooves: CustomGrooveConfig[];
  tracks: TrackDefinition[];
  records: Record<string, TrackRecord>;
  onResetRecords: () => void;
  onSelectTrackAndPlay: (track: TrackDefinition) => void;
  onOpenAvatarMaker: () => void;
  onOpenDiscover: () => void;
  onOpenMusicMaker: () => void;
  onOpenMixer: () => void;
}

const RANK_ORDER = ['S', 'A', 'B', 'C', 'D'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateProfile,
  avatar,
  savedAvatars,
  savedSongs,
  savedGrooves,
  tracks,
  records,
  onResetRecords,
  onSelectTrackAndPlay,
  onOpenAvatarMaker,
  onOpenDiscover,
  onOpenMusicMaker,
  onOpenMixer,
}) => {
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [taglineInput, setTaglineInput] = useState(profile.tagline);
  const [favoriteGenre, setFavoriteGenre] = useState<'funk' | 'phonk'>(profile.favoriteGenre);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const recordEntries = Object.entries(records);
  const totalScore = recordEntries.reduce((sum, [, r]) => sum + r.bestScore, 0);
  const highestCombo = recordEntries.reduce((max, [, r]) => Math.max(max, r.maxCombo), 0);
  const bestRank = recordEntries.reduce<string>((best, [, r]) => {
    if (!best) return r.rank;
    return RANK_ORDER.indexOf(r.rank) < RANK_ORDER.indexOf(best) ? r.rank : best;
  }, '');

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg((prev) => (prev === msg ? '' : prev)), 2500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      displayName: nameInput.trim() || 'Blue Crown',
      tagline: taglineInput.trim() || 'Holding the pocket on stage.',
      favoriteGenre,
    });
    flash('Saved player profile');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Profile Identity Card */}
        <div className="lg:col-span-5 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm dark:shadow-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Player Profile</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Your stage identity, battle records, and creative library.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAvatarMaker}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              Edit Avatar
            </button>
          </div>

          <div className="my-5 flex flex-col items-center justify-center relative py-2">
            <div
              className="absolute w-48 h-48 rounded-full blur-2xl pointer-events-none opacity-25"
              style={{ backgroundColor: avatar.bodyColor }}
            />
            <CrownCharacter pose="victory" size={200} avatar={avatar} />
            <div className="text-center mt-2">
              <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                {profile.displayName}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {profile.favoriteGenre === 'phonk' ? 'Phonk Style' : 'Funk Style'} · {profile.tagline}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/10">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={28}
                className="w-full bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Stage Tagline
              </label>
              <input
                type="text"
                value={taglineInput}
                onChange={(e) => setTaglineInput(e.target.value)}
                maxLength={60}
                className="w-full bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Favorite Genre
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['funk', 'phonk'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFavoriteGenre(g)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors capitalize ${
                      favoriteGenre === g
                        ? 'bg-sky-500 text-slate-950 border-sky-500'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Save Profile
              </button>
              {statusMsg && (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-300">
                  {statusMsg}
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Stats, Creative Library & Records */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Lifetime Stats Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
            <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-none">
              <div className="text-xs text-slate-500 dark:text-slate-400">Top Rank</div>
              <div className="text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                {bestRank || '—'}
              </div>
            </div>
            <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-none">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Score</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {totalScore.toLocaleString()}
              </div>
            </div>
            <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-none">
              <div className="text-xs text-slate-500 dark:text-slate-400">Best Combo</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {highestCombo}x
              </div>
            </div>
            <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow-sm dark:shadow-none">
              <div className="text-xs text-slate-500 dark:text-slate-400">Creations</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {savedAvatars.length + savedSongs.length + savedGrooves.length}
              </div>
            </div>
          </div>

          {/* Creative Library Summary */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-sm dark:shadow-none">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Your Creative Studio</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={onOpenAvatarMaker}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1020] hover:border-sky-500 dark:hover:border-sky-400 border border-slate-200 dark:border-white/10 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Avatars
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  {savedAvatars.length} saved
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenMusicMaker}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1020] hover:border-sky-500 dark:hover:border-sky-400 border border-slate-200 dark:border-white/10 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  <Music2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Music
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  {savedSongs.length} songs
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenMixer}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1020] hover:border-sky-500 dark:hover:border-sky-400 border border-slate-200 dark:border-white/10 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  <Sliders className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Grooves
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                  {savedGrooves.length} mixes
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenDiscover}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B1020] hover:border-sky-500 dark:hover:border-sky-400 border border-slate-200 dark:border-white/10 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  <Compass className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Discover
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Explore beats
                </div>
              </button>
            </div>
          </div>

          {/* Track Records Ledger */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 flex-1 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Track High Scores</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Best scores and ranks earned across your rhythm battles.
                </p>
              </div>
              {recordEntries.length > 0 && (
                confirmClear ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetRecords();
                        setConfirmClear(false);
                        flash('Cleared track records');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors"
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] text-slate-600 dark:text-slate-300 text-xs font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-600 dark:text-slate-300 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset Scores
                  </button>
                )
              )}
            </div>

            {recordEntries.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <Disc3 className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No completed battle records yet. Win a round in Rhythm Battle to log your first rank.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {recordEntries.map(([key, rec]) => {
                  const [trackId, diff] = key.split(':');
                  const track = tracks.find((t) => t.id === trackId);
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                          {track?.title ?? trackId}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {diff} · {rec.bestAccuracy}% · {rec.maxCombo}x combo
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                        <div className="text-right">
                          <div className="text-sm font-bold text-sky-600 dark:text-sky-300">
                            Rank {rec.rank}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300">
                            {rec.bestScore.toLocaleString()}
                          </div>
                        </div>
                        {track && (
                          <button
                            type="button"
                            onClick={() => onSelectTrackAndPlay(track)}
                            aria-label={`Play ${track.title}`}
                            className="p-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
