'use client'

import { useState } from 'react'
import CharacterSelection from './components/CharacterSelection'
import GameSetup from './components/GameSetup'
import GameBoard from './components/GameBoard'
import { Player, GameState, Character, AIPlayer } from './types'

export default function Home() {
  const [gamePhase, setGamePhase] = useState<'character' | 'setup' | 'game'>('character')
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)

  const handleCharacterSelect = (character: Character) => {
    setSelectedCharacter(character)
    setGamePhase('setup')
  }

  const handleGameStart = (aiPlayers: AIPlayer[], boardType: 'classic' | 'modern') => {
    const humanPlayer: Player = {
      id: 'player1',
      name: 'You',
      character: selectedCharacter!,
      money: 1500,
      position: 0,
      properties: [],
      isInJail: false,
      jailTurns: 0,
      isBankrupt: false,
      isAI: false,
    }

    const aiPlayersList: Player[] = aiPlayers.map((ai, index) => ({
      id: `ai${index + 1}`,
      name: ai.name,
      character: ai.character,
      money: 1500,
      position: 0,
      properties: [],
      isInJail: false,
      jailTurns: 0,
      isBankrupt: false,
      isAI: true,
      aiDifficulty: ai.difficulty,
    }))

    const newGameState: GameState = {
      players: [humanPlayer, ...aiPlayersList],
      currentPlayerIndex: 0,
      boardType,
      dice: [0, 0],
      lastRoll: null,
      turnPhase: 'roll',
      gameLog: ['Game started! Roll the dice to begin.'],
    }

    setGameState(newGameState)
    setGamePhase('game')
  }

  const handleBackToCharacter = () => {
    setGamePhase('character')
    setSelectedCharacter(null)
  }

  const handleBackToSetup = () => {
    setGamePhase('setup')
  }

  return (
    <main className="min-h-screen p-4">
      {gamePhase === 'character' && (
        <CharacterSelection onSelect={handleCharacterSelect} />
      )}
      {gamePhase === 'setup' && selectedCharacter && (
        <GameSetup
          onStart={handleGameStart}
          onBack={handleBackToCharacter}
          playerCharacter={selectedCharacter}
        />
      )}
      {gamePhase === 'game' && gameState && (
        <GameBoard
          initialGameState={gameState}
          onBack={handleBackToSetup}
        />
      )}
    </main>
  )
}
