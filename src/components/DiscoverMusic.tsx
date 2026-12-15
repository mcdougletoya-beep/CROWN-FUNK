import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AvatarConfig, MusicComposition, TrackGenre } from '../types/game';
import { DISCOVER_CATALOG, DiscoverTrackItem } from '../data/discoverCatalog';
import { scheduleCompositionStep } from '../audio/funkSynth';
import { CrownCharacter } from './CrownCharacter';
import { ArrowLeft, Compass, Play, Plus, Search, Sliders, Square } from 'lucide-react';

interface DiscoverMusicProps {
  audioCtxRef: React.MutableRefObject<AudioContext | null>;
  avatar?: AvatarConfig;
  savedSongs: MusicComposition[];
  onSaveSong: (song: MusicComposition) => void;
  onBattleWithSong: (song: MusicComposition) => void;
  onOpenInMusicMaker: (song: MusicComposition) => void;
  onBackToBattle: () => void;
}

const ROOT_LABELS: Record<number, string> = {
  52: 'E Minor',
  53: 'F Minor',
  55: 'G Minor',
  57: 'A Minor',
  60: 'C Minor',
};

export const DiscoverMusic: React.FC<DiscoverMusicProps> = ({
  audioCtxRef,
  avatar,
  savedSongs,
  onSaveSong,
  onBattleWithSong,
  onOpenInMusicMaker,
  onBackToBattle,
}) => {
  const [genreFilter, setGenreFilter] = useState<'all' | TrackGenre>('all');
  const [query, setQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeBeatPulse, setActiveBeatPulse] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const playingItemRef = useRef<DiscoverTrackItem | null>(null);
  const isPlayingRef = useRef(false);
  const schedulerRef = useRef<number | null>(null);
  const nextStepTimeRef = useRef(0);
  const stepCursorRef = useRef(0);

  const ensureAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const stopPreview = () => {
    isPlayingRef.current = false;
    setPlayingId(null);
    setActiveBeatPulse(false);
    if (schedulerRef.current !== null) {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopPreview();
    };
  }, []);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg((prev) => (prev === msg ? '' : prev)), 2800);
  };

  const togglePreview = (item: DiscoverTrackItem) => {
    if (playingId === item.id && isPlayingRef.current) {
      stopPreview();
      return;
    }

    stopPreview();
    const ctx = ensureAudio();
    playingItemRef.current = item;
    isPlayingRef.current = true;
    setPlayingId(item.id);
    stepCursorRef.current = 0;
    nextStepTimeRef.current = ctx.currentTime + 0.05;

    const tick = () => {
      if (!isPlayingRef.current || !playingItemRef.current) return;
      const comp = playingItemRef.current.composition;
      const stepDur = 60 / comp.bpm / 4;
      const horizon = ctx.currentTime + 0.14;

      while (nextStepTimeRef.current < horizon) {
        const idx = stepCursorRef.current % 64;
        const bar = Math.floor(idx / 16);
        const step = idx % 16;
        scheduleCompositionStep(
          ctx,
          ctx.destination,
          comp,
          bar,
          step,
          nextStepTimeRef.current,
          true
        );
        if (step % 4 === 0) {
          setActiveBeatPulse(true);
          window.setTimeout(() => setActiveBeatPulse(false), 110);
        }
        nextStepTimeRef.current += stepDur;
        stepCursorRef.current = (stepCursorRef.current + 1) % 64;
      }
    };

    schedulerRef.current = window.setInterval(tick, 25);
    tick();
  };

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISCOVER_CATALOG.filter((item) => {
      if (genreFilter !== 'all' && item.composition.kit !== genreFilter) return false;
      if (!q) return true;
      return (
        item.composition.title.toLowerCase().includes(q) ||
        item.artist.toLowerCase().includes(q) ||
        item.vibe.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [genreFilter, query]);

  const handleSave = (item: DiscoverTrackItem) => {
    const copy: MusicComposition = {
      ...item.composition,
      id: `disc-${item.id}`,
      createdAt: Date.now(),
      bars: item.composition.bars.map((b) => ({
        kick: [...b.kick],
        snare: [...b.snare],
        hat: [...b.hat],
        openHat: [...b.openHat],
        bass: [...b.bass],
        melody: [...b.melody],
      })),
    };
    onSaveSong(copy);
    flash(`Added "${item.composition.title}" to your Battle tracks`);
  };

  const activeItem = DISCOVER_CATALOG.find((item) => item.id === playingId) ?? null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-sm dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <CrownCharacter
              pose={playingId ? 'up' : 'idle'}
              beatPulse={activeBeatPulse}
              size={64}
              avatar={avatar}
            />
            <div>
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Discover Music</h1>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Preview curated Funk and Phonk beats, add them to your Battle roster, or remix them in Music Maker.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopPreview();
              onBackToBattle();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Battle
          </button>
        </div>

        {/* Genre Filter & Search Bar */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
            {([
              { id: 'all', label: 'All Tracks' },
              { id: 'funk', label: 'Funk' },
              { id: 'phonk', label: 'Phonk' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGenreFilter(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  genreFilter === tab.id
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, artist, or vibe..."
              aria-label="Search curated tracks"
              className="w-full bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl pl-9 pr-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
            />
          </div>
        </div>

        {(activeItem || statusMsg) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            {activeItem ? (
              <span className="font-medium text-sky-700 dark:text-sky-300 font-mono tabular-nums">
                Now Previewing: {activeItem.composition.title} · {activeItem.composition.bpm} BPM
              </span>
            ) : (
              <span />
            )}
            {statusMsg && (
              <span className="font-medium text-emerald-700 dark:text-emerald-300">{statusMsg}</span>
            )}
          </div>
        )}
      </div>

      {/* Catalog Grid */}
      {filteredCatalog.length === 0 ? (
        <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No tracks match your filter. Try switching to All Tracks or clearing the search box.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCatalog.map((item) => {
            const isPlayingThis = playingId === item.id;
            const isSaved = savedSongs.some((s) => s.id === `disc-${item.id}`);
            const comp = item.composition;
            const keyLabel = ROOT_LABELS[comp.rootMidi] ?? 'G Minor';
            return (
              <div
                key={item.id}
                className={`bg-white dark:bg-[#131B2E] border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm dark:shadow-none transition-colors ${
                  isPlayingThis
                    ? 'border-sky-500 dark:border-sky-400'
                    : 'border-slate-200 dark:border-white/10'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                        {comp.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                        {comp.kit === 'phonk' ? 'Phonk' : 'Funk'} · {item.vibe} · {comp.bpm} BPM · {keyLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePreview(item)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isPlayingThis
                          ? 'bg-rose-500 hover:bg-rose-400 text-white'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      }`}
                    >
                      {isPlayingThis ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Preview
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                    {item.description}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    By {item.artist}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopPreview();
                      onBattleWithSong({
                        ...comp,
                        id: `disc-${item.id}`,
                        createdAt: Date.now(),
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Play in Battle
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stopPreview();
                      onOpenInMusicMaker({
                        ...comp,
                        id: `remix-${item.id}-${Date.now()}`,
                        title: `${comp.title} Remix`,
                        createdAt: Date.now(),
                        bars: comp.bars.map((b) => ({
                          kick: [...b.kick],
                          snare: [...b.snare],
                          hat: [...b.hat],
                          openHat: [...b.openHat],
                          bass: [...b.bass],
                          melody: [...b.melody],
                        })),
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                  >
                    <Sliders className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    Remix in Studio
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSave(item)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSaved
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {isSaved ? 'Saved to Stage' : 'Add to Stage'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
