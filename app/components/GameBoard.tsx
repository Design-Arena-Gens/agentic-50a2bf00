'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GameState, Player, TradeOffer } from '../types'
import { classicBoard, modernBoard } from '../data/boards'
import BoardSpace from './BoardSpace'
import PlayerPanel from './PlayerPanel'
import ActionPanel from './ActionPanel'
import TradeModal from './TradeModal'

interface GameBoardProps {
  initialGameState: GameState
  onBack: () => void
}

export default function GameBoard({ initialGameState, onBack }: GameBoardProps) {
  const [gameState, setGameState] = useState<GameState>(initialGameState)
  const [showTradeModal, setShowTradeModal] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [winner, setWinner] = useState<Player | null>(null)

  const board = gameState.boardType === 'classic' ? classicBoard : modernBoard
  const currentPlayer = gameState.players[gameState.currentPlayerIndex]

  useEffect(() => {
    // Check for game over
    const activePlayers = gameState.players.filter(p => !p.isBankrupt)
    if (activePlayers.length === 1) {
      setWinner(activePlayers[0])
      setGameOver(true)
    }
  }, [gameState.players])

  useEffect(() => {
    // AI turn automation
    if (currentPlayer?.isAI && !gameOver && gameState.turnPhase === 'roll') {
      const timeout = setTimeout(() => {
        handleRollDice()
      }, 1500)
      return () => clearTimeout(timeout)
    }

    if (currentPlayer?.isAI && gameState.turnPhase === 'action') {
      const timeout = setTimeout(() => {
        handleAIAction()
      }, 2000)
      return () => clearTimeout(timeout)
    }
  }, [currentPlayer, gameState.turnPhase, gameOver])

  const handleRollDice = () => {
    if (gameState.turnPhase !== 'roll') return

    const die1 = Math.floor(Math.random() * 6) + 1
    const die2 = Math.floor(Math.random() * 6) + 1
    const total = die1 + die2

    const newPlayers = [...gameState.players]
    const player = newPlayers[gameState.currentPlayerIndex]

    if (player.isInJail) {
      if (die1 === die2) {
        player.isInJail = false
        player.jailTurns = 0
        player.position = (player.position + total) % 40
        setGameState({
          ...gameState,
          players: newPlayers,
          dice: [die1, die2],
          lastRoll: total,
          turnPhase: 'action',
          gameLog: [`${player.name} rolled doubles and got out of jail!`, ...gameState.gameLog],
        })
      } else {
        player.jailTurns++
        if (player.jailTurns >= 3) {
          player.isInJail = false
          player.jailTurns = 0
          player.money -= 50
          setGameState({
            ...gameState,
            players: newPlayers,
            dice: [die1, die2],
            gameLog: [`${player.name} paid $50 to get out of jail`, ...gameState.gameLog],
          })
        }
        handleEndTurn()
        return
      }
    } else {
      const newPosition = (player.position + total) % 40
      const passedGo = newPosition < player.position
      player.position = newPosition

      if (passedGo) {
        player.money += 200
      }

      setGameState({
        ...gameState,
        players: newPlayers,
        dice: [die1, die2],
        lastRoll: total,
        turnPhase: 'action',
        gameLog: [
          `${player.name} rolled ${die1} + ${die2} = ${total}`,
          passedGo ? `${player.name} passed GO! +$200` : '',
          ...gameState.gameLog,
        ].filter(Boolean),
      })

      handleLandOnSpace(newPosition, player, newPlayers)
    }
  }

  const handleLandOnSpace = (position: number, player: Player, players: Player[]) => {
    const space = board[position]
    const log: string[] = [`${player.name} landed on ${space.name}`]

    if (space.type === 'gotojail') {
      player.position = 10
      player.isInJail = true
      player.jailTurns = 0
      log.push(`${player.name} went to jail!`)
    } else if (space.type === 'property' || space.type === 'railroad' || space.type === 'utility') {
      const owner = players.find(p => p.properties.includes(space.id))
      if (owner && owner.id !== player.id) {
        const rent = calculateRent(space, owner, players)
        player.money -= rent
        owner.money += rent
        log.push(`${player.name} paid $${rent} rent to ${owner.name}`)

        if (player.money < 0) {
          player.isBankrupt = true
          log.push(`${player.name} is BANKRUPT!`)
        }
      }
    } else if (space.type === 'tax' || space.type === 'luxury') {
      const tax = space.taxAmount || 0
      player.money -= tax
      log.push(`${player.name} paid $${tax} in taxes`)
    } else if (space.type === 'chance' || space.type === 'community') {
      const amount = Math.random() > 0.5 ? 50 : -50
      player.money += amount
      log.push(`${player.name} ${amount > 0 ? 'received' : 'paid'} $${Math.abs(amount)}`)
    }

    setGameState(prev => ({
      ...prev,
      players,
      gameLog: [...log, ...prev.gameLog].slice(0, 10),
    }))
  }

  const calculateRent = (space: any, owner: Player, players: Player[]) => {
    if (space.type === 'railroad') {
      const railroadCount = owner.properties.filter(id =>
        board[id].type === 'railroad'
      ).length
      return space.rent![railroadCount - 1]
    } else if (space.type === 'utility') {
      const utilityCount = owner.properties.filter(id =>
        board[id].type === 'utility'
      ).length
      return gameState.lastRoll! * (utilityCount === 1 ? 4 : 10)
    } else {
      return space.rent![0]
    }
  }

  const handleAIAction = () => {
    const player = gameState.players[gameState.currentPlayerIndex]
    const space = board[player.position]

    if ((space.type === 'property' || space.type === 'railroad' || space.type === 'utility') &&
        !gameState.players.some(p => p.properties.includes(space.id))) {

      const difficulty = player.aiDifficulty || 'medium'
      const buyChance = difficulty === 'easy' ? 0.5 : difficulty === 'medium' ? 0.7 : 0.9

      if (Math.random() < buyChance && player.money >= (space.price || 0)) {
        handleBuyProperty()
        return
      }
    }

    handleEndTurn()
  }

  const handleBuyProperty = () => {
    const player = gameState.players[gameState.currentPlayerIndex]
    const space = board[player.position]

    if (space.price && player.money >= space.price) {
      const newPlayers = [...gameState.players]
      newPlayers[gameState.currentPlayerIndex].money -= space.price
      newPlayers[gameState.currentPlayerIndex].properties.push(space.id)

      setGameState({
        ...gameState,
        players: newPlayers,
        gameLog: [`${player.name} bought ${space.name} for $${space.price}`, ...gameState.gameLog],
      })
    }
  }

  const handleSellProperty = (propertyId: number) => {
    const player = gameState.players[gameState.currentPlayerIndex]
    const space = board[propertyId]
    const sellPrice = Math.floor((space.price || 0) * 0.5)

    const newPlayers = [...gameState.players]
    newPlayers[gameState.currentPlayerIndex].money += sellPrice
    newPlayers[gameState.currentPlayerIndex].properties = player.properties.filter(id => id !== propertyId)

    setGameState({
      ...gameState,
      players: newPlayers,
      gameLog: [`${player.name} sold ${space.name} for $${sellPrice}`, ...gameState.gameLog],
    })
  }

  const handleEndTurn = () => {
    let nextIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length

    while (gameState.players[nextIndex].isBankrupt) {
      nextIndex = (nextIndex + 1) % gameState.players.length
    }

    setGameState({
      ...gameState,
      currentPlayerIndex: nextIndex,
      turnPhase: 'roll',
      dice: [0, 0],
      lastRoll: null,
    })
  }

  const handleTrade = (offer: TradeOffer) => {
    const fromPlayer = gameState.players.find(p => p.id === offer.fromPlayer)!
    const toPlayer = gameState.players.find(p => p.id === offer.toPlayer)!

    const newPlayers = gameState.players.map(p => {
      if (p.id === offer.fromPlayer) {
        return {
          ...p,
          money: p.money - offer.offeredMoney + offer.requestedMoney,
          properties: [
            ...p.properties.filter(id => !offer.offeredProperties.includes(id)),
            ...offer.requestedProperties,
          ],
        }
      } else if (p.id === offer.toPlayer) {
        return {
          ...p,
          money: p.money + offer.offeredMoney - offer.requestedMoney,
          properties: [
            ...p.properties.filter(id => !offer.requestedProperties.includes(id)),
            ...offer.offeredProperties,
          ],
        }
      }
      return p
    })

    setGameState({
      ...gameState,
      players: newPlayers,
      gameLog: [`${fromPlayer.name} traded with ${toPlayer.name}`, ...gameState.gameLog],
    })
    setShowTradeModal(false)
  }

  const canBuyProperty = () => {
    const space = board[currentPlayer.position]
    return (
      gameState.turnPhase === 'action' &&
      (space.type === 'property' || space.type === 'railroad' || space.type === 'utility') &&
      !gameState.players.some(p => p.properties.includes(space.id)) &&
      currentPlayer.money >= (space.price || 0)
    )
  }

  return (
    <div className="min-h-screen p-4">
      <AnimatePresence>
        {gameOver && winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="bg-white rounded-3xl p-12 text-center max-w-2xl"
            >
              <motion.div
                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-9xl mb-6"
              >
                {winner.character.emoji}
              </motion.div>
              <h1 className="text-6xl font-bold mb-4" style={{ color: winner.character.color }}>
                {winner.name} WINS!
              </h1>
              <p className="text-3xl mb-8">💰 ${winner.money}</p>
              <button
                onClick={onBack}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-500 text-white text-2xl font-bold rounded-2xl"
              >
                New Game
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold text-white">
          {gameState.boardType === 'classic' ? '🏛️ Classic' : '🚀 Modern'} Monopoly
        </h1>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Quit Game
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3">
          <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-3xl p-4 shadow-2xl">
            <div className="grid grid-cols-11 gap-1">
              {/* Top row */}
              {board.slice(0, 11).map((space, index) => (
                <BoardSpace
                  key={space.id}
                  space={space}
                  players={gameState.players.filter(p => p.position === space.id)}
                  owner={gameState.players.find(p => p.properties.includes(space.id))}
                  isCorner={index === 0 || index === 10}
                />
              ))}

              {/* Middle rows */}
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(row => (
                <div key={row} className="contents">
                  {/* Right side */}
                  <BoardSpace
                    space={board[40 - row]}
                    players={gameState.players.filter(p => p.position === 40 - row)}
                    owner={gameState.players.find(p => p.properties.includes(40 - row))}
                  />

                  {/* Center space */}
                  {row === 5 && (
                    <div className="col-span-9 row-span-1 flex items-center justify-center">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                        className="text-8xl"
                      >
                        🎲
                      </motion.div>
                    </div>
                  )}
                  {row !== 5 && <div className="col-span-9" />}

                  {/* Left side */}
                  <BoardSpace
                    space={board[10 + row]}
                    players={gameState.players.filter(p => p.position === 10 + row)}
                    owner={gameState.players.find(p => p.properties.includes(10 + row))}
                  />
                </div>
              ))}

              {/* Bottom row */}
              {board.slice(30, 40).reverse().map((space, index) => (
                <BoardSpace
                  key={space.id}
                  space={space}
                  players={gameState.players.filter(p => p.position === space.id)}
                  owner={gameState.players.find(p => p.properties.includes(space.id))}
                  isCorner={index === 0 || index === 10}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <PlayerPanel players={gameState.players} currentPlayerIndex={gameState.currentPlayerIndex} />

          <ActionPanel
            gameState={gameState}
            currentPlayer={currentPlayer}
            canBuyProperty={canBuyProperty()}
            onRollDice={handleRollDice}
            onBuyProperty={handleBuyProperty}
            onSellProperty={handleSellProperty}
            onEndTurn={handleEndTurn}
            onOpenTrade={() => setShowTradeModal(true)}
            board={board}
          />
        </div>
      </div>

      {showTradeModal && (
        <TradeModal
          gameState={gameState}
          currentPlayer={currentPlayer}
          board={board}
          onTrade={handleTrade}
          onClose={() => setShowTradeModal(false)}
        />
      )}
    </div>
  )
}
