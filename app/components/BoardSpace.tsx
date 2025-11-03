'use client'

import { motion } from 'framer-motion'
import { Space, Player } from '../types'

interface BoardSpaceProps {
  space: Space
  players: Player[]
  owner?: Player
  isCorner?: boolean
}

export default function BoardSpace({ space, players, owner, isCorner }: BoardSpaceProps) {
  const getSpaceColor = () => {
    if (space.color) return space.color
    if (space.type === 'go') return '#4ade80'
    if (space.type === 'jail' || space.type === 'gotojail') return '#fbbf24'
    if (space.type === 'parking') return '#f87171'
    return '#e5e7eb'
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`relative bg-white border-2 border-gray-800 ${
        isCorner ? 'aspect-square' : 'aspect-[3/4]'
      } flex flex-col overflow-hidden`}
      style={{
        minHeight: isCorner ? '80px' : '60px',
      }}
    >
      {/* Color bar */}
      {space.color && (
        <div
          className="h-3"
          style={{ backgroundColor: space.color }}
        />
      )}

      {/* Space content */}
      <div className="flex-1 p-1 flex flex-col items-center justify-center">
        <div className="text-[0.5rem] font-bold text-center leading-tight mb-1">
          {space.name}
        </div>

        {space.price && (
          <div className="text-[0.4rem] text-green-600 font-bold">
            ${space.price}
          </div>
        )}

        {space.taxAmount && (
          <div className="text-[0.4rem] text-red-600 font-bold">
            -${space.taxAmount}
          </div>
        )}

        {/* Special icons */}
        {space.type === 'go' && <div className="text-xl">→</div>}
        {space.type === 'jail' && <div className="text-xl">🚔</div>}
        {space.type === 'gotojail' && <div className="text-xl">👮</div>}
        {space.type === 'parking' && <div className="text-xl">🅿️</div>}
        {space.type === 'chance' && <div className="text-xl">?</div>}
        {space.type === 'community' && <div className="text-xl">📦</div>}
        {space.type === 'railroad' && <div className="text-xl">🚂</div>}
        {space.type === 'utility' && <div className="text-xl">⚡</div>}
      </div>

      {/* Owner indicator */}
      {owner && (
        <div
          className="absolute top-0 right-0 w-3 h-3 rounded-bl-lg"
          style={{ backgroundColor: owner.character.color }}
          title={`Owned by ${owner.name}`}
        />
      )}

      {/* Players on space */}
      {players.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 flex justify-center items-center gap-0.5 p-0.5 bg-black bg-opacity-20">
          {players.map(player => (
            <motion.div
              key={player.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-base"
              title={player.name}
            >
              {player.character.emoji}
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
