/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { GameScreen, SavedProgress, GameSettings, LevelData, PlayerStats } from './types/game';
import { SaveSystem } from './game/SaveSystem';
import { InputManager } from './game/InputManager';
import { LevelGenerator } from './levels/levelGenerator';
import { GameEngine } from './game/GameEngine';
import { audioManager } from './game/AudioManager';

import { MainMenu } from './components/MainMenu';
import { LevelSelector } from './components/LevelSelector';
import { GameHUD } from './components/GameHUD';
import { MobileControls } from './components/MobileControls';
import { PauseMenu } from './components/PauseMenu';
import { SettingsMenu } from './components/SettingsMenu';
import { GameOver } from './components/GameOver';
import { VictoryScreen } from './components/VictoryScreen';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [progress, setProgress] = useState<SavedProgress>(SaveSystem.loadProgress());
  const [settings, setSettings] = useState<GameSettings>(SaveSystem.loadSettings());
  const [currentWorldId, setCurrentWorldId] = useState<number>(1);
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [stats, setStats] = useState<PlayerStats>({
    health: 3,
    maxHealth: 3,
    lives: 3,
    score: 0,
    coins: 0,
    crystalsCollected: 0,
  });
  const [bossHealth, setBossHealth] = useState<{ current: number; max: number; name: string } | undefined>(undefined);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const inputManagerRef = useRef<InputManager>(new InputManager());

  useEffect(() => {
    audioManager.setVolumes(settings.masterVolume, settings.sfxVolume, settings.musicVolume);
  }, [settings]);

  // Start Level handler
  const startLevel = (worldId: number, levelId: number) => {
    setCurrentWorldId(worldId);
    setCurrentLevelId(levelId);
    setScreen('playing');

    setTimeout(() => {
      if (canvasRef.current) {
        if (engineRef.current) {
          engineRef.current.stop();
        }

        const levelData = LevelGenerator.getLevel(worldId, levelId);
        const engine = new GameEngine(
          canvasRef.current,
          levelData,
          inputManagerRef.current,
          () => {
            // On Game Over
            engine.stop();
            setScreen('gameOver');
          },
          () => {
            // On Victory
            engine.stop();
            const updated = SaveSystem.recordLevelComplete(worldId, levelId, stats.score, stats.coins, stats.crystalsCollected);
            setProgress(updated);
            setScreen('victory');
          },
          (newStats, bHealth) => {
            setStats({ ...newStats });
            setBossHealth(bHealth);
          }
        );

        engine.start();
        engineRef.current = engine;
      }
    }, 50);
  };

  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.stop();
    }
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

  return (
    <div className="relative w-screen h-screen bg-slate-950 overflow-hidden font-sans select-none">
      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full block ${screen !== 'playing' ? 'filter blur-sm brightness-50' : ''}`}
      />

      {/* In-Game HUD & Controls during playing */}
      {screen === 'playing' && (
        <>
          <GameHUD
            stats={stats}
            levelData={LevelGenerator.getLevel(currentWorldId, currentLevelId)}
            onPause={handlePause}
            bossHealth={bossHealth}
          />
          {settings.onScreenControls && (
            <MobileControls inputManager={inputManagerRef.current} opacity={settings.touchControlsOpacity} />
          )}
        </>
      )}

      {/* Menus and Overlays */}
      {screen === 'menu' && (
        <MainMenu
          onStartGame={() => {
            // Start at highest unlocked level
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
          onOpenSettings={() => setScreen('settings')}
          hasSavedGame={Object.keys(progress.levelScores).length > 0}
        />
      )}

      {screen === 'levelSelect' && (
        <LevelSelector
          progress={progress}
          onSelectLevel={(wId, lId) => startLevel(wId, lId)}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'settings' && (
        <SettingsMenu
          settings={settings}
          onSaveSettings={(newSettings) => {
            setSettings(newSettings);
            SaveSystem.saveSettings(newSettings);
          }}
          onBack={() => setScreen(engineRef.current ? 'paused' : 'menu')}
        />
      )}

      {screen === 'paused' && (
        <PauseMenu
          onResume={handleResume}
          onRestart={handleRestart}
          onOpenSettings={() => setScreen('settings')}
          onReturnMenu={() => setScreen('menu')}
        />
      )}

      {screen === 'gameOver' && (
        <GameOver
          onRetry={handleRestart}
          onLevelSelect={() => setScreen('levelSelect')}
        />
      )}

      {screen === 'victory' && (
        <VictoryScreen
          score={stats.score}
          coins={stats.coins}
          crystals={stats.crystalsCollected}
          hasNextLevel={currentLevelId < 5 || currentWorldId < 5}
          onNextLevel={() => {
            if (currentLevelId < 5) {
              startLevel(currentWorldId, currentLevelId + 1);
            } else if (currentWorldId < 5) {
              startLevel(currentWorldId + 1, 1);
            }
          }}
          onLevelSelect={() => setScreen('levelSelect')}
        />
      )}
    </div>
  );
}
