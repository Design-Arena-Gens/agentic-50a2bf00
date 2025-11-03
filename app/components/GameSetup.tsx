'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { characters } from '../data/characters'
import { Character, AIPlayer } from '../types'

interface GameSetupProps {
  onStart: (aiPlayers: AIPlayer[], boardType: 'classic' | 'modern') => void
  onBack: () => void
  playerCharacter: Character
}

export default function GameSetup({ onStart, onBack, playerCharacter }: GameSetupProps) {
  const [numAI, setNumAI] = useState(1)
  const [aiPlayers, setAiPlayers] = useState<AIPlayer[]>([
    {
      name: 'AI Player 1',
      character: characters.find(c => c.id !== playerCharacter.id)!,
      difficulty: 'medium',
    },
  ])
  const [boardType, setBoardType] = useState<'classic' | 'modern'>('classic')

  const availableCharacters = characters.filter(
    c => c.id !== playerCharacter.id && !aiPlayers.find(ai => ai.character.id === c.id)
  )

  const updateAICount = (count: number) => {
    setNumAI(count)
    const newAIPlayers: AIPlayer[] = []
    for (let i = 0; i < count; i++) {
      if (aiPlayers[i]) {
        newAIPlayers.push(aiPlayers[i])
      } else {
        const availableChars = characters.filter(
          c => c.id !== playerCharacter.id && !newAIPlayers.find(ai => ai.character.id === c.id)
        )
        newAIPlayers.push({
          name: `AI Player ${i + 1}`,
          character: availableChars[i % availableChars.length],
          difficulty: 'medium',
        })
      }
    }
    setAiPlayers(newAIPlayers)
  }

  const updateAIDifficulty = (index: number, difficulty: 'easy' | 'medium' | 'hard') => {
    const newAIPlayers = [...aiPlayers]
    newAIPlayers[index].difficulty = difficulty
    setAiPlayers(newAIPlayers)
  }

  const updateAICharacter = (index: number, character: Character) => {
    const newAIPlayers = [...aiPlayers]
    newAIPlayers[index].character = character
    setAiPlayers(newAIPlayers)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-4xl w-full"
      >
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Game Setup</h1>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
          >
            ← Back
          </button>
        </div>

        <div className="mb-8 p-6 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Your Character</h3>
          <div className="flex items-center gap-4">
            <span className="text-6xl">{playerCharacter.emoji}</span>
            <div>
              <p className="text-2xl font-bold" style={{ color: playerCharacter.color }}>
                {playerCharacter.name}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Number of AI Players (1-3)</h3>
          <div className="flex gap-4">
            {[1, 2, 3].map(num => (
              <motion.button
                key={num}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => updateAICount(num)}
                className={`px-8 py-4 rounded-xl text-xl font-bold transition ${
                  numAI === num
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {num}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 text-gray-800">AI Players Configuration</h3>
          <div className="space-y-4">
            {aiPlayers.map((ai, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-100 rounded-xl"
              >
                <div className="flex items-center gap-4 mb-3">
                  <span className="text-4xl">{ai.character.emoji}</span>
                  <div className="flex-1">
                    <p className="font-bold text-lg">{ai.name}</p>
                    <select
                      value={ai.character.id}
                      onChange={e => {
                        const char = characters.find(c => c.id === e.target.value)!
                        updateAICharacter(index, char)
                      }}
                      className="mt-1 p-2 border rounded-lg w-full"
                    >
                      <option value={ai.character.id}>{ai.character.name}</option>
                      {availableCharacters.map(char => (
                        <option key={char.id} value={char.id}>
                          {char.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  {(['easy', 'medium', 'hard'] as const).map(diff => (
                    <button
                      key={diff}
                      onClick={() => updateAIDifficulty(index, diff)}
                      className={`flex-1 px-4 py-2 rounded-lg font-semibold transition ${
                        ai.difficulty === diff
                          ? diff === 'easy'
                            ? 'bg-green-500 text-white'
                            : diff === 'medium'
                            ? 'bg-yellow-500 text-white'
                            : 'bg-red-500 text-white'
                          : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                      }`}
                    >
                      {diff.charAt(0).toUpperCase() + diff.slice(1)}
                    </button>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 text-gray-800">Choose Board</h3>
          <div className="grid grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setBoardType('classic')}
              className={`p-6 rounded-2xl transition ${
                boardType === 'classic'
                  ? 'bg-gradient-to-br from-green-600 to-green-700 text-white shadow-xl'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <div className="text-4xl mb-2">🏛️</div>
              <h4 className="text-2xl font-bold mb-2">Classic Board</h4>
              <p className="text-sm">Traditional Monopoly properties</p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setBoardType('modern')}
              className={`p-6 rounded-2xl transition ${
                boardType === 'modern'
                  ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-xl'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <div className="text-4xl mb-2">🚀</div>
              <h4 className="text-2xl font-bold mb-2">Modern Board</h4>
              <p className="text-sm">Tech & Future themed properties</p>
            </motion.button>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onStart(aiPlayers, boardType)}
          className="w-full py-6 bg-gradient-to-r from-green-500 to-blue-500 text-white text-2xl font-bold rounded-2xl shadow-lg hover:shadow-xl transition"
        >
          Start Game! 🎲
        </motion.button>
      </motion.div>
    </div>
  )
}
