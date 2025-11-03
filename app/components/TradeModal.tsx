'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GameState, Player, Space, TradeOffer } from '../types'

interface TradeModalProps {
  gameState: GameState
  currentPlayer: Player
  board: Space[]
  onTrade: (offer: TradeOffer) => void
  onClose: () => void
}

export default function TradeModal({ gameState, currentPlayer, board, onTrade, onClose }: TradeModalProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('')
  const [offeredMoney, setOfferedMoney] = useState(0)
  const [offeredProperties, setOfferedProperties] = useState<number[]>([])
  const [requestedMoney, setRequestedMoney] = useState(0)
  const [requestedProperties, setRequestedProperties] = useState<number[]>([])

  const otherPlayers = gameState.players.filter(
    p => p.id !== currentPlayer.id && !p.isBankrupt
  )

  const selectedPlayerData = gameState.players.find(p => p.id === selectedPlayer)

  const handleSubmit = () => {
    if (!selectedPlayer) return

    const offer: TradeOffer = {
      fromPlayer: currentPlayer.id,
      toPlayer: selectedPlayer,
      offeredMoney,
      offeredProperties,
      requestedMoney,
      requestedProperties,
    }

    onTrade(offer)
  }

  const toggleOfferedProperty = (propId: number) => {
    setOfferedProperties(prev =>
      prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
    )
  }

  const toggleRequestedProperty = (propId: number) => {
    setRequestedProperties(prev =>
      prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
    )
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          onClick={e => e.stopPropagation()}
          className="bg-white rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Trade Properties</h2>
            <button
              onClick={onClose}
              className="text-4xl text-gray-500 hover:text-gray-700 transition"
            >
              ×
            </button>
          </div>

          {/* Select player */}
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-3 text-gray-800">Trade with:</h3>
            <div className="grid grid-cols-2 gap-3">
              {otherPlayers.map(player => (
                <motion.button
                  key={player.id}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedPlayer(player.id)}
                  className={`p-4 rounded-xl transition ${
                    selectedPlayer === player.id
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{player.character.emoji}</span>
                    <div className="text-left">
                      <p className="font-bold">{player.name}</p>
                      <p className="text-sm">💰 ${player.money}</p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {selectedPlayerData && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Your offer */}
              <div className="bg-blue-50 p-4 rounded-2xl">
                <h3 className="text-xl font-bold mb-3 text-blue-800">You Offer:</h3>

                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-2 text-gray-700">
                    Money (You have: ${currentPlayer.money})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={currentPlayer.money}
                    value={offeredMoney}
                    onChange={e => setOfferedMoney(Math.min(Number(e.target.value), currentPlayer.money))}
                    className="w-full p-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-700">
                    Properties
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {currentPlayer.properties.map(propId => {
                      const property = board[propId]
                      return (
                        <motion.button
                          key={propId}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => toggleOfferedProperty(propId)}
                          className={`w-full p-3 rounded-lg text-left transition ${
                            offeredProperties.includes(propId)
                              ? 'bg-blue-600 text-white shadow-lg'
                              : 'bg-white text-gray-800 hover:bg-blue-100'
                          }`}
                        >
                          <p className="font-semibold text-sm">{property.name}</p>
                          <p className="text-xs opacity-80">${property.price}</p>
                        </motion.button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* You request */}
              <div className="bg-green-50 p-4 rounded-2xl">
                <h3 className="text-xl font-bold mb-3 text-green-800">You Request:</h3>

                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-2 text-gray-700">
                    Money (They have: ${selectedPlayerData.money})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={selectedPlayerData.money}
                    value={requestedMoney}
                    onChange={e => setRequestedMoney(Math.min(Number(e.target.value), selectedPlayerData.money))}
                    className="w-full p-3 border-2 border-green-300 rounded-lg focus:outline-none focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2 text-gray-700">
                    Properties
                  </label>
                  {selectedPlayerData.properties.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No properties to trade</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {selectedPlayerData.properties.map(propId => {
                        const property = board[propId]
                        return (
                          <motion.button
                            key={propId}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => toggleRequestedProperty(propId)}
                            className={`w-full p-3 rounded-lg text-left transition ${
                              requestedProperties.includes(propId)
                                ? 'bg-green-600 text-white shadow-lg'
                                : 'bg-white text-gray-800 hover:bg-green-100'
                            }`}
                          >
                            <p className="font-semibold text-sm">{property.name}</p>
                            <p className="text-xs opacity-80">${property.price}</p>
                          </motion.button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Submit button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            disabled={!selectedPlayer || (offeredMoney === 0 && offeredProperties.length === 0)}
            className={`w-full mt-6 py-4 text-xl font-bold rounded-2xl transition ${
              selectedPlayer && (offeredMoney > 0 || offeredProperties.length > 0)
                ? 'bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Make Trade 🤝
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
