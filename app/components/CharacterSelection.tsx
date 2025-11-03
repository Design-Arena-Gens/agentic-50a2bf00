'use client'

import { motion } from 'framer-motion'
import { characters } from '../data/characters'
import { Character } from '../types'

interface CharacterSelectionProps {
  onSelect: (character: Character) => void
}

export default function CharacterSelection({ onSelect }: CharacterSelectionProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <motion.h1
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-6xl font-bold text-white mb-8 text-center"
      >
        🎲 MONOPOLY 🎲
      </motion.h1>

      <motion.h2
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-3xl text-white mb-12 text-center"
      >
        Choose Your Character
      </motion.h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl">
        {characters.map((character, index) => (
          <motion.button
            key={character.id}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              delay: index * 0.1,
              type: 'spring',
              stiffness: 260,
              damping: 20,
            }}
            whileHover={{
              scale: 1.1,
              rotate: [0, -5, 5, -5, 0],
              transition: { duration: 0.5 }
            }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(character)}
            className="relative p-8 rounded-2xl shadow-2xl transform transition-all cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${character.color}, ${character.color}dd)`,
            }}
          >
            <motion.div
              animate={
                character.animation === 'bounce'
                  ? { y: [0, -20, 0] }
                  : character.animation === 'spin'
                  ? { rotate: 360 }
                  : character.animation === 'float'
                  ? { y: [0, -10, 0], x: [0, 5, 0] }
                  : character.animation === 'wiggle'
                  ? { rotate: [-5, 5, -5, 5, 0] }
                  : character.animation === 'slide'
                  ? { x: [-10, 10, -10, 10, 0] }
                  : { scale: [1, 1.2, 1] }
              }
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: 'loop',
              }}
              className="text-8xl mb-4"
            >
              {character.emoji}
            </motion.div>
            <h3 className="text-2xl font-bold text-white text-center">
              {character.name}
            </h3>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
