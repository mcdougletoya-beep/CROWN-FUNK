import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppView,
  AvatarConfig,
  AvatarTopStyle,
  CharacterPose,
  CustomGrooveConfig,
  Difficulty,
  GameState,
  GeneratedBassGroove,
  JudgmentKind,
  Lane,
  MusicComposition,
  NoteData,
  PlayerProfile,
  SavedAvatar,
  TrackDefinition,
  TrackGenre,
  TrackRecord,
} from './types/game';
import {
  BUILTIN_TRACKS,
  generateCompositionChart,
  generateTrackChart,
  trackToGrooveConfig,
} from './data/tracks';
import {
  getCompositionScale,
  scheduleCompositionStep,
  scheduleGrooveStep,
  stepTimeWithSwing,
  triggerCharacterVocal,
  triggerCountdownBeep,
  triggerMissSound,
} from './audio/funkSynth';
import {
  BASS_STYLE_PRESETS,
  bassGrooveToMusicComposition,
  generateFunkBassGroove,
} from './audio/bassGrooveGenerator';
import {
  BLOPPYASBERRY_AVATAR_CONFIG,
  CrownCharacter,
  DEFAULT_AVATAR_CONFIG,
  NOOB_ROBLOX_AVATAR_CONFIG,
  SEED_AVATAR_CONFIG,
  TOMBERRY_AVATAR_CONFIG,
  TOMBERRY_BLUE_AVATAR_CONFIG,
  TOMBERRY_BLUE_HAIR_AVATAR_CONFIG,
  VERITY_AVATAR_CONFIG,
} from './components/CrownCharacter';
import { OpponentCharacter } from './components/OpponentCharacter';
import { LANE_COLORS, NoteHighway } from './components/NoteHighway';
import { HealthBar } from './components/HealthBar';
import { GrooveMixer } from './components/GrooveMixer';
import { BassGrooveGenerator } from './components/BassGrooveGenerator';
import { MusicMaker } from './components/MusicMaker';
import { DiscoverMusic } from './components/DiscoverMusic';
import { ProfileView } from './components/ProfileView';
import { PoseStudio } from './components/PoseStudio';
import { AvatarMaker, TOP_STYLES } from './components/AvatarMaker';
import { CrownFunkLogo } from './components/CrownFunkLogo';
import { Compass, Grid3x3, Moon, Music2, Pause, Play, RotateCcw, Scissors, Square, Sun, User, Volume2 } from 'lucide-react';

const RECORDS_STORAGE_KEY = 'crown-funk-records-v1';
const GROOVES_STORAGE_KEY = 'crown-funk-custom-grooves-v1';
const SONGS_STORAGE_KEY = 'crown-funk-saved-songs-v1';
const SAVED_AVATARS_STORAGE_KEY = 'crown-funk-saved-avatars-v1';
const PROFILE_STORAGE_KEY = 'crown-funk-profile-v1';
const THEME_STORAGE_KEY = 'crown-funk-theme-v1';
const AVATAR_STORAGE_KEY = 'crown-funk-avatar-v1';
const YOU_AVATAR_STORAGE_KEY = 'crown-funk-you-avatar-v1';
const BASS_GROOVE_STORAGE_KEY = 'crown-funk-bass-groove-v1';

const DEFAULT_PROFILE: PlayerProfile = {
  displayName: 'Blue Crown',
  tagline: 'Holding the pocket on stage.',
  favoriteGenre: 'funk',
};

const POSE_BY_LANE: Record<Lane, CharacterPose> = {
  0: 'left',
  1: 'down',
  2: 'up',
  3: 'right',
};

function computeRank(accuracy: number, misses: number): string {
  if (accuracy >= 96 && misses === 0) return 'S';
  if (accuracy >= 90) return 'A';
  if (accuracy >= 80) return 'B';
  if (accuracy >= 65) return 'C';
  return 'D';
}

