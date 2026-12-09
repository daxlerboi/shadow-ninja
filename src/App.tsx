/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { GameScreen, SavedProgress, GameSettings, LevelData, PlayerStats, UpgradeLevels } from './types/game';
import { SaveSystem } from './game/SaveSystem';
import { InputManager } from './game/InputManager';
import { LevelGenerator } from './levels/levelGenerator';
import { GameEngine } from './game/GameEngine';
import { audioManager } from './game/AudioManager';

import { MainMenu } from './components/MainMenu';
import { LevelSelector } from './components/LevelSelector';
import { UpgradesMenu } from './components/UpgradesMenu';
import { GameHUD } from './components/GameHUD';
import { MobileControls } from './components/MobileControls';
import { PauseMenu } from './components/PauseMenu';
import { SettingsMenu } from './components/SettingsMenu';
import { CreditsModal } from './components/CreditsModal';
import { GameOver } from './components/GameOver';
import { VictoryScreen } from './components/VictoryScreen';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [returnScreen, setReturnScreen] = useState<GameScreen>('menu');
  const [progress, setProgress] = useState<SavedProgress>(() => SaveSystem.loadProgress());
  const [settings, setSettings] = useState<GameSettings>(() => SaveSystem.loadSettings());
  const [currentWorldId, setCurrentWorldId] = useState<number>(1);
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [activeLevelData, setActiveLevelData] = useState<LevelData>(() => LevelGenerator.getLevel(1, 1));
  const [isPortraitMobile, setIsPortraitMobile] = useState<boolean>(false);

  const [stats, setStats] = useState<PlayerStats>({
    health: 3,
    maxHealth: 3,
    lives: 3,
    score: 0,
    coins: 0,
    scrollsFound: 0,
    totalScrolls: 3,
    crystalsCollected: 0,
    guardiansRescued: 0,
    dashCooldownRatio: 0,
    shurikenCooldownRatio: 0,
    comboCount: 0,
  });
  const [victoryInfo, setVictoryInfo] = useState<{ stats: PlayerStats; walletAdded: number } | null>(null);
  const [bossHealth, setBossHealth] = useState<{ current: number; max: number; name: string } | undefined>(undefined);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const pendingStartRafRef = useRef<number | null>(null);
  const inputManagerRef = useRef<InputManager>(new InputManager());

  const hasSavedGame = useMemo(() => Object.keys(progress.levelScores).length > 0, [progress.levelScores]);

  useEffect(() => {
    audioManager.setVolumes(settings.masterVolume, settings.sfxVolume, settings.musicVolume);
    if (engineRef.current) {
      engineRef.current.setGraphicsQuality(settings.graphicsQuality);
    }
  }, [settings]);

  // Keep the music scheduler aligned with the actual game screen.
  useEffect(() => {
    if (screen === 'playing') {
      audioManager.resumeMusic();
    } else if (screen === 'paused') {
      audioManager.pauseMusic();
    } else {
      audioManager.stopMusic();
    }
  }, [screen]);

  const stopActiveEngine = useCallback(() => {
    if (pendingStartRafRef.current !== null) {
      cancelAnimationFrame(pendingStartRafRef.current);
      pendingStartRafRef.current = null;
    }
    if (engineRef.current) {
      engineRef.current.dispose();
      engineRef.current = null;
    }
    inputManagerRef.current.resetTouch();
  }, []);

  // Auto-pause when tab/app goes to background on mobile or desktop
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && screen === 'playing') {
        if (engineRef.current) {
          engineRef.current.stop();
        }
        inputManagerRef.current.resetTouch();
        setScreen('paused');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [screen]);

  useEffect(() => {
    const checkOrientation = () => {
      const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
      setIsPortraitMobile(isTouchDevice && window.innerHeight > window.innerWidth);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    const inputMgr = inputManagerRef.current;

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      stopActiveEngine();
      inputMgr.dispose();
      audioManager.stopMusic();
    };
  }, [stopActiveEngine]);

  const startLevel = (worldId: number, levelId: number, latestProgress: SavedProgress = progress) => {
    // Android Chrome supports locking orientation after a user gesture; fullscreen
    // also hides browser chrome so the game can use the full landscape viewport.
    const root = document.documentElement;
    const lockLandscape = () => {
      const orientation = window.screen.orientation as ScreenOrientation & {
        lock?: (value: 'landscape') => Promise<void>;
      };
      if (orientation.lock) {
        void orientation.lock('landscape').catch(() => undefined);
      }
    };
    if (!document.fullscreenElement && root.requestFullscreen) {
      void root.requestFullscreen().then(lockLandscape).catch(lockLandscape);
    } else {
      lockLandscape();
    }

    stopActiveEngine();
    audioManager.startMusic();

    const levelData = LevelGenerator.getLevel(worldId, levelId);
    setCurrentWorldId(worldId);
    setCurrentLevelId(levelId);
    setActiveLevelData(levelData);
    setVictoryInfo(null);
    setBossHealth(undefined);
    setScreen('playing');

    pendingStartRafRef.current = requestAnimationFrame(() => {
      pendingStartRafRef.current = null;
      if (!canvasRef.current) return;

      const engine = new GameEngine(
        canvasRef.current,
        levelData,
        inputManagerRef.current,
        latestProgress.upgrades,
        settings.graphicsQuality,
        () => {
          engine.stop();
          inputManagerRef.current.resetTouch();
          setScreen('paused');
        },
        () => {
          engine.stop();
          inputManagerRef.current.resetTouch();
          setScreen('gameOver');
        },
        (finalStats) => {
          engine.stop();
          inputManagerRef.current.resetTouch();
          const result = SaveSystem.recordLevelComplete(
            worldId,
            levelId,
            finalStats.score,
            finalStats.coins,
            finalStats.scrollsFound,
            finalStats.crystalsCollected,
            finalStats.guardiansRescued
          );
          setProgress(result.progress);
          setVictoryInfo({ stats: finalStats, walletAdded: result.coinsAddedToWallet });
          setScreen('victory');
        },
        (newStats, bHealth) => {
          setStats(newStats);
          setBossHealth(bHealth);
        }
      );

      engine.start();
      engineRef.current = engine;
    });
  };

  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.stop();
    }
    inputManagerRef.current.resetTouch();
    setScreen('paused');
  };

  const handleResume = () => {
    setScreen('playing');
    if (engineRef.current) {
      engineRef.current.start();
    }
  };

  const handleRestart = () => {
    startLevel(currentWorldId, currentLevelId);
  };

  const handleReturnMenu = () => {
    stopActiveEngine();
    setScreen('menu');
  };

  const handleUpgrade = (key: keyof UpgradeLevels) => {
    const res = SaveSystem.purchaseUpgrade(key);
    if (res.success) {
      setProgress(res.progress);
    }
  };

  return (
    <div className="fixed inset-0 w-[100dvw] h-[100dvh] bg-[#050508] overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full block ${
          screen !== 'playing' && screen !== 'menu' ? 'filter blur-sm brightness-50' : ''
        }`}
      />

      {screen === 'playing' && (
        <>
          <GameHUD
            stats={stats}
            levelData={activeLevelData}
            onPause={handlePause}
            bossHealth={bossHealth}
          />
          {isPortraitMobile && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-[#050508]/95 px-8 text-center text-stone-100">
              <div className="text-6xl text-amber-400" aria-hidden="true">↻</div>
              <h2 className="font-display text-2xl font-bold">Rotate your phone</h2>
              <p className="max-w-xs text-sm leading-relaxed text-stone-300">
                Shadow Ninja is designed to be played horizontally. Turn your phone sideways to continue.
              </p>
            </div>
          )}
          {settings.onScreenControls && (
            <MobileControls
              inputManager={inputManagerRef.current}
              opacity={settings.touchControlsOpacity}
              dashCooldownRatio={stats.dashCooldownRatio}
              shurikenCooldownRatio={stats.shurikenCooldownRatio}
            />
          )}
        </>
      )}

      {screen === 'menu' && (
        <MainMenu
          onStartGame={() => {
            let wId = 1;
            let lId = 1;
            for (let w = 5; w >= 1; w--) {
              if (progress.unlockedLevels[w]) {
                wId = w;
                lId = progress.unlockedLevels[w];
                break;
              }
            }
            startLevel(wId, lId);
          }}
          onOpenLevelSelect={() => setScreen('levelSelect')}
          onOpenUpgrades={() => {
            setReturnScreen('menu');
            setScreen('upgrades');
          }}
          onOpenSettings={() => {
            setReturnScreen('menu');
            setScreen('settings');
          }}
          onOpenCredits={() => setScreen('credits')}
          hasSavedGame={hasSavedGame}
          totalCoins={progress.totalCoins}
          crystalsCollected={progress.crystalsCollected}
        />
      )}

      {screen === 'levelSelect' && (
        <LevelSelector
          progress={progress}
          onSelectLevel={(wId, lId) => startLevel(wId, lId)}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'upgrades' && (
        <UpgradesMenu
          progress={progress}
          onUpgrade={handleUpgrade}
          onBack={() => setScreen(returnScreen)}
        />
      )}

      {screen === 'settings' && (
        <SettingsMenu
          settings={settings}
          onSaveSettings={(newSettings) => {
            setSettings(newSettings);
            SaveSystem.saveSettings(newSettings);
          }}
          onResetProgress={() => {
            const fresh = SaveSystem.resetProgress();
            setProgress(fresh);
          }}
          onBack={() => setScreen(returnScreen)}
        />
      )}

      {screen === 'credits' && <CreditsModal onBack={() => setScreen('menu')} />}

      {screen === 'paused' && (
        <PauseMenu
          onResume={handleResume}
          onRestart={handleRestart}
          onOpenSettings={() => {
            setReturnScreen('paused');
            setScreen('settings');
          }}
          onReturnMenu={handleReturnMenu}
        />
      )}

      {screen === 'gameOver' && (
        <GameOver
          onRetry={handleRestart}
          onLevelSelect={() => {
            stopActiveEngine();
            setScreen('levelSelect');
          }}
        />
      )}

      {screen === 'victory' && victoryInfo && (
        <VictoryScreen
          score={victoryInfo.stats.score}
          coins={victoryInfo.stats.coins}
          walletCoinsAdded={victoryInfo.walletAdded}
          scrollsFound={victoryInfo.stats.scrollsFound}
          totalScrolls={victoryInfo.stats.totalScrolls}
          crystals={victoryInfo.stats.crystalsCollected}
          hasNextLevel={currentLevelId < 5 || currentWorldId < 5}
          onNextLevel={() => {
            if (currentLevelId < 5) {
              startLevel(currentWorldId, currentLevelId + 1);
            } else if (currentWorldId < 5) {
              startLevel(currentWorldId + 1, 1);
            }
          }}
          onOpenDojo={() => {
            setReturnScreen('victory');
            setScreen('upgrades');
          }}
          onLevelSelect={() => {
            stopActiveEngine();
            setScreen('levelSelect');
          }}
        />
      )}
    </div>
  );
}
