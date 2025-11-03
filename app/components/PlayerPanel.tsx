'use client'

import { motion } from 'framer-motion'
import { Player } from '../types'

interface PlayerPanelProps {
  players: Player[]
  currentPlayerIndex: number
}

export default function PlayerPanel({ players, currentPlayerIndex }: PlayerPanelProps) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-4">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Players</h2>
      <div className="space-y-3">
        {players.map((player, index) => (
          <motion.div
            key={player.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`p-3 rounded-xl transition ${
              player.isBankrupt
                ? 'bg-gray-300 opacity-50'
                : index === currentPlayerIndex
                ? 'bg-gradient-to-r from-yellow-200 to-yellow-300 shadow-lg scale-105'
                : 'bg-gray-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <motion.div
                animate={
                  index === currentPlayerIndex && !player.isBankrupt
                    ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }
                    : {}
                }
                transition={{ duration: 1, repeat: Infinity }}
                className="text-3xl"
              >
                {player.character.emoji}
              </motion.div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg" style={{ color: player.character.color }}>
                    {player.name}
                  </h3>
                  {player.isAI && (
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      player.aiDifficulty === 'easy'
                        ? 'bg-green-500 text-white'
                        : player.aiDifficulty === 'medium'
                        ? 'bg-yellow-500 text-white'
                        : 'bg-red-500 text-white'
                    }`}>
                      AI
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-semibold text-green-600">
                    💰 ${player.money}
                  </span>
                  <span className="text-sm text-gray-600">
                    🏠 {player.properties.length}
                  </span>
                </div>

                {player.isInJail && (
                  <div className="text-xs text-red-600 mt-1">
                    🚔 In Jail ({player.jailTurns}/3)
                  </div>
                )}

                {player.isBankrupt && (
                  <div className="text-xs font-bold text-red-600 mt-1">
                    💔 BANKRUPT
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