export default function App() {
  const [appView, setAppView] = useState<AppView>('battle');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [openVaultNonce, setOpenVaultNonce] = useState(0);

  // Light / Dark theme state
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage quota
    }
  }, [theme]);

  // Custom Avatar state
  const [avatar, setAvatar] = useState<AvatarConfig>(() => {
    try {
      const raw = localStorage.getItem(AVATAR_STORAGE_KEY);
      return raw ? { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(raw) } : DEFAULT_AVATAR_CONFIG;
    } catch {
      return DEFAULT_AVATAR_CONFIG;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(avatar));
    } catch {
      // ignore storage quota
    }
  }, [avatar]);

  // Personal "You" Avatar slot
  const [youAvatar, setYouAvatar] = useState<AvatarConfig>(() => {
    try {
      const raw = localStorage.getItem(YOU_AVATAR_STORAGE_KEY);
      if (raw) return { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(raw) };
      const activeRaw = localStorage.getItem(AVATAR_STORAGE_KEY);
      return activeRaw ? { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(activeRaw) } : DEFAULT_AVATAR_CONFIG;
    } catch {
      return DEFAULT_AVATAR_CONFIG;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(YOU_AVATAR_STORAGE_KEY, JSON.stringify(youAvatar));
    } catch {
      // ignore storage quota
    }
  }, [youAvatar]);

  // Saved grooves, composed songs & records
  const [savedGrooves, setSavedGrooves] = useState<CustomGrooveConfig[]>(() => {
    try {
      const raw = localStorage.getItem(GROOVES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [savedSongs, setSavedSongs] = useState<MusicComposition[]>(() => {
    try {
      const raw = localStorage.getItem(SONGS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [savedAvatars, setSavedAvatars] = useState<SavedAvatar[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_AVATARS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [profile, setProfile] = useState<PlayerProfile>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [remixSong, setRemixSong] = useState<MusicComposition | null>(null);
  const [sendBassNonce, setSendBassNonce] = useState(0);

  const [bassGroove, setBassGroove] = useState<GeneratedBassGroove>(() => {
    try {
      const raw = localStorage.getItem(BASS_GROOVE_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback to fresh slap pocket groove
    }
    return generateFunkBassGroove({
      ...BASS_STYLE_PRESETS.slapPocket.defaults,
      rootMidi: 55,
      seed: 1,
    });
  });

  useEffect(() => {
    try {
      localStorage.setItem(BASS_GROOVE_STORAGE_KEY, JSON.stringify(bassGroove));
    } catch {
      // ignore storage quota
    }
  }, [bassGroove]);

  const [records, setRecords] = useState<Record<string, TrackRecord>>(() => {
    try {
      const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(GROOVES_STORAGE_KEY, JSON.stringify(savedGrooves));
    } catch {
      // ignore storage quota
    }
  }, [savedGrooves]);

  useEffect(() => {
    try {
      localStorage.setItem(SONGS_STORAGE_KEY, JSON.stringify(savedSongs));
    } catch {
      // ignore storage quota
    }
  }, [savedSongs]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_AVATARS_STORAGE_KEY, JSON.stringify(savedAvatars));
    } catch {
      // ignore storage quota
    }
  }, [savedAvatars]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage quota
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // ignore storage quota
    }
  }, [records]);

  // Combined track list (built-in + composed songs + custom stem grooves)
  const allTracks: TrackDefinition[] = useMemo(() => {
    const musicTracks: TrackDefinition[] = savedSongs.map((s) => {
      const isPhonk = s.kit === 'phonk';
      return {
        id: `music-${s.id}`,
        title: s.title,
        subtitle: `Original composition · 4-bar ${isPhonk ? 'Phonk' : 'Funk'} (${s.leadTimbre})`,
        genre: isPhonk ? 'phonk' : 'funk',
        bpm: s.bpm,
        durationSec: 48,
        rootMidi: s.rootMidi,
        scale: getCompositionScale(s.kit),
        opponentId: isPhonk ? 'phonk' : 'custom',
        opponentName: isPhonk ? 'Crimson Cassette' : 'Studio Synth',
        accentColor: isPhonk ? '#F43F5E' : '#38BDF8',
        customMusicId: s.id,
      };
    });

    const customTracks: TrackDefinition[] = savedGrooves.map((g) => {
      const isPhonk =
        g.drums.pattern === 'phonk' ||
        g.drums.pattern === 'drift' ||
        g.bass.pattern === 'sub808' ||
        g.bass.pattern === 'glide808' ||
        g.guitar.pattern === 'cowbell' ||
        g.guitar.pattern === 'darkriff';
      return {
        id: `custom-${g.id}`,
        title: g.name,
        subtitle: `Custom stem mix · ${g.drums.pattern} / ${g.bass.pattern} / ${g.guitar.pattern}`,
        genre: isPhonk ? 'phonk' : 'funk',
        bpm: g.bpm,
        durationSec: 48,
        rootMidi: g.rootMidi,
        scale: isPhonk ? [0, 1, 4, 5, 7, 8, 12] : [0, 3, 5, 7, 10, 12],
        opponentId: isPhonk ? 'phonk' : 'custom',
        opponentName: isPhonk ? 'Crimson Cassette' : 'Custom Deck',
        accentColor: isPhonk ? '#EF4444' : '#10B981',
        customGrooveId: g.id,
      };
    });
    return [...BUILTIN_TRACKS, ...musicTracks, ...customTracks];
  }, [savedGrooves, savedSongs]);

  const [genreFilter, setGenreFilter] = useState<'all' | TrackGenre>('all');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(BUILTIN_TRACKS[0].id);
  const [difficulty, setDifficulty] = useState<Difficulty>('Normal');
  const [downscroll, setDownscroll] = useState<boolean>(false);
  const [botplay, setBotplay] = useState<boolean>(false);

  const filteredTracks = useMemo(
    () =>
      genreFilter === 'all'
        ? allTracks
        : allTracks.filter((t) => t.genre === genreFilter),
    [allTracks, genreFilter]
  );

  const selectedTrack = useMemo(
    () => allTracks.find((t) => t.id === selectedTrackId) ?? BUILTIN_TRACKS[0],
    [allTracks, selectedTrackId]
  );

  // Live Gameplay HUD State
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [health, setHealth] = useState(50);
  const [counts, setCounts] = useState({ sick: 0, good: 0, bad: 0, miss: 0 });
  const [lastJudgment, setLastJudgment] = useState<{
    kind: JudgmentKind;
    key: number;
  } | null>(null);
  const [countdownText, setCountdownText] = useState<string>('');
  const [songProgress, setSongProgress] = useState(0);

  // Character animation states
  const [playerPose, setPlayerPose] = useState<CharacterPose>('idle');
  const [oppPose, setOppPose] = useState<CharacterPose>('idle');
  const [beatPulse, setBeatPulse] = useState(false);

  // Home Track Select music preview state
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);
  const [menuBeatPulse, setMenuBeatPulse] = useState(false);
  const menuSchedulerRef = useRef<number | null>(null);
  const menuIsPlayingRef = useRef(false);
  const menuNextStepTimeRef = useRef(0);
  const menuStepCursorRef = useRef(0);
  const menuBeatTimeoutRef = useRef<number | null>(null);

  // Mutable Refs for 60fps Audio-Synced Engine
  const audioCtxRef = useRef<AudioContext | null>(null);
  const notesRef = useRef<NoteData[]>([]);
  const songTimeRef = useRef<number>(0);
  const songStartAudioTimeRef = useRef<number>(0);
  const pausedAtSongTimeRef = useRef<number>(0);
  const pressedLanesRef = useRef<Record<Lane, boolean>>({
    0: false,
    1: false,
    2: false,
    3: false,
  });
  const oppPressedLanesRef = useRef<Record<Lane, boolean>>({
    0: false,
    1: false,
    2: false,
    3: false,
  });
  const hitFlashesRef = useRef<
    Array<{ lane: Lane; side: 'player' | 'opponent'; createdAt: number; color: string }>
  >([]);

  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;
  const botplayRef = useRef(botplay);
  botplayRef.current = botplay;
  const healthRef = useRef(health);
  healthRef.current = health;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const comboRef = useRef(combo);
  comboRef.current = combo;
  const maxComboRef = useRef(maxCombo);
  maxComboRef.current = maxCombo;
  const countsRef = useRef(counts);
  countsRef.current = counts;

  // Audio scheduler refs
  const schedulerIntervalRef = useRef<number | null>(null);
  const engineRafRef = useRef<number | null>(null);
  const scheduledStepCursorRef = useRef<number>(0);
  const scheduledOppNoteIdxRef = useRef<number>(0);
  const oppPoseTimeoutRef = useRef<number | null>(null);
  const plyPoseTimeoutRef = useRef<number | null>(null);
  const lastBeatIndexRef = useRef<number>(-1);
  const activeGrooveRef = useRef<CustomGrooveConfig>(trackToGrooveConfig(BUILTIN_TRACKS[0]));
  const activeMusicRef = useRef<MusicComposition | null>(null);
  const activeTrackRef = useRef<TrackDefinition>(BUILTIN_TRACKS[0]);
  const activeDifficultyRef = useRef<Difficulty>(difficulty);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const stopEngineLoops = useCallback(() => {
    if (schedulerIntervalRef.current !== null) {
      clearInterval(schedulerIntervalRef.current);
      schedulerIntervalRef.current = null;
    }
    if (engineRafRef.current !== null) {
      cancelAnimationFrame(engineRafRef.current);
      engineRafRef.current = null;
    }
  }, []);

  const stopMusicPreview = useCallback(() => {
    menuIsPlayingRef.current = false;
    setPreviewTrackId(null);
    setMenuBeatPulse(false);
    if (menuSchedulerRef.current !== null) {
      clearInterval(menuSchedulerRef.current);
      menuSchedulerRef.current = null;
    }
    if (menuBeatTimeoutRef.current !== null) {
      clearTimeout(menuBeatTimeoutRef.current);
      menuBeatTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopMusicPreview();
    };
  }, [stopMusicPreview]);

  const toggleMusicPreview = useCallback(
    (track: TrackDefinition) => {
      if (previewTrackId === track.id && menuIsPlayingRef.current) {
        stopMusicPreview();
        return;
      }

      stopMusicPreview();
      const ctx = ensureAudio();
      const musicComp = track.customMusicId
        ? savedSongs.find((s) => s.id === track.customMusicId)
        : undefined;
      const customGroove = track.customGrooveId
        ? savedGrooves.find((g) => g.id === track.customGrooveId)
        : undefined;
      const groove = customGroove ?? trackToGrooveConfig(track);

      menuIsPlayingRef.current = true;
      setPreviewTrackId(track.id);
      menuStepCursorRef.current = 0;
      menuNextStepTimeRef.current = ctx.currentTime + 0.05;

      const stepDur = 60 / track.bpm / 4;
      const barDur = stepDur * 16;

      const tick = () => {
        if (!menuIsPlayingRef.current) return;
        const horizon = ctx.currentTime + 0.14;
        const loopBars = musicComp ? 4 : 1;

        while (true) {
          const stepIdx = menuStepCursorRef.current;
          const bar = Math.floor(stepIdx / 16);
          const stepInBar = stepIdx % 16;
          const swingAmt = musicComp
            ? musicComp.kit === 'phonk'
              ? 0.04
              : 0.1
            : groove.swing;
          const scheduledTime =
            menuNextStepTimeRef.current +
            stepTimeWithSwing(bar * barDur, stepInBar, stepDur, swingAmt);
          if (scheduledTime > horizon) break;

          if (musicComp) {
            scheduleCompositionStep(
              ctx,
              ctx.destination,
              musicComp,
              bar % 4,
              stepInBar,
              scheduledTime,
              true
            );
          } else {
            scheduleGrooveStep(ctx, ctx.destination, groove, stepInBar, scheduledTime);
          }

          if (stepInBar % 4 === 0) {
            setMenuBeatPulse(true);
            if (menuBeatTimeoutRef.current !== null) {
              clearTimeout(menuBeatTimeoutRef.current);
            }
            menuBeatTimeoutRef.current = window.setTimeout(() => {
              setMenuBeatPulse(false);
            }, 115);
          }

          menuStepCursorRef.current += 1;
          if (menuStepCursorRef.current >= loopBars * 16) {
            menuStepCursorRef.current = 0;
            menuNextStepTimeRef.current += loopBars * barDur;
          }
        }
      };

      menuSchedulerRef.current = window.setInterval(tick, 25);
    },
    [ensureAudio, previewTrackId, savedGrooves, savedSongs, stopMusicPreview]
  );

  const setPlayerPoseTimed = useCallback((pose: CharacterPose, ms = 320) => {
    setPlayerPose(pose);
    if (plyPoseTimeoutRef.current !== null) clearTimeout(plyPoseTimeoutRef.current);
    plyPoseTimeoutRef.current = window.setTimeout(() => {
      setPlayerPose('idle');
    }, ms);
  }, []);

  const setOppPoseTimed = useCallback((pose: CharacterPose, ms = 320) => {
    setOppPose(pose);
    if (oppPoseTimeoutRef.current !== null) clearTimeout(oppPoseTimeoutRef.current);
    oppPoseTimeoutRef.current = window.setTimeout(() => {
      setOppPose('idle');
    }, ms);
  }, []);

  const saveRoundRecord = useCallback(
    (track: TrackDefinition, diff: Difficulty) => {
      const c = countsRef.current;
      const totalHits = c.sick + c.good + c.bad + c.miss;
      const acc =
        totalHits === 0
          ? 100
          : ((c.sick * 1 + c.good * 0.8 + c.bad * 0.45) / totalHits) * 100;
      const roundedAcc = Math.round(acc * 10) / 10;
      const rank = computeRank(roundedAcc, c.miss);
      const key = `${track.id}:${diff}`;

      setRecords((prev) => {
        const existing = prev[key];
        const nextBestScore = Math.max(existing?.bestScore ?? 0, scoreRef.current);
        const nextBestAcc = Math.max(existing?.bestAccuracy ?? 0, roundedAcc);
        const nextMaxCombo = Math.max(existing?.maxCombo ?? 0, maxComboRef.current);
        const rankOrder = ['S', 'A', 'B', 'C', 'D'];
        const nextRank =
          !existing || rankOrder.indexOf(rank) < rankOrder.indexOf(existing.rank)
            ? rank
            : existing.rank;

        return {
          ...prev,
          [key]: {
            bestScore: nextBestScore,
            bestAccuracy: nextBestAcc,
            maxCombo: nextMaxCombo,
            rank: nextRank,
          },
        };
      });
    },
    []
  );

  const runLoops = useCallback(
    (track: TrackDefinition, groove: CustomGrooveConfig) => {
      const ctx = ensureAudio();
      stopEngineLoops();

      const stepDur = 60 / track.bpm / 4;
      const barDur = stepDur * 16;
      const beatDur = 60 / track.bpm;
      const lookaheadSec = 0.14;

      // Audio lookahead scheduler for backing groove + opponent vocals
      const scheduleTick = () => {
        if (gameStateRef.current !== 'PLAYING') return;
        const nowSong = ctx.currentTime - songStartAudioTimeRef.current;
        const targetSong = nowSong + lookaheadSec;

        // Schedule 16th-note groove steps (only from t >= 0)
        while (true) {
          const stepIdx = scheduledStepCursorRef.current;
          const bar = Math.floor(stepIdx / 16);
          const stepInBar = stepIdx % 16;
          const swingAmt = activeMusicRef.current
            ? activeMusicRef.current.kit === 'phonk'
              ? 0.04
              : 0.1
            : groove.swing;
          const stepSongTime = stepTimeWithSwing(bar * barDur, stepInBar, stepDur, swingAmt);
          if (stepSongTime > targetSong) break;

          const audioTime = songStartAudioTimeRef.current + stepSongTime;
          if (audioTime >= ctx.currentTime - 0.02) {
            if (activeMusicRef.current) {
              scheduleCompositionStep(
                ctx,
                ctx.destination,
                activeMusicRef.current,
                bar,
                stepInBar,
                audioTime,
                false
              );
            } else {
              scheduleGrooveStep(ctx, ctx.destination, groove, stepInBar, audioTime);
            }
          }
          scheduledStepCursorRef.current += 1;
        }

        // Schedule opponent vocal notes cleanly
        const notes = notesRef.current;
        while (scheduledOppNoteIdxRef.current < notes.length) {
          const n = notes[scheduledOppNoteIdxRef.current];
          if (n.time > targetSong) break;
          if (n.side === 'opponent' && !n.hit) {
            const audioTime = songStartAudioTimeRef.current + n.time;
            if (audioTime >= ctx.currentTime - 0.02) {
              triggerCharacterVocal(
                ctx,
                ctx.destination,
                audioTime,
                track.rootMidi + 12 + n.pitchOffset,
                Math.max(0.14, n.duration),
                'opponent',
                n.lane
              );
            }
          }
          scheduledOppNoteIdxRef.current += 1;
        }
      };

      schedulerIntervalRef.current = window.setInterval(scheduleTick, 25);
      scheduleTick();

      // Visual & Gameplay frame loop
      let lastFramePerf = performance.now();
      const frame = (nowPerf: number) => {
        if (gameStateRef.current !== 'PLAYING') return;

        const dtFrame = Math.min(0.05, (nowPerf - lastFramePerf) / 1000);
        lastFramePerf = nowPerf;

        const nowSong = ctx.currentTime - songStartAudioTimeRef.current;
        songTimeRef.current = nowSong;
        setSongProgress(Math.max(0, Math.min(1, nowSong / track.durationSec)));

        // Countdown banner before t=0
        if (nowSong < 0) {
          const beatsLeft = Math.ceil(-nowSong / beatDur);
          setCountdownText(beatsLeft > 0 ? String(beatsLeft) : 'GO!');
        } else if (nowSong < 0.45) {
          setCountdownText('GO!');
        } else {
          setCountdownText('');
        }

        // Beat bounce pulse
        if (nowSong >= 0) {
          const beatIdx = Math.floor(nowSong / beatDur);
          if (beatIdx !== lastBeatIndexRef.current) {
            lastBeatIndexRef.current = beatIdx;
            setBeatPulse(true);
            window.setTimeout(() => setBeatPulse(false), 120);
          }
        }

        const notes = notesRef.current;
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i];

          // Opponent visual trigger right on note time
          if (n.side === 'opponent' && !n.hit && nowSong >= n.time) {
            n.hit = true;
            setOppPoseTimed(POSE_BY_LANE[n.lane], Math.max(240, n.duration * 1000 + 180));
            oppPressedLanesRef.current[n.lane] = true;
            hitFlashesRef.current.push({
              lane: n.lane,
              side: 'opponent',
              createdAt: nowPerf,
              color: LANE_COLORS[n.lane],
            });
            window.setTimeout(() => {
              oppPressedLanesRef.current[n.lane] = false;
            }, Math.max(120, n.duration * 1000));
          }

          // Botplay auto-hit if enabled
          if (botplayRef.current && n.side === 'player' && !n.hit && !n.missed && nowSong >= n.time) {
            n.hit = true;
            if (n.duration > 0.05) n.holding = true;
            triggerCharacterVocal(
              ctx,
              ctx.destination,
              ctx.currentTime,
              track.rootMidi + 12 + n.pitchOffset,
              Math.max(0.14, n.duration),
              'player',
              n.lane
            );
            setPlayerPoseTimed(POSE_BY_LANE[n.lane], 260);
            pressedLanesRef.current[n.lane] = true;
            hitFlashesRef.current.push({
              lane: n.lane,
              side: 'player',
              createdAt: nowPerf,
              color: LANE_COLORS[n.lane],
            });
            window.setTimeout(() => {
              pressedLanesRef.current[n.lane] = false;
            }, Math.max(120, n.duration * 1000));
            scoreRef.current += 350;
            comboRef.current += 1;
            maxComboRef.current = Math.max(maxComboRef.current, comboRef.current);
            countsRef.current = { ...countsRef.current, sick: countsRef.current.sick + 1 };
            setScore(scoreRef.current);
            setCombo(comboRef.current);
            setMaxCombo(maxComboRef.current);
            setCounts(countsRef.current);
            setLastJudgment({ kind: 'Sick!', key: nowPerf });
          }

          // Sustain hold progress
          if (n.side === 'player' && n.holding) {
            if (nowSong >= n.time + n.duration) {
              n.holding = false;
            } else if (pressedLanesRef.current[n.lane] || botplayRef.current) {
              scoreRef.current += Math.round(dtFrame * 240);
              setScore(scoreRef.current);
            } else {
              n.holding = false;
            }
          }

          // Missed player note detection (>150ms late)
          if (n.side === 'player' && !n.hit && !n.missed && nowSong > n.time + 0.155) {
            n.missed = true;
            comboRef.current = 0;
            countsRef.current = { ...countsRef.current, miss: countsRef.current.miss + 1 };
            healthRef.current = Math.max(0, healthRef.current - 9);
            setCombo(0);
            setCounts(countsRef.current);
            setHealth(healthRef.current);
            setLastJudgment({ kind: 'Miss', key: nowPerf });
            setPlayerPoseTimed('miss', 320);
            triggerMissSound(ctx, ctx.destination, ctx.currentTime);

            if (healthRef.current <= 0 && !botplayRef.current) {
              stopEngineLoops();
              setGameState('GAME_OVER');
              return;
            }
          }
        }

        // Check song completion
        if (nowSong >= track.durationSec) {
          stopEngineLoops();
          setPlayerPose('victory');
          if (!botplayRef.current) {
            saveRoundRecord(track, activeDifficultyRef.current);
          }
          setGameState('ROUND_SUMMARY');
          return;
        }

        engineRafRef.current = requestAnimationFrame(frame);
      };

      engineRafRef.current = requestAnimationFrame(frame);
    },
    [ensureAudio, saveRoundRecord, setOppPoseTimed, setPlayerPoseTimed, stopEngineLoops]
  );

  const startBattle = useCallback(
    (
      trackOverride?: TrackDefinition,
      musicOverride?: MusicComposition,
      grooveOverride?: CustomGrooveConfig
    ) => {
      const track = trackOverride ?? selectedTrack;
      const musicComp =
        musicOverride ??
        (track.customMusicId
          ? savedSongs.find((s) => s.id === track.customMusicId)
          : undefined);
      const customGroove =
        grooveOverride ??
        (track.customGrooveId
          ? savedGrooves.find((g) => g.id === track.customGrooveId)
          : undefined);
      const groove = customGroove ?? trackToGrooveConfig(track);

      activeTrackRef.current = track;
      activeGrooveRef.current = groove;
      activeMusicRef.current = musicComp ?? null;
      activeDifficultyRef.current = difficulty;

      const ctx = ensureAudio();
      stopMusicPreview();
      stopEngineLoops();

      const chart = musicComp
        ? generateCompositionChart(musicComp, difficulty, track.durationSec)
        : generateTrackChart(track, difficulty);
      notesRef.current = chart;
      scheduledStepCursorRef.current = 0;
      scheduledOppNoteIdxRef.current = 0;
      lastBeatIndexRef.current = -1;
      hitFlashesRef.current = [];
      pressedLanesRef.current = { 0: false, 1: false, 2: false, 3: false };
      oppPressedLanesRef.current = { 0: false, 1: false, 2: false, 3: false };

      scoreRef.current = 0;
      comboRef.current = 0;
      maxComboRef.current = 0;
      healthRef.current = 55;
      countsRef.current = { sick: 0, good: 0, bad: 0, miss: 0 };

      setScore(0);
      setCombo(0);
      setMaxCombo(0);
      setHealth(55);
      setCounts({ sick: 0, good: 0, bad: 0, miss: 0 });
      setLastJudgment(null);
      setSongProgress(0);
      setPlayerPose('idle');
      setOppPose('idle');

      // 3-beat countdown before beat 0
      const beatDur = 60 / track.bpm;
      const leadInSec = beatDur * 3;
      const startAudioTime = ctx.currentTime + 0.08 + leadInSec;
      songStartAudioTimeRef.current = startAudioTime;
      songTimeRef.current = -leadInSec;

      for (let b = 0; b < 4; b++) {
        triggerCountdownBeep(ctx, ctx.destination, startAudioTime - (3 - b) * beatDur, b === 3);
      }

      gameStateRef.current = 'PLAYING';
      setGameState('PLAYING');
      setAppView('battle');
      runLoops(track, groove);
    },
    [difficulty, ensureAudio, runLoops, savedGrooves, savedSongs, selectedTrack, stopEngineLoops, stopMusicPreview]
  );

  const pauseBattle = useCallback(() => {
    if (gameStateRef.current !== 'PLAYING') return;
    pausedAtSongTimeRef.current = songTimeRef.current;
    stopEngineLoops();
    setGameState('PAUSED');
  }, [stopEngineLoops]);

  const resumeBattle = useCallback(() => {
    if (gameStateRef.current !== 'PAUSED') return;
    const ctx = ensureAudio();
    const resumeOffset = pausedAtSongTimeRef.current;
    songStartAudioTimeRef.current = ctx.currentTime - resumeOffset;
    const stepDur = 60 / activeTrackRef.current.bpm / 4;
    scheduledStepCursorRef.current = Math.max(0, Math.floor(resumeOffset / stepDur));
    // Advance opponent audio cursor past already-passed notes
    const notes = notesRef.current;
    let idx = 0;
    while (idx < notes.length && notes[idx].time < resumeOffset) idx++;
    scheduledOppNoteIdxRef.current = idx;

    gameStateRef.current = 'PLAYING';
    setGameState('PLAYING');
    runLoops(activeTrackRef.current, activeGrooveRef.current);
  }, [ensureAudio, runLoops]);

  const returnToMenu = useCallback(() => {
    stopEngineLoops();
    setCountdownText('');
    setPlayerPose('idle');
    setOppPose('idle');
    setGameState('TITLE_MENU');
  }, [stopEngineLoops]);

  // Player Note Hit Handler
  const handleLanePress = useCallback(
    (lane: Lane) => {
      if (gameStateRef.current !== 'PLAYING') return;
      if (pressedLanesRef.current[lane]) return;
      pressedLanesRef.current[lane] = true;

      const ctx = ensureAudio();
      const nowSong = songTimeRef.current;
      const notes = notesRef.current;

      // Find closest unhit player note in this lane within 160ms
      let bestNote: NoteData | null = null;
      let bestAbs = Infinity;
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        if (n.side !== 'player' || n.lane !== lane || n.hit || n.missed) continue;
        const abs = Math.abs(n.time - nowSong);
        if (abs <= 0.16 && abs < bestAbs) {
          bestAbs = abs;
          bestNote = n;
        }
      }

      if (bestNote) {
        bestNote.hit = true;
        if (bestNote.duration > 0.05) {
          bestNote.holding = true;
        }

        let kind: JudgmentKind = 'Bad';
        let pts = 75;
        let hpDelta = -1;
        if (bestAbs <= 0.055) {
          kind = 'Sick!';
          pts = 350;
          hpDelta = 4.5;
          countsRef.current = { ...countsRef.current, sick: countsRef.current.sick + 1 };
        } else if (bestAbs <= 0.105) {
          kind = 'Good';
          pts = 200;
          hpDelta = 2.5;
          countsRef.current = { ...countsRef.current, good: countsRef.current.good + 1 };
        } else {
          countsRef.current = { ...countsRef.current, bad: countsRef.current.bad + 1 };
        }

        comboRef.current += 1;
        maxComboRef.current = Math.max(maxComboRef.current, comboRef.current);
        scoreRef.current += pts + Math.min(100, comboRef.current * 4);
        healthRef.current = Math.max(0, Math.min(100, healthRef.current + hpDelta));

        setScore(scoreRef.current);
        setCombo(comboRef.current);
        setMaxCombo(maxComboRef.current);
        setHealth(healthRef.current);
        setCounts(countsRef.current);
        setLastJudgment({ kind, key: performance.now() });

        triggerCharacterVocal(
          ctx,
          ctx.destination,
          ctx.currentTime,
          activeTrackRef.current.rootMidi + 12 + bestNote.pitchOffset,
          Math.max(0.16, bestNote.duration),
          'player',
          lane
        );

        setPlayerPoseTimed(POSE_BY_LANE[lane], Math.max(260, bestNote.duration * 1000 + 140));
        hitFlashesRef.current.push({
          lane,
          side: 'player',
          createdAt: performance.now(),
          color: LANE_COLORS[lane],
        });
      } else {
        // Ghost tap / miss penalty
        comboRef.current = 0;
        healthRef.current = Math.max(0, healthRef.current - 5);
        countsRef.current = { ...countsRef.current, miss: countsRef.current.miss + 1 };
        setCombo(0);
        setHealth(healthRef.current);
        setCounts(countsRef.current);
        setLastJudgment({ kind: 'Miss', key: performance.now() });
        setPlayerPoseTimed('miss', 260);
        triggerMissSound(ctx, ctx.destination, ctx.currentTime);

        if (healthRef.current <= 0 && !botplayRef.current) {
          stopEngineLoops();
          setGameState('GAME_OVER');
        }
      }
    },
    [ensureAudio, setPlayerPoseTimed, stopEngineLoops]
  );

  const handleLaneRelease = useCallback((lane: Lane) => {
    pressedLanesRef.current[lane] = false;
  }, []);

  // Keyboard Listeners for Rhythm Gameplay
  useEffect(() => {
    const keyToLane = (key: string): Lane | null => {
      switch (key.toLowerCase()) {
        case 'arrowleft':
        case 'a':
          return 0;
        case 'arrowdown':
        case 's':
          return 1;
        case 'arrowup':
        case 'w':
          return 2;
        case 'arrowright':
        case 'd':
          return 3;
        default:
          return null;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (appView !== 'battle') return;
      if (e.repeat) return;

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (gameStateRef.current === 'PLAYING') {
          e.preventDefault();
          pauseBattle();
          return;
        }
        if (gameStateRef.current === 'PAUSED') {
          e.preventDefault();
          resumeBattle();
          return;
        }
      }

      if (e.key.toLowerCase() === 'r' && (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED')) {
        e.preventDefault();
        startBattle(activeTrackRef.current);
        return;
      }

      const lane = keyToLane(e.key);
      if (lane !== null && gameStateRef.current === 'PLAYING') {
        e.preventDefault();
        handleLanePress(lane);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const lane = keyToLane(e.key);
      if (lane !== null) {
        handleLaneRelease(lane);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [appView, handleLanePress, handleLaneRelease, pauseBattle, resumeBattle, startBattle]);

  useEffect(() => {
    return () => {
      stopEngineLoops();
    };
  }, [stopEngineLoops]);

  const handleSaveGroove = (groove: CustomGrooveConfig) => {
    setSavedGrooves((prev) => [groove, ...prev.filter((g) => g.id !== groove.id)]);
  };

  const handleDeleteGroove = (id: string) => {
    setSavedGrooves((prev) => prev.filter((g) => g.id !== id));
    if (selectedTrackId === `custom-${id}`) {
      setSelectedTrackId(BUILTIN_TRACKS[0].id);
    }
  };

  const handleBattleWithGroove = (groove: CustomGrooveConfig) => {
    const isPhonk =
      groove.drums.pattern === 'phonk' ||
      groove.drums.pattern === 'drift' ||
      groove.bass.pattern === 'sub808' ||
      groove.bass.pattern === 'glide808' ||
      groove.guitar.pattern === 'cowbell' ||
      groove.guitar.pattern === 'darkriff';
    const trackDef: TrackDefinition = {
      id: `custom-${groove.id}`,
      title: groove.name,
      subtitle: `Custom stem mix · ${groove.drums.pattern} / ${groove.bass.pattern}`,
      genre: isPhonk ? 'phonk' : 'funk',
      bpm: groove.bpm,
      durationSec: 48,
      rootMidi: groove.rootMidi,
      scale: isPhonk ? [0, 1, 4, 5, 7, 8, 12] : [0, 3, 5, 7, 10, 12],
      opponentId: isPhonk ? 'phonk' : 'custom',
      opponentName: isPhonk ? 'Crimson Cassette' : 'Custom Deck',
      accentColor: isPhonk ? '#EF4444' : '#10B981',
      customGrooveId: groove.id,
    };
    setSelectedTrackId(trackDef.id);
    startBattle(trackDef, undefined, groove);
  };

  const handleSaveSong = (song: MusicComposition) => {
    setSavedSongs((prev) => [song, ...prev.filter((s) => s.id !== song.id)]);
  };

  const handleDeleteSong = (id: string) => {
    setSavedSongs((prev) => prev.filter((s) => s.id !== id));
    if (selectedTrackId === `music-${id}`) {
      setSelectedTrackId(BUILTIN_TRACKS[0].id);
    }
  };

  const handleBattleWithSong = (song: MusicComposition) => {
    const isPhonk = song.kit === 'phonk';
    const trackDef: TrackDefinition = {
      id: `music-${song.id}`,
      title: song.title,
      subtitle: `Original composition · 4-bar ${isPhonk ? 'Phonk' : 'Funk'} (${song.leadTimbre})`,
      genre: isPhonk ? 'phonk' : 'funk',
      bpm: song.bpm,
      durationSec: 48,
      rootMidi: song.rootMidi,
      scale: getCompositionScale(song.kit),
      opponentId: isPhonk ? 'phonk' : 'custom',
      opponentName: isPhonk ? 'Crimson Cassette' : 'Studio Synth',
      accentColor: isPhonk ? '#F43F5E' : '#38BDF8',
      customMusicId: song.id,
    };
    handleSaveSong(song);
    setSelectedTrackId(trackDef.id);
    startBattle(trackDef, song);
  };

  const handleSaveAvatar = (entry: SavedAvatar) => {
    setSavedAvatars((prev) => [entry, ...prev.filter((a) => a.id !== entry.id)]);
  };

  const handleDeleteAvatar = (id: string) => {
    setSavedAvatars((prev) => prev.filter((a) => a.id !== id));
  };

  const handleOpenInMusicMaker = (song: MusicComposition) => {
    setRemixSong(song);
    setAppView('music');
  };

  const switchView = (nextView: AppView) => {
    stopMusicPreview();
    if (nextView !== 'battle' && gameState === 'PLAYING') {
      pauseBattle();
    }
    setAppView(nextView);
  };

  const totalHits = counts.sick + counts.good + counts.bad + counts.miss;
  const liveAccuracy =
    totalHits === 0
      ? 100
      : Math.round(((counts.sick * 1 + counts.good * 0.8 + counts.bad * 0.45) / totalHits) * 1000) / 10;

  const activeBattleTrack =
    gameState === 'TITLE_MENU' ? selectedTrack : activeTrackRef.current;

  const activeHairLabel =
    TOP_STYLES.find((t) => t.id === avatar.topStyle)?.label ?? '3-Point Crown';

  const BLUE_HAIR_STYLES: AvatarTopStyle[] = ['spiky', 'curly', 'bob', 'mohawk'];

  const cycleHairStyle = () => {
    const idx = TOP_STYLES.findIndex((t) => t.id === avatar.topStyle);
    const next = TOP_STYLES[(idx + 1) % TOP_STYLES.length];
    setAvatar((prev) => ({ ...prev, topStyle: next.id }));
  };

  const applyBlueHair = () => {
    setAvatar((prev) => {
      const isElectricBlue = prev.topColor.toLowerCase() === '#0088ff';
      const idx = BLUE_HAIR_STYLES.indexOf(prev.topStyle);
      const nextStyle =
        isElectricBlue && idx !== -1
          ? BLUE_HAIR_STYLES[(idx + 1) % BLUE_HAIR_STYLES.length]
          : 'spiky';
      return {
        ...prev,
        topStyle: nextStyle,
        topColor: '#0088FF',
      };
    });
  };

  const applyTomberryBlueHair = () => {
    setAvatar((prev) => {
      const isTomberryBlueBody =
        prev.bodyShape === 'round' && prev.bodyColor.toLowerCase() === '#2563eb';
      const isTomberryBlueHair = prev.topColor.toLowerCase() === '#2563eb';
      const idx = BLUE_HAIR_STYLES.indexOf(prev.topStyle);
      if (isTomberryBlueBody && isTomberryBlueHair && idx !== -1) {
        const nextStyle = BLUE_HAIR_STYLES[(idx + 1) % BLUE_HAIR_STYLES.length];
        return {
          ...prev,
          topStyle: nextStyle,
          topColor: '#2563EB',
        };
      }
      return TOMBERRY_BLUE_HAIR_AVATAR_CONFIG;
    });
  };

  const isYouAvatarActive =
    avatar.bodyShape === youAvatar.bodyShape &&
    avatar.bodyColor.toLowerCase() === youAvatar.bodyColor.toLowerCase() &&
    avatar.topStyle === youAvatar.topStyle &&
    avatar.topColor.toLowerCase() === youAvatar.topColor.toLowerCase() &&
    avatar.eyeStyle === youAvatar.eyeStyle &&
    (avatar.mouthStyle ?? 'classic') === (youAvatar.mouthStyle ?? 'classic') &&
    avatar.sunglasses === youAvatar.sunglasses &&
    avatar.showMic === youAvatar.showMic &&
    (avatar.accessory ?? 'none') === (youAvatar.accessory ?? 'none');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-150">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0B1020]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand logo & wordmark */}
          <button
            type="button"
            onClick={() => {
              returnToMenu();
              setAppView('battle');
            }}
            className="whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <CrownFunkLogo size={34} showWordmark />
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-4 text-sm font-medium">
            <button
              type="button"
              onClick={() => switchView('battle')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                appView === 'battle'
                  ? 'text-slate-900 dark:text-white border-sky-500 dark:border-sky-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Rhythm Battle
            </button>
            <button
              type="button"
              onClick={() => switchView('discover')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                appView === 'discover'
                  ? 'text-slate-900 dark:text-white border-sky-500 dark:border-sky-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => switchView('music')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                appView === 'music'
                  ? 'text-slate-900 dark:text-white border-sky-500 dark:border-sky-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Music Maker
            </button>
            <button
              type="button"
              onClick={() => switchView('mixer')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                appView === 'mixer'
                  ? 'text-slate-900 dark:text-white border-sky-500 dark:border-sky-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Groove Mixer
            </button>
            <button
              type="button"
              onClick={() => switchView('bass')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                appView === 'bass'
                  ? 'text-slate-900 dark:text-white border-sky-500 dark:border-sky-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Bass Lab
            </button>
            <button
              type="button"
              onClick={() => switchView('avatar')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                appView === 'avatar'
                  ? 'text-slate-900 dark:text-white border-sky-500 dark:border-sky-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Avatar Maker
            </button>
            <button
              type="button"
              onClick={() => switchView('poses')}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                appView === 'poses'
                  ? 'text-slate-900 dark:text-white border-sky-500 dark:border-sky-400'
                  : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Pose Studio
            </button>
          </nav>

          {/* Zone 3: Theme Button + Profile Button + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-[#131B2E] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-sky-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchView('profile')}
              aria-label="Open player profile"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                appView === 'profile'
                  ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-800 dark:text-sky-200'
                  : 'bg-slate-100 dark:bg-[#131B2E] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
              }`}
            >
              <CrownCharacter pose="idle" size={20} showMic={false} avatar={avatar} />
              <span className="hidden sm:inline max-w-[90px] truncate">{profile.displayName}</span>
            </button>

            {appView === 'battle' && gameState === 'PLAYING' ? (
              <button
                type="button"
                onClick={pauseBattle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#131B2E] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-900 dark:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Pause className="w-3.5 h-3.5" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startBattle(selectedTrack)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Start Battle
              </button>
            )}
          </div>
        </div>

        {/* Mobile / tablet sub-navigation row */}
        <div className="flex lg:hidden items-center justify-around overflow-x-auto border-t border-slate-200 dark:border-white/10 px-2 py-2 text-xs font-medium">
          {(
            [
              { id: 'battle', label: 'Battle' },
              { id: 'discover', label: 'Discover' },
              { id: 'music', label: 'Music' },
              { id: 'mixer', label: 'Mixer' },
              { id: 'bass', label: 'Bass' },
              { id: 'avatar', label: 'Avatar' },
              { id: 'poses', label: 'Poses' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchView(item.id)}
              className={`px-2 py-1 rounded-md whitespace-nowrap shrink-0 ${
                appView === item.id
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {appView === 'discover' && (
          <DiscoverMusic
            audioCtxRef={audioCtxRef}
            avatar={avatar}
            savedSongs={savedSongs}
            onSaveSong={handleSaveSong}
            onBattleWithSong={handleBattleWithSong}
            onOpenInMusicMaker={handleOpenInMusicMaker}
            onBackToBattle={() => switchView('battle')}
          />
        )}

        {appView === 'music' && (
          <MusicMaker
            audioCtxRef={audioCtxRef}
            avatar={avatar}
            savedSongs={savedSongs}
            initialSong={remixSong}
            onClearInitialSong={() => setRemixSong(null)}
            onOpenDiscover={() => switchView('discover')}
            onSaveSong={handleSaveSong}
            onDeleteSong={handleDeleteSong}
            onBattleWithSong={handleBattleWithSong}
          />
        )}

        {appView === 'mixer' && (
          <GrooveMixer
            audioCtxRef={audioCtxRef}
            savedGrooves={savedGrooves}
            avatar={avatar}
            generatedBass={bassGroove}
            sendBassNonce={sendBassNonce}
            onOpenBassGenerator={() => switchView('bass')}
            onSaveGroove={handleSaveGroove}
            onDeleteGroove={handleDeleteGroove}
            onBattleWithGroove={handleBattleWithGroove}
          />
        )}

        {appView === 'bass' && (
          <BassGrooveGenerator
            audioCtxRef={audioCtxRef}
            avatar={avatar}
            currentGroove={bassGroove}
            onChangeGroove={setBassGroove}
            onSendToMixer={(next) => {
              setBassGroove(next);
              setSendBassNonce((n) => n + 1);
              switchView('mixer');
            }}
            onSendToMusicMaker={(next) => {
              setBassGroove(next);
              handleOpenInMusicMaker(bassGrooveToMusicComposition(next));
            }}
            onBattleWithBass={(comp) => handleBattleWithSong(comp)}
          />
        )}

        {appView === 'avatar' && (
          <AvatarMaker
            avatar={avatar}
            youAvatar={youAvatar}
            playerName={profile.displayName}
            openVaultNonce={openVaultNonce}
            savedAvatars={savedAvatars}
            onChange={setAvatar}
            onSetAsYou={(next) => {
              setYouAvatar(next);
              setAvatar(next);
            }}
            onSaveAvatar={handleSaveAvatar}
            onDeleteAvatar={handleDeleteAvatar}
            onBattleWithAvatar={() => startBattle(selectedTrack)}
          />
        )}

        {appView === 'profile' && (
          <ProfileView
            profile={profile}
            onUpdateProfile={setProfile}
            avatar={avatar}
            savedAvatars={savedAvatars}
            savedSongs={savedSongs}
            savedGrooves={savedGrooves}
            tracks={allTracks}
            records={records}
            onResetRecords={() => setRecords({})}
            onSelectTrackAndPlay={(track) => {
              setSelectedTrackId(track.id);
              startBattle(track);
            }}
            onOpenAvatarMaker={() => switchView('avatar')}
            onOpenDiscover={() => switchView('discover')}
            onOpenMusicMaker={() => switchView('music')}
            onOpenMixer={() => switchView('mixer')}
          />
        )}

        {appView === 'poses' && <PoseStudio audioCtxRef={audioCtxRef} avatar={avatar} />}

        {appView === 'battle' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {/* TITLE MENU */}
            {gameState === 'TITLE_MENU' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Hero Showcase Stage */}
                <div className="lg:col-span-5 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm dark:shadow-none">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <CrownFunkLogo size={40} showWordmark={false} />
                      <div>
                        <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                          Crown <span className="text-sky-600 dark:text-sky-400">Funk</span>
                        </div>
                        <p className="text-xs font-medium text-sky-600 dark:text-sky-400 mt-1">
                          4-Lane Rhythm Duel · Funk &amp; Phonk
                        </p>
                      </div>
                    </div>
                    <h1
                      className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      Hold the Pocket With Blue Crown
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                      Match incoming directional arrows with Arrow Keys, WASD, or touch pads. Mix custom Funk or Phonk stems, or customize your character&apos;s hair and style.
                    </p>
                  </div>

                  <div className="my-5 flex flex-col items-center justify-center relative py-2">
                    <div
                      className="absolute w-52 h-52 rounded-full blur-2xl pointer-events-none opacity-20"
                      style={{ backgroundColor: avatar.bodyColor }}
                    />
                    <CrownCharacter
                      pose={previewTrackId ? 'victory' : 'idle'}
                      beatPulse={menuBeatPulse}
                      size={225}
                      showMic={avatar.showMic}
                      avatar={avatar}
                    />
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: avatar.bodyColor }}
                      />
                      <span>You · {profile.displayName}</span>
                    </div>

                    {/* Direct You, Hair, Bloppyasberry & Avatar Maker Quick Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => setAvatar(youAvatar)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          isYouAvatarActive
                            ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-700 dark:text-sky-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: youAvatar.bodyColor }}
                        />
                        You
                      </button>
                      <button
                        type="button"
                        onClick={cycleHairStyle}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                      >
                        <Scissors className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        Hair: {activeHairLabel}
                      </button>
                      <button
                        type="button"
                        onClick={applyBlueHair}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          BLUE_HAIR_STYLES.includes(avatar.topStyle) &&
                          avatar.topColor.toLowerCase() === '#0088ff'
                            ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-700 dark:text-sky-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0088FF] shrink-0" />
                        Blue Hair
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatar((prev) =>
                            prev.bodyShape === 'blobby' &&
                            prev.topStyle === 'berryleaf' &&
                            prev.bodyColor === '#EC4899'
                              ? DEFAULT_AVATAR_CONFIG
                              : BLOPPYASBERRY_AVATAR_CONFIG
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          avatar.bodyShape === 'blobby' &&
                          avatar.topStyle === 'berryleaf' &&
                          avatar.bodyColor === '#EC4899'
                            ? 'bg-pink-50 dark:bg-pink-500/20 border-pink-500 dark:border-pink-400 text-pink-700 dark:text-pink-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-pink-500 shrink-0" />
                        Bloppyasberry
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatar((prev) =>
                            prev.bodyShape === 'blobby' &&
                            prev.topStyle === 'berryleaf' &&
                            prev.bodyColor === '#EF4444'
                              ? DEFAULT_AVATAR_CONFIG
                              : TOMBERRY_AVATAR_CONFIG
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          avatar.bodyShape === 'blobby' &&
                          avatar.topStyle === 'berryleaf' &&
                          avatar.bodyColor === '#EF4444'
                            ? 'bg-rose-50 dark:bg-rose-500/20 border-rose-500 dark:border-rose-400 text-rose-700 dark:text-rose-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                        Tomberry
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatar((prev) =>
                            prev.bodyShape === 'round' &&
                            prev.topStyle === 'berryleaf' &&
                            prev.bodyColor === '#2563EB'
                              ? DEFAULT_AVATAR_CONFIG
                              : TOMBERRY_BLUE_AVATAR_CONFIG
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          avatar.bodyShape === 'round' &&
                          avatar.topStyle === 'berryleaf' &&
                          avatar.bodyColor === '#2563EB'
                            ? 'bg-blue-50 dark:bg-blue-500/20 border-blue-500 dark:border-blue-400 text-blue-700 dark:text-blue-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
                        Tomberry Blue
                      </button>
                      <button
                        type="button"
                        onClick={applyTomberryBlueHair}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          avatar.bodyShape === 'round' &&
                          avatar.bodyColor.toLowerCase() === '#2563eb' &&
                          BLUE_HAIR_STYLES.includes(avatar.topStyle) &&
                          avatar.topColor.toLowerCase() === '#2563eb'
                            ? 'bg-blue-50 dark:bg-blue-500/20 border-blue-500 dark:border-blue-400 text-blue-700 dark:text-blue-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#0088FF] to-[#2563EB] shrink-0" />
                        Tomberry Blue Hair
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatar((prev) =>
                            prev.bodyShape === 'round' &&
                            prev.eyeStyle === 'happy' &&
                            prev.mouthStyle === 'dot'
                              ? DEFAULT_AVATAR_CONFIG
                              : SEED_AVATAR_CONFIG
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          avatar.bodyShape === 'round' &&
                          avatar.eyeStyle === 'happy' &&
                          avatar.mouthStyle === 'dot'
                            ? 'bg-amber-50 dark:bg-amber-500/20 border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <img
                          src="/assets/aistudio/01a21815-27c5-7e26-8158-cb68b737e109_bf9fdd40.png"
                          alt="Seed Avatar"
                          referrerPolicy="no-referrer"
                          className="w-4 h-4 rounded-full object-contain shrink-0"
                        />
                        Seed Avatar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatar((prev) =>
                            prev.bodyShape === 'noob'
                              ? DEFAULT_AVATAR_CONFIG
                              : NOOB_ROBLOX_AVATAR_CONFIG
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          avatar.bodyShape === 'noob'
                            ? 'bg-yellow-50 dark:bg-yellow-500/20 border-yellow-500 dark:border-yellow-400 text-yellow-800 dark:text-yellow-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-sm bg-gradient-to-b from-[#F5CD30] via-[#0D69AC] to-[#A4BD47] border border-black/20 shrink-0" />
                        Noob Roblox
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatar((prev) =>
                            prev.bodyShape === 'shield' &&
                            prev.bodyColor === '#10B981' &&
                            prev.topStyle === 'bob' &&
                            prev.eyeStyle === 'starry'
                              ? DEFAULT_AVATAR_CONFIG
                              : VERITY_AVATAR_CONFIG
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                          avatar.bodyShape === 'shield' &&
                          avatar.bodyColor === '#10B981' &&
                          avatar.topStyle === 'bob' &&
                          avatar.eyeStyle === 'starry'
                            ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 dark:border-emerald-400 text-emerald-800 dark:text-emerald-200'
                            : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#10B981] to-[#8B5CF6] shrink-0" />
                        Verity
                      </button>
                      <button
                        type="button"
                        onClick={() => switchView('avatar')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                      >
                        <User className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        Create Avatar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenVaultNonce((n) => n + 1);
                          switchView('avatar');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-500/35 text-xs font-semibold text-sky-700 dark:text-sky-200 transition-colors whitespace-nowrap"
                      >
                        <Grid3x3 className="w-3.5 h-3.5" />
                        2,000 Avatars
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 dark:border-white/10 pt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Controls: A S W D or ← ↓ ↑ →</span>
                    <span>Pause: P or Esc</span>
                  </div>
                </div>

                {/* Track & Settings Panel */}
                <div className="lg:col-span-7 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm dark:shadow-none">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Select Track</h2>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {filteredTracks.length} {genreFilter === 'all' ? 'Total' : genreFilter === 'phonk' ? 'Phonk' : 'Funk'} Tracks
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => switchView('discover')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-500/35 text-xs font-semibold text-sky-700 dark:text-sky-300 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          Discover Music
                        </button>
                        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
                          {([
                            { id: 'all', label: 'All' },
                            { id: 'funk', label: 'Funk' },
                            { id: 'phonk', label: 'Phonk' },
                          ] as const).map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => {
                                setGenreFilter(tab.id);
                                if (tab.id !== 'all' && selectedTrack.genre !== tab.id) {
                                  const firstMatch = allTracks.find((t) => t.genre === tab.id);
                                  if (firstMatch) setSelectedTrackId(firstMatch.id);
                                }
                              }}
                              className={`px-3 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                genreFilter === tab.id
                                  ? 'bg-sky-500 text-slate-950 font-semibold'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                      {filteredTracks.map((track) => {
                        const isSelected = track.id === selectedTrack.id;
                        const isPreviewing = previewTrackId === track.id;
                        const rec = records[`${track.id}:${difficulty}`];
                        return (
                          <div key={track.id} className="flex items-stretch gap-2">
                            <button
                              type="button"
                              onClick={() => toggleMusicPreview(track)}
                              aria-label={isPreviewing ? `Stop ${track.title}` : `Listen to ${track.title}`}
                              title={isPreviewing ? `Stop ${track.title}` : `Listen to ${track.title}`}
                              className={`w-11 shrink-0 rounded-xl border flex items-center justify-center transition-colors ${
                                isPreviewing
                                  ? 'bg-sky-500 border-sky-500 text-slate-950'
                                  : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-sky-400 hover:text-sky-600 dark:hover:text-sky-300'
                              }`}
                            >
                              {isPreviewing ? (
                                <Square className="w-3.5 h-3.5 fill-current" />
                              ) : (
                                <Play className="w-4 h-4 fill-current ml-0.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedTrackId(track.id)}
                              className={`flex-1 min-w-0 text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-4 ${
                                isSelected
                                  ? 'bg-sky-50 dark:bg-sky-500/12 border-sky-500 dark:border-sky-400'
                                  : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: track.accentColor }}
                                  />
                                  <span className="font-bold text-base text-slate-900 dark:text-white truncate">
                                    {track.title}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                                  {track.genre === 'phonk' ? 'Phonk' : 'Funk'} · vs. {track.opponentName} · {track.bpm} BPM · {track.durationSec}s
                                </p>
                              </div>

                              <div className="text-right shrink-0">
                                {rec ? (
                                  <div className="font-mono tabular-nums">
                                    <div className="text-sm font-bold text-sky-600 dark:text-sky-300">
                                      Rank {rec.rank} · {rec.bestScore.toLocaleString()}
                                    </div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                      {rec.bestAccuracy}% · {rec.maxCombo}x
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400 dark:text-slate-500">No record</span>
                                )}
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Music Player Strip */}
                    {(() => {
                      const activePreviewTrack =
                        allTracks.find((t) => t.id === previewTrackId) ?? selectedTrack;
                      const isPlayingMusic = previewTrackId !== null;
                      return (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10 px-3.5 py-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Volume2
                              className={`w-4 h-4 shrink-0 ${
                                isPlayingMusic
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {isPlayingMusic ? `Playing: ${activePreviewTrack.title}` : `Music: ${selectedTrack.title}`}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                                {activePreviewTrack.bpm} BPM · {activePreviewTrack.genre === 'phonk' ? 'Phonk' : 'Funk'}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleMusicPreview(activePreviewTrack)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              isPlayingMusic
                                ? 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25'
                                : 'bg-sky-500/15 border-sky-500/40 text-sky-700 dark:text-sky-300 hover:bg-sky-500/25'
                            }`}
                          >
                            {isPlayingMusic ? (
                              <>
                                <Square className="w-3 h-3 fill-current" />
                                Stop Music
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-current" />
                                Listen
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })()}

                    {/* Difficulty & Gameplay Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-200 dark:border-white/10">
                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                          Difficulty
                        </span>
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
                          {(['Easy', 'Normal', 'Hard'] as Difficulty[]).map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setDifficulty(d)}
                              className={`py-1.5 px-2 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                                difficulty === d
                                  ? 'bg-sky-500 text-slate-950 font-semibold'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                          Scroll Direction
                        </span>
                        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
                          {[
                            { val: false, label: 'Upscroll' },
                            { val: true, label: 'Downscroll' },
                          ].map((opt) => (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setDownscroll(opt.val)}
                              className={`py-1.5 px-2 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                                downscroll === opt.val
                                  ? 'bg-sky-500 text-slate-950 font-semibold'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                          Assist Mode
                        </span>
                        <button
                          type="button"
                          onClick={() => setBotplay((b) => !b)}
                          className={`w-full py-2 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                            botplay
                              ? 'bg-amber-500/20 border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-200'
                              : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {botplay ? 'Botplay: On' : 'Botplay: Off'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => startBattle(selectedTrack)}
                      className="flex-1 py-3 px-5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-base transition-colors whitespace-nowrap"
                    >
                      Start Battle — {selectedTrack.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchView('discover')}
                      className="inline-flex items-center gap-1.5 py-3 px-3.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      Discover Music
                    </button>
                    <button
                      type="button"
                      onClick={() => switchView('music')}
                      className="inline-flex items-center gap-1.5 py-3 px-3.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      <Music2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      Create Music
                    </button>
                    <button
                      type="button"
                      onClick={() => switchView('mixer')}
                      className="py-3 px-3.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      Mix Groove
                    </button>
                    <button
                      type="button"
                      onClick={() => switchView('bass')}
                      className="py-3 px-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 border border-amber-500/40 text-sm font-semibold text-amber-800 dark:text-amber-200 transition-colors whitespace-nowrap"
                    >
                      Bass Generator
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ACTIVE BATTLE STAGE */}
            {gameState !== 'TITLE_MENU' && (
              <div className="space-y-4">
                {/* Compact Battle HUD */}
                <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4 shadow-sm dark:shadow-none">
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-bold text-slate-900 dark:text-white">{activeBattleTrack.title}</span>
                    <span className="text-slate-500 dark:text-slate-400 text-xs">
                      {activeDifficultyRef.current} · {activeBattleTrack.bpm} BPM
                      {botplay ? ' · Botplay' : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-6 font-mono tabular-nums text-sm">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 text-xs mr-1.5">Score</span>
                      <span className="font-bold text-slate-900 dark:text-white">{score.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 text-xs mr-1.5">Combo</span>
                      <span className="font-bold text-sky-600 dark:text-sky-400">{combo}x</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 text-xs mr-1.5">Accuracy</span>
                      <span className="font-bold text-slate-900 dark:text-white">{liveAccuracy}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 text-xs mr-1.5">Misses</span>
                      <span className="font-bold text-rose-600 dark:text-rose-400">{counts.miss}</span>
                    </div>
                  </div>
                </div>

                {/* Song Progress Line */}
                <div className="h-1 w-full bg-slate-200 dark:bg-[#131B2E] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 dark:bg-sky-400 transition-all duration-150"
                    style={{ width: `${Math.round(songProgress * 100)}%` }}
                  />
                </div>

                {/* Stage + Characters + Highway */}
                <div className="relative bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 overflow-hidden shadow-sm dark:shadow-none">
                  {/* Subtle stage floor perspective */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-200/70 dark:from-[#080C18] to-transparent pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Note Highway Overlay */}
                  <div className="relative z-10">
                    <NoteHighway
                      notesRef={notesRef}
                      songTimeRef={songTimeRef}
                      pressedLanesRef={pressedLanesRef}
                      oppPressedLanesRef={oppPressedLanesRef}
                      hitFlashesRef={hitFlashesRef}
                      downscroll={downscroll}
                      scrollSpeed={difficulty === 'Hard' ? 430 : difficulty === 'Normal' ? 370 : 320}
                      isPlaying={gameState === 'PLAYING'}
                      isDark={theme === 'dark'}
                      onLanePress={handleLanePress}
                      onLaneRelease={handleLaneRelease}
                    />
                  </div>

                  {/* Judgment / Countdown Floating Readout */}
                  <div className="relative z-20 h-9 flex items-center justify-center my-1">
                    {countdownText ? (
                      <span className="text-2xl font-display font-extrabold text-sky-600 dark:text-sky-300 tracking-wide">
                        {countdownText}
                      </span>
                    ) : lastJudgment ? (
                      <span
                        key={lastJudgment.key}
                        className={`text-xl font-display font-extrabold tracking-tight ${
                          lastJudgment.kind === 'Sick!'
                            ? 'text-sky-600 dark:text-sky-300'
                            : lastJudgment.kind === 'Good'
                              ? 'text-emerald-600 dark:text-emerald-300'
                              : lastJudgment.kind === 'Bad'
                                ? 'text-amber-600 dark:text-amber-300'
                                : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {lastJudgment.kind} {combo > 1 && lastJudgment.kind !== 'Miss' ? `${combo}x` : ''}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Get ready to match the pattern
                      </span>
                    )}
                  </div>

                  {/* Characters Facing Off */}
                  <div className="relative z-10 grid grid-cols-2 gap-4 items-end pt-1">
                    <div className="flex flex-col items-center">
                      <OpponentCharacter
                        opponentId={activeBattleTrack.opponentId}
                        pose={oppPose}
                        beatPulse={beatPulse}
                        size={175}
                      />
                      <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {activeBattleTrack.opponentName}
                      </span>
                    </div>
                    <div className="flex flex-col items-center">
                      <CrownCharacter
                        pose={playerPose}
                        beatPulse={beatPulse}
                        size={185}
                        showMic={avatar.showMic}
                        avatar={avatar}
                      />
                      <span className="mt-1 text-xs font-bold text-sky-600 dark:text-sky-400">
                        You · {profile.displayName}
                      </span>
                    </div>
                  </div>

                  {/* Health Bar */}
                  <div className="relative z-20 mt-4 pt-3 border-t border-slate-200 dark:border-white/10">
                    <HealthBar
                      health={health}
                      opponentName={activeBattleTrack.opponentName}
                      opponentId={activeBattleTrack.opponentId}
                      playerName={profile.displayName}
                      playerColor={avatar.bodyColor}
                    />
                  </div>

                  {/* PAUSED MODAL OVERLAY */}
                  {gameState === 'PAUSED' && (
                    <div className="absolute inset-0 z-30 bg-slate-900/60 dark:bg-[#0B1020]/85 backdrop-blur-sm flex items-center justify-center p-6">
                      <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/15 rounded-2xl p-6 w-full max-w-sm text-center space-y-4 shadow-xl">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Game Paused</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {activeBattleTrack.title} · {activeDifficultyRef.current}
                        </p>
                        <div className="space-y-2.5 pt-2">
                          <button
                            type="button"
                            onClick={resumeBattle}
                            className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
                          >
                            Resume Battle
                          </button>
                          <button
                            type="button"
                            onClick={() => startBattle(activeBattleTrack)}
                            className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200 font-medium text-sm transition-colors"
                          >
                            Restart Track
                          </button>
                          <button
                            type="button"
                            onClick={returnToMenu}
                            className="w-full py-2.5 px-4 rounded-xl bg-transparent hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium text-sm transition-colors"
                          >
                            Back to Menu
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ROUND SUMMARY OVERLAY */}
                  {gameState === 'ROUND_SUMMARY' && (
                    <div className="absolute inset-0 z-30 bg-slate-900/65 dark:bg-[#0B1020]/88 backdrop-blur-sm flex items-center justify-center p-6">
                      <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/15 rounded-2xl p-6 sm:p-8 w-full max-w-md space-y-5 shadow-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-medium text-sky-600 dark:text-sky-400">Stage Clear</p>
                            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                              {activeBattleTrack.title}
                            </h2>
                          </div>
                          <div className="text-right font-mono tabular-nums">
                            <span className="text-xs text-slate-500 dark:text-slate-400 block">Rank</span>
                            <span className="text-3xl font-extrabold text-sky-600 dark:text-sky-400">
                              {computeRank(liveAccuracy, counts.miss)}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10 rounded-xl p-4 font-mono tabular-nums text-center">
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Score</div>
                            <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                              {score.toLocaleString()}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Accuracy</div>
                            <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                              {liveAccuracy}%
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Max Combo</div>
                            <div className="text-base font-bold text-sky-600 dark:text-sky-400 mt-0.5">
                              {maxCombo}x
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums text-xs">
                          <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
                            <div className="text-sky-600 dark:text-sky-300 font-bold">{counts.sick}</div>
                            <div className="text-slate-500 dark:text-slate-400 mt-0.5">Sick!</div>
                          </div>
                          <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
                            <div className="text-emerald-600 dark:text-emerald-300 font-bold">{counts.good}</div>
                            <div className="text-slate-500 dark:text-slate-400 mt-0.5">Good</div>
                          </div>
                          <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
                            <div className="text-amber-600 dark:text-amber-300 font-bold">{counts.bad}</div>
                            <div className="text-slate-500 dark:text-slate-400 mt-0.5">Bad</div>
                          </div>
                          <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10">
                            <div className="text-rose-600 dark:text-rose-400 font-bold">{counts.miss}</div>
                            <div className="text-slate-500 dark:text-slate-400 mt-0.5">Miss</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => startBattle(activeBattleTrack)}
                            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Play Again
                          </button>
                          <button
                            type="button"
                            onClick={returnToMenu}
                            className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200 font-medium text-sm transition-colors whitespace-nowrap"
                          >
                            Track Select
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* GAME OVER OVERLAY */}
                  {gameState === 'GAME_OVER' && (
                    <div className="absolute inset-0 z-30 bg-slate-900/70 dark:bg-[#0B1020]/90 backdrop-blur-sm flex items-center justify-center p-6">
                      <div className="bg-white dark:bg-[#131B2E] border border-rose-500/35 rounded-2xl p-6 sm:p-8 w-full max-w-sm text-center space-y-4 shadow-xl">
                        <h2 className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">Out of Rhythm</h2>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          Your health dropped to 0%. Catch the opponent&apos;s phrase and try again.
                        </p>
                        <div className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                          Score {score.toLocaleString()} · Max Combo {maxCombo}x
                        </div>
                        <div className="flex flex-col gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => startBattle(activeBattleTrack)}
                            className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
                          >
                            Retry Track
                          </button>
                          <button
                            type="button"
                            onClick={returnToMenu}
                            className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-200 font-medium text-sm transition-colors"
                          >
                            Back to Menu
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
