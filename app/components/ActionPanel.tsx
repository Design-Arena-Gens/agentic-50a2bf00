'use client'

import { motion } from 'framer-motion'
import { GameState, Player, Space } from '../types'

interface ActionPanelProps {
  gameState: GameState
  currentPlayer: Player
  canBuyProperty: boolean
  onRollDice: () => void
  onBuyProperty: () => void
  onSellProperty: (propertyId: number) => void
  onEndTurn: () => void
  onOpenTrade: () => void
  board: Space[]
}

export default function ActionPanel({
  gameState,
  currentPlayer,
  canBuyProperty,
  onRollDice,
  onBuyProperty,
  onSellProperty,
  onEndTurn,
  onOpenTrade,
  board,
}: ActionPanelProps) {
  const currentSpace = board[currentPlayer.position]

  return (
    <div className="bg-white rounded-2xl shadow-xl p-4 space-y-4">
      {/* Dice display */}
      <div className="text-center">
        {gameState.dice[0] > 0 && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            className="flex justify-center gap-4 mb-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-16 h-16 bg-red-500 rounded-lg flex items-center justify-center text-3xl font-bold text-white shadow-lg"
            >
              {gameState.dice[0]}
            </motion.div>
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 0.5 }}
              className="w-16 h-16 bg-blue-500 rounded-lg flex items-center justify-center text-3xl font-bold text-white shadow-lg"
            >
              {gameState.dice[1]}
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Current turn indicator */}
      <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-xl">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-1">Current Turn</p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl">{currentPlayer.character.emoji}</span>
            <p className="text-xl font-bold" style={{ color: currentPlayer.character.color }}>
              {currentPlayer.name}
            </p>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {!currentPlayer.isAI && (
        <div className="space-y-2">
          {gameState.turnPhase === 'roll' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRollDice}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-blue-500 text-white text-xl font-bold rounded-xl shadow-lg hover:shadow-xl transition"
            >
              🎲 Roll Dice
            </motion.button>
          )}

          {gameState.turnPhase === 'action' && (
            <>
              {canBuyProperty && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onBuyProperty}
                  className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl shadow-lg"
                >
                  💰 Buy {currentSpace.name} (${currentSpace.price})
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenTrade}
                disabled={currentPlayer.properties.length === 0}
                className={`w-full py-3 font-bold rounded-xl shadow-lg ${
                  currentPlayer.properties.length > 0
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                🤝 Trade
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onEndTurn}
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl shadow-lg"
              >
                ➡️ End Turn
              </motion.button>
            </>
          )}
        </div>
      )}

      {/* AI turn indicator */}
      {currentPlayer.isAI && (
        <div className="text-center p-4 bg-blue-100 rounded-xl">
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-lg font-bold text-blue-800"
          >
            AI is thinking...
          </motion.p>
        </div>
      )}

      {/* Properties */}
      {currentPlayer.properties.length > 0 && !currentPlayer.isAI && (
        <div>
          <h3 className="font-bold mb-2 text-gray-800">Your Properties</h3>
          <div className="max-h-48 overflow-y-auto space-y-2">
            {currentPlayer.properties.map(propId => {
              const property = board[propId]
              return (
                <div
                  key={propId}
                  className="p-2 bg-gray-100 rounded-lg flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm font-semibold">{property.name}</p>
                    <p className="text-xs text-gray-600">${property.price}</p>
                  </div>
                  {gameState.turnPhase === 'action' && (
                    <button
                      onClick={() => onSellProperty(propId)}
                      className="px-3 py-1 bg-red-500 text-white text-xs rounded-lg hover:bg-red-600 transition"
                    >
                      Sell
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Game log */}
      <div>
        <h3 className="font-bold mb-2 text-gray-800">Game Log</h3>
        <div className="max-h-32 overflow-y-auto space-y-1 text-xs text-gray-600">
          {gameState.gameLog.slice(0, 5).map((log, index) => (
            <motion.p
              key={index}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="p-2 bg-gray-50 rounded"
            >
              {log}
            </motion.p>
          ))}
        </div>
      </div>
    </div>
  )
}
