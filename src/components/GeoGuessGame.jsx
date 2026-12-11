'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { GlobeEngine } from '@/game/GlobeEngine'
import { distanceKm } from '@/game/geo'
import {
  buildDeck,
  buildDeckFromSeed,
  MAX_POINTS,
  MAX_TOTAL,
  scoreForDistance,
  tierForPoints,
} from '@/data/locations'
import { sound } from '@/audio/SoundEngine'
import { AnimatedNumber } from './AnimatedNumber'
import { FinalScreen } from './FinalScreen'
import { Icon } from './Icons'
import { IntroScreen } from './IntroScreen'
import { Lightbox } from './Lightbox'
import { PhotoPanel } from './PhotoPanel'
import { ResultCard } from './ResultCard'
import { ReactionCallout } from './ReactionCallout'
import { RegisterModal } from './RegisterModal'
import { LoginModal } from './LoginModal'
import { LeaderboardModal } from './LeaderboardModal'
import { ProfileModal } from './ProfileModal'
import { SettingsModal } from './SettingsModal'
import { DuelHud } from './DuelHud'
import { DuelRoundResult } from './DuelRoundResult'
import { DuelGameOverModal } from './DuelGameOverModal'
import { DuelLobbyModal } from './DuelLobbyModal'
import {
  DUEL_BOTS,
  INITIAL_HP,
  generateBotGuess,
  calculateDuelRound,
  getRoundMultiplier,
} from '@/game/duelBots'
import { getAvatarById } from '@/lib/data/avatars'

// localStorage can throw (blocked storage, quota, private mode); never let
// a storage failure break login/theme/texture click flows.
const safeStorage = {
  get(key) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value)
    } catch {
      // storage unavailable: settings simply won't persist
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key)
    } catch {
      // ignore
    }
  },
}

const VALID_THEMES = ['light', 'dark']
const VALID_TEXTURES = ['day', 'marble', 'atlas', 'night', 'dark']

export default function GeoGuessGame({ initialDuelRoom = '', autoStartDuel = false }) {
  const [deck, setDeck] = useState(() => buildDeck())
  const [roundIndex, setRoundIndex] = useState(0)
  const [phase, setPhase] = useState('intro') // intro | guessing | revealing | result | final | duel_guessing | duel_revealing | duel_result | duel_match_over
  const [guess, setGuess] = useState(null)
  const [roundResult, setRoundResult] = useState(null)
  const [results, setResults] = useState([])
  const [totalScore, setTotalScore] = useState(0)
  const [photoState, setPhotoState] = useState('loading')
  const [photoCollapsed, setPhotoCollapsed] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [muted, setMuted] = useState(() => sound.isMuted)
  const [isTouch, setIsTouch] = useState(false)

  // Auth & Modal state: null | 'register' | 'login' | 'leaderboard' | 'profile' | 'settings' | 'duel_lobby'
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [activeModal, setActiveModal] = useState(null)
  const [scoreSaved, setScoreSaved] = useState(false)
  const [scoreSaveFailed, setScoreSaveFailed] = useState(false)
  const scoreSubmitInFlightRef = useRef(false)

  // Appearance & Texture Settings
  const [theme, setTheme] = useState('light')
  const [globeTexture, setGlobeTexture] = useState('day')

  // Game Mode: 'solo' | 'duel'
  const [gameMode, setGameMode] = useState('solo')

  // 1v1 Duel State
  const [duelBot, setDuelBot] = useState(() => DUEL_BOTS[1])
  const [duelRound, setDuelRound] = useState(1)
  const [p1Hp, setP1Hp] = useState(INITIAL_HP)
  const [p2Hp, setP2Hp] = useState(INITIAL_HP)
  const [duelTimeLeft, setDuelTimeLeft] = useState(15)
  const [p1LockedIn, setP1LockedIn] = useState(false)
  const [p2LockedIn, setP2LockedIn] = useState(false)
  const [duelRoundResult, setDuelRoundResult] = useState(null)
  const [isDuelMatchOver, setIsDuelMatchOver] = useState(false)
  const [duelWinner, setDuelWinner] = useState(null)
  const [initialDuelCode, setInitialDuelCode] = useState(() => initialDuelRoom || '')
  const [duelRoomCode, setDuelRoomCode] = useState('')
  const [duelIsHost, setDuelIsHost] = useState(true)
  const [p1NextReady, setP1NextReady] = useState(false)
  const [p2NextReady, setP2NextReady] = useState(false)
  const [nextRoundCountdown, setNextRoundCountdown] = useState(null)

  const botGuessRef = useRef(null)
  const duelTimerRef = useRef(null)
  const botTimerRef = useRef(null)
  const duelOutcomeRef = useRef(null)
  const duelPollRef = useRef(null)
  const inviteHandledRef = useRef(false)
  const duelRevealHandledRef = useRef(false)
  const friendGuessSubmittedRef = useRef(false)
  // Last friend-duel guess POST time. The poll uses this to retry submits
  // the server never stored (silent drops used to soft-lock the duel).
  const lastGuessSubmitAtRef = useRef(0)
  const p1LockedInRef = useRef(false)
  // True while the pin is being moved with the arrow keys: the confirm
  // button stays hidden (it would otherwise chase the moving flag).
  const keyboardPlacingRef = useRef(false)
  const keyboardPlacingTimeoutRef = useRef(null)

  const stageRef = useRef(null)
  const confirmRef = useRef(null)
  const scoreRef = useRef(null)
  const engineRef = useRef(null)
  const pendingTierRef = useRef(null)
  const callbacksRef = useRef({})

  const location = deck[roundIndex]
  const isLastRound = roundIndex >= deck.length - 1

  // Detect touch on mount
  useEffect(() => {
    setIsTouch(window.matchMedia?.('(pointer: coarse)').matches ?? false)
  }, [])

  // Mirror lock-in state into a ref so engine callbacks (stable, mount-once)
  // can ignore pin moves after a duel guess is locked.
  useEffect(() => {
    p1LockedInRef.current = p1LockedIn
    if (p1LockedIn) engineRef.current?.setInteractive(false)
  }, [p1LockedIn])

  // Restore settings and theme from localStorage
  useEffect(() => {
    const savedThemeRaw = safeStorage.get('geoguess_theme')
    const savedTheme = VALID_THEMES.includes(savedThemeRaw) ? savedThemeRaw : 'light'
    const savedTextureRaw = safeStorage.get('geoguess_globe_texture')
    const savedTexture = VALID_TEXTURES.includes(savedTextureRaw) ? savedTextureRaw : 'day'
    setTheme(savedTheme)
    setGlobeTexture(savedTexture)
    document.documentElement.setAttribute('data-theme', savedTheme)
  }, [])

  // Restore authenticated session from localStorage
  useEffect(() => {
    const savedToken = safeStorage.get('guess_geo_token')
    if (!savedToken) return undefined

    let cancelled = false
    setToken(savedToken)
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${savedToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return
        if (data?.user) {
          setUser(data.user)
        } else {
          // Only clear the token this effect restored; a manual login in
          // the meantime would have replaced it with a newer one.
          safeStorage.remove('guess_geo_token')
          setToken((current) => (current === savedToken ? null : current))
        }
      })
      .catch(() => { })

    return () => {
      cancelled = true
    }
  }, [])

  const handleAuthSuccess = (newUser, newToken) => {
    setUser(newUser)
    setToken(newToken)
    safeStorage.set('guess_geo_token', newToken)
    sound.fanfare?.()
  }

  const handleLogout = () => {
    setUser(null)
    setToken(null)
    safeStorage.remove('guess_geo_token')
  }

  const handleThemeChange = (newTheme) => {
    if (!VALID_THEMES.includes(newTheme)) return
    setTheme(newTheme)
    safeStorage.set('geoguess_theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
    sound.click?.()
  }

  const handleGlobeTextureChange = (newTexture) => {
    if (!VALID_TEXTURES.includes(newTexture)) return
    setGlobeTexture(newTexture)
    safeStorage.set('geoguess_globe_texture', newTexture)
    engineRef.current?.setTexture(newTexture)
    sound.click?.()
  }

  // ------------------------------------------------------------------
  //  THREE.JS LIFECYCLE
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!stageRef.current) return undefined

    const savedTexture = typeof window !== 'undefined' ? safeStorage.get('geoguess_globe_texture') : null
    const initialTexture = VALID_TEXTURES.includes(savedTexture) ? savedTexture : 'day'

    const engine = new GlobeEngine(stageRef.current, {
      initialTexture,
      onPick: (latLon) => callbacksRef.current.onPick?.(latLon),
      onRevealComplete: () => callbacksRef.current.onRevealComplete?.(),
      onFlagScreen: (info) => callbacksRef.current.onFlagScreen?.(info),
    })

    engineRef.current = engine

    return () => {
      engine.dispose()
      engineRef.current = null
      sound.stopReactions?.()
      if (keyboardPlacingTimeoutRef.current) clearTimeout(keyboardPlacingTimeoutRef.current)
    }
  }, [])

  // ------------------------------------------------------------------
  //  GAME FLOW
  // ------------------------------------------------------------------
  const handlePick = useCallback(({ lat, lon }) => {
    // Once a duel guess is locked in, the pin (and submitted guess) is frozen.
    if (p1LockedInRef.current) return
    engineRef.current?.setGuess(lat, lon)
    setGuess({ lat, lon })
    sound.pin()
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setPhotoCollapsed(true)
    }
  }, [])

  const handleDuelRevealComplete = useCallback(() => {
    const outcome = duelOutcomeRef.current
    if (!outcome) return

    let nextP1Hp = p1Hp
    let nextP2Hp = p2Hp

    if (duelRoomCode && typeof outcome.matchOver === 'boolean') {
      // Friend duel: server already computed HP and match state.
      if (outcome.winner === 'p1' || outcome.winner === 'p2') {
        sound.damage?.()
      } else {
        sound.result?.('okay')
      }
      setIsDuelMatchOver(outcome.matchOver)
      if (outcome.matchOver) {
        setDuelWinner(
          outcome.matchWinner === 'p1' || outcome.matchWinner === 'p2'
            ? outcome.matchWinner
            : p1Hp > p2Hp
              ? 'p1'
              : p2Hp > p1Hp
                ? 'p2'
                : 'tie'
        )
      }
    } else {
      if (outcome.winner === 'p1') {
        nextP2Hp = Math.max(0, p2Hp - outcome.p2Damage)
        setP2Hp(nextP2Hp)
        sound.damage?.()
      } else if (outcome.winner === 'p2') {
        nextP1Hp = Math.max(0, p1Hp - outcome.p1Damage)
        setP1Hp(nextP1Hp)
        sound.damage?.()
      } else {
        sound.result?.('okay')
      }

      const matchOver = nextP1Hp <= 0 || nextP2Hp <= 0 || duelRound >= 5
      setIsDuelMatchOver(matchOver)
      if (matchOver) {
        setDuelWinner(nextP1Hp > nextP2Hp ? 'p1' : nextP2Hp > nextP1Hp ? 'p2' : 'tie')
      }
    }

    const reactionCategory = outcome.winner === 'p1' ? 'duel_win' : outcome.winner === 'p2' ? 'duel_loss' : 'okay'
    const reaction = sound.playReaction(reactionCategory)
    setDuelRoundResult({ ...outcome, reaction })
    setPhase('duel_result')
  }, [p1Hp, p2Hp, duelRound, duelRoomCode])

  const handleRevealComplete = useCallback(() => {
    if (gameMode === 'duel') {
      handleDuelRevealComplete()
      return
    }
    const tier = pendingTierRef.current || 'okay'
    sound.result(tier)
    const reaction = sound.playReaction(tier)
    setRoundResult((prev) => (prev ? { ...prev, reaction } : prev))
    setPhase('result')
  }, [gameMode, handleDuelRevealComplete])

  const handleFlagScreen = useCallback((info) => {
    const button = confirmRef.current
    if (!button) return

    if (keyboardPlacingRef.current) {
      button.style.visibility = 'hidden'
      return
    }

    if (!info || !info.visible) {
      button.style.visibility = 'hidden'
      return
    }

    button.style.left = `${info.x}px`
    button.style.top = `${info.y}px`
    button.style.visibility = 'visible'
  }, [])

  // Commit the latest callbacks after render (never during render, where a
  // discarded concurrent render could leak stale closures into the engine).
  useEffect(() => {
    callbacksRef.current = {
      onPick: handlePick,
      onRevealComplete: handleRevealComplete,
      onFlagScreen: handleFlagScreen,
    }
  }, [handlePick, handleRevealComplete, handleFlagScreen])

  // ------------------------------------------------------------------
  //  1V1 DUEL MECHANICS
  // ------------------------------------------------------------------
  const handleStartDuel = useCallback(async ({ bot, roomCode, opponentType, isHost, opponentName, opponentAvatar }) => {
    let chosenBot = bot || DUEL_BOTS[1]
    let freshDeck = buildDeckFromSeed(String(Date.now() + Math.random()), 5)
    let nextRoomCode = ''
    let nextIsHost = true

    if (opponentType === 'friend' && roomCode) {
      const cleanCode = String(roomCode).trim()
      nextRoomCode = cleanCode
      nextIsHost = Boolean(isHost)
      freshDeck = buildDeckFromSeed(cleanCode, 5)
      const shortCode = cleanCode.length > 8 ? cleanCode.slice(0, 8) : cleanCode
      chosenBot = {
        id: `friend_${cleanCode}`,
        name: opponentName || (isHost ? `Friend (${shortCode})` : `Host (${shortCode})`),
        avatar: opponentAvatar || 'aneka',
        tagline: `1v1 Room ${shortCode}`,
        difficulty: 'Medium',
        badgeVariant: 'yellow',
        minSec: 3,
        maxSec: 10,
        minTimeSec: 3,
        maxTimeSec: 10,
        baseErrorKm: 450,
        varianceKm: 280,
      }
    }

    setDeck(freshDeck)
    setGameMode('duel')
    setDuelBot(chosenBot)
    setDuelRoomCode(nextRoomCode)
    setDuelIsHost(nextIsHost)
    setP1Hp(INITIAL_HP)
    setP2Hp(INITIAL_HP)
    setDuelRound(1)
    setRoundIndex(0)
    setGuess(null)
    setP1LockedIn(false)
    setP2LockedIn(false)
    setDuelRoundResult(null)
    setIsDuelMatchOver(false)
    setDuelWinner(null)
    setP1NextReady(false)
    setP2NextReady(false)
    setNextRoundCountdown(null)
    setPhotoState('loading')
    setActiveModal(null)
    duelRevealHandledRef.current = false
    friendGuessSubmittedRef.current = false
    duelOutcomeRef.current = null

    if (nextRoomCode) {
      // Await init_game BEFORE entering duel_guessing so the poll loop can
      // never observe (and replay) the previous match's terminal result.
      // If it fails, the poll's round-adoption logic resyncs from the server.
      try {
        await fetch(`/api/duels/${encodeURIComponent(nextRoomCode)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'init_game',
            role: nextIsHost ? 'host' : 'guest',
            name: 'Explorer',
            avatar: 'felix',
          }),
        })
      } catch {
        // fall through: poll adoption handles recovery
      }
    }

    sound.unlock()
    sound.duelStart?.()
    setPhase('duel_guessing')
    engineRef.current?.startRound()
  }, [])

  // Automatically handle duel invitation via URL param (?duel=...) or initialDuelRoom prop
  useEffect(() => {
    if (inviteHandledRef.current) return

    const urlParams =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null

    const duelCode = initialDuelRoom || urlParams?.get('duel')

    if (duelCode) {
      inviteHandledRef.current = true
      const cleaned = duelCode.trim()
      setInitialDuelCode(cleaned)
      const shouldAuto = autoStartDuel || urlParams?.get('auto') === '1'

      if (shouldAuto) {
        handleStartDuel({
          opponentType: 'friend',
          roomCode: cleaned,
          isHost: false,
        })
      } else {
        setActiveModal('duel_lobby')
      }
    }
  }, [initialDuelRoom, autoStartDuel, handleStartDuel])

  const handleDuelReveal = useCallback(() => {
    if (phase !== 'duel_guessing' || !location) return

    if (duelTimerRef.current) clearInterval(duelTimerRef.current)
    if (botTimerRef.current) clearTimeout(botTimerRef.current)

    const p1Coord = guess || { lat: 0, lon: 0 }
    const p2Coord = botGuessRef.current || generateBotGuess(duelBot, location)

    const outcome = calculateDuelRound({
      p1Guess: guess ? p1Coord : null,
      p2Guess: p2Coord,
      location,
      roundNumber: duelRound,
    })
    duelOutcomeRef.current = outcome

    setPhase('duel_revealing')

    engineRef.current?.revealDuel({
      p1: { lat: p1Coord.lat, lon: p1Coord.lon, color: 0x1cb0f6 },
      p2: { lat: p2Coord.lat, lon: p2Coord.lon, color: 0xff4b4b },
      location,
    })

    sound.pop(0.5)
    sound.arc(0.55, 1.5)
  }, [phase, guess, duelBot, location, duelRound])

  const submitFriendGuess = useCallback(async (guessToSubmit) => {
    if (!duelRoomCode || !location) return false
    lastGuessSubmitAtRef.current = Date.now()
    try {
      const res = await fetch(`/api/duels/${encodeURIComponent(duelRoomCode)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_guess',
          role: duelIsHost ? 'host' : 'guest',
          round: duelRound,
          guess: guessToSubmit ? { lat: guessToSubmit.lat, lon: guessToSubmit.lon } : null,
          // The server derives the true location itself; never send it.
        }),
      })
      return res.ok
    } catch {
      return false
    }
  }, [duelRoomCode, duelIsHost, duelRound, location])

  const handleConfirmDuel = useCallback(() => {
    if (!guess || phase !== 'duel_guessing' || p1LockedInRef.current) return
    p1LockedInRef.current = true
    setP1LockedIn(true)
    engineRef.current?.setInteractive(false)
    sound.confirm()

    if (duelRoomCode) {
      if (!friendGuessSubmittedRef.current) {
        friendGuessSubmittedRef.current = true
        submitFriendGuess(guess).then((ok) => {
          if (!ok) friendGuessSubmittedRef.current = false
        })
      }
      return
    }

    if (p2LockedIn) {
      handleDuelReveal()
    } else {
      if (botTimerRef.current) clearTimeout(botTimerRef.current)
      botTimerRef.current = setTimeout(() => {
        setP2LockedIn(true)
      }, Math.min(5000, duelTimeLeft * 1000))
    }
  }, [guess, phase, p2LockedIn, duelTimeLeft, handleDuelReveal, duelRoomCode, submitFriendGuess])

  const handleNextDuelRound = useCallback(() => {
    if (isDuelMatchOver) {
      if (duelWinner === 'p1') {
        sound.fanfare()
      }
      setPhase('duel_match_over')
      return
    }

    if (duelRoomCode) {
      if (p1NextReady) return
      setP1NextReady(true)
      fetch(`/api/duels/${encodeURIComponent(duelRoomCode)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ready_next',
          role: duelIsHost ? 'host' : 'guest',
        }),
      }).catch(() => {
        setP1NextReady(false)
      })
      return
    }

    const nextRound = duelRound + 1
    setDuelRound(nextRound)
    setRoundIndex(Math.max(0, Math.min(deck.length - 1, nextRound - 1)))
    setGuess(null)
    setP1LockedIn(false)
    setP2LockedIn(false)
    setP1NextReady(false)
    setP2NextReady(false)
    setNextRoundCountdown(null)
    setDuelRoundResult(null)
    setPhotoState('loading')
    duelRevealHandledRef.current = false
    friendGuessSubmittedRef.current = false
    setPhase('duel_guessing')
    sound.roundStart?.()
    engineRef.current?.startRound()
  }, [isDuelMatchOver, duelWinner, duelRound, deck.length, duelRoomCode, duelIsHost, p1NextReady])

  const handleLeaveDuel = useCallback(() => {
    if (duelTimerRef.current) clearInterval(duelTimerRef.current)
    if (botTimerRef.current) clearTimeout(botTimerRef.current)
    if (duelPollRef.current) clearInterval(duelPollRef.current)
    engineRef.current?.clearMarkers()
    sound.stopReactions?.()
    // Tell the room we left so the opponent/poll state does not stay "ready"
    if (duelRoomCode) {
      fetch(`/api/duels/${encodeURIComponent(duelRoomCode)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unready', role: duelIsHost ? 'host' : 'guest' }),
        keepalive: true,
      }).catch(() => { })
    }
    setGameMode('solo')
    setDuelRoomCode('')
    setDuelIsHost(true)
    setP1Hp(INITIAL_HP)
    setP2Hp(INITIAL_HP)
    setDuelRound(1)
    setDuelRoundResult(null)
    setIsDuelMatchOver(false)
    setDuelWinner(null)
    setP1NextReady(false)
    setP2NextReady(false)
    setNextRoundCountdown(null)
    setP1LockedIn(false)
    setP2LockedIn(false)
    setGuess(null)
    setRoundIndex(0)
    setResults([])
    setTotalScore(0)
    setScoreSaved(false)
    setScoreSaveFailed(false)
    duelRevealHandledRef.current = false
    friendGuessSubmittedRef.current = false
    duelOutcomeRef.current = null
    setDeck(buildDeck())
    setPhase('intro')
  }, [duelRoomCode, duelIsHost])

  // Duel Guessing countdown and simulated bot thinking
  useEffect(() => {
    if (gameMode !== 'duel' || phase !== 'duel_guessing' || !location) return

    setDuelTimeLeft(15)
    setP1LockedIn(false)
    setP2LockedIn(false)
    duelRevealHandledRef.current = false
    friendGuessSubmittedRef.current = false

    const isFriendDuel = Boolean(duelRoomCode)

    if (!isFriendDuel) {
      const botGuess = generateBotGuess(duelBot, location)
      botGuessRef.current = botGuess

      botTimerRef.current = setTimeout(() => {
        setP2LockedIn(true)
      }, botGuess.thinkTimeSec * 1000)
    } else {
      botGuessRef.current = null
    }

    duelTimerRef.current = setInterval(() => {
      setDuelTimeLeft((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => {
      if (duelTimerRef.current) clearInterval(duelTimerRef.current)
      if (botTimerRef.current) clearTimeout(botTimerRef.current)
    }
  }, [gameMode, phase, duelRound, duelBot, location, duelRoomCode])

  // Countdown tick sounds live in an effect (state updaters must stay pure)
  useEffect(() => {
    if (gameMode === 'duel' && phase === 'duel_guessing' && duelTimeLeft > 0 && duelTimeLeft <= 5) {
      sound.countdownTick?.()
    }
  }, [duelTimeLeft, gameMode, phase])

  // Reveal duel round when both players lock in or timer hits 0
  useEffect(() => {
    if (gameMode !== 'duel' || phase !== 'duel_guessing') return

    if (duelRoomCode) {
      if (duelTimeLeft === 0) {
        setP1LockedIn(true)
        if (Date.now() - lastGuessSubmitAtRef.current > 2500) {
          submitFriendGuess(guess)
        }
      }
      return
    }

    if ((p1LockedIn && p2LockedIn) || duelTimeLeft === 0) {
      handleDuelReveal()
    }
  }, [p1LockedIn, p2LockedIn, duelTimeLeft, gameMode, phase, handleDuelReveal, duelRoomCode, guess, submitFriendGuess])

  // Poll friend duel room for live multiplayer state
  useEffect(() => {
    if (gameMode !== 'duel' || !duelRoomCode) return
    if (!['duel_guessing', 'duel_revealing', 'duel_result', 'duel_match_over'].includes(phase)) return

    let cancelled = false

    const applyServerState = (room) => {
      const gs = room?.gameState
      if (!gs || cancelled) return

      const myRoleIsHost = duelIsHost
      const myGuess = myRoleIsHost ? gs.p1Guess : gs.p2Guess
      const oppGuess = myRoleIsHost ? gs.p2Guess : gs.p1Guess
      const myHp = myRoleIsHost ? gs.p1Hp : gs.p2Hp
      const oppHp = myRoleIsHost ? gs.p2Hp : gs.p1Hp

      if (typeof myHp === 'number') setP1Hp(myHp)
      if (typeof oppHp === 'number') setP2Hp(oppHp)

      if (phase === 'duel_guessing') {
        // Adopt the server's round after a reload/rejoin/desync: guesses are
        // only accepted for the current server round, so a stale local round
        // would soft-lock the duel. The deck is seed-derived, so indexes align.
        if (gs.phase === 'guessing' && typeof gs.round === 'number' && gs.round !== duelRound) {
          setDuelRound(gs.round)
          setRoundIndex(Math.max(0, Math.min(deck.length - 1, gs.round - 1)))
          setGuess(null)
          setP1LockedIn(false)
          setP2LockedIn(false)
          friendGuessSubmittedRef.current = false
          duelRevealHandledRef.current = false
          setPhotoState('loading')
          engineRef.current?.startRound()
          return
        }

        if (oppGuess) setP2LockedIn(true)
        if (myGuess) setP1LockedIn(true)

        // Self-heal: if I believe I locked in but the server has no guess
        // from me (dropped/ignored submit), retry on a throttle. This
        // prevents the permanent "both locked in, waiting" deadlock.
        if (!myGuess && p1LockedIn && Date.now() - lastGuessSubmitAtRef.current > 2500) {
          submitFriendGuess(guess)
        }

        if ((gs.phase === 'revealing' || gs.phase === 'match_over') && gs.roundResult && gs.round === duelRound && !duelRevealHandledRef.current) {
          duelRevealHandledRef.current = true
          if (duelTimerRef.current) clearInterval(duelTimerRef.current)
          if (botTimerRef.current) clearTimeout(botTimerRef.current)

          const serverResult = gs.roundResult
          const p1Km = myRoleIsHost ? serverResult.p1Km : serverResult.p2Km
          const p2Km = myRoleIsHost ? serverResult.p2Km : serverResult.p1Km
          const p1Damage = myRoleIsHost ? serverResult.p1Damage : serverResult.p2Damage
          const p2Damage = myRoleIsHost ? serverResult.p2Damage : serverResult.p1Damage
          const winner = serverResult.winner === 'tie'
            ? 'tie'
            : (myRoleIsHost ? serverResult.winner : (serverResult.winner === 'p1' ? 'p2' : 'p1'))

          const mappedResult = {
            roundNumber: serverResult.roundNumber,
            multiplier: serverResult.multiplier,
            p1Km,
            p2Km,
            diffKm: serverResult.diffKm,
            winner,
            p1Damage,
            p2Damage,
            matchOver: Boolean(serverResult.matchOver),
            matchWinner: myRoleIsHost
              ? serverResult.matchWinner
              : serverResult.matchWinner === 'p1'
                ? 'p2'
                : serverResult.matchWinner === 'p2'
                  ? 'p1'
                  : serverResult.matchWinner,
          }

          duelOutcomeRef.current = mappedResult
          setP1Hp(myHp)
          setP2Hp(oppHp)
          setPhase('duel_revealing')

          const p1Coord = (myGuess && typeof myGuess.lat === 'number') ? myGuess : (guess || { lat: 0, lon: 0 })
          const p2Coord = (oppGuess && typeof oppGuess.lat === 'number') ? oppGuess : { lat: 0, lon: 0 }
          const revealLocation = serverResult.location || location

          engineRef.current?.revealDuel({
            p1: { lat: p1Coord.lat, lon: p1Coord.lon, color: 0x1cb0f6 },
            p2: { lat: p2Coord.lat, lon: p2Coord.lon, color: 0xff4b4b },
            location: revealLocation,
          })

          sound.pop(0.5)
          sound.arc(0.55, 1.5)
        }
      }

      if ((phase === 'duel_result' || phase === 'duel_match_over') && gs.phase === 'guessing' && !gs.matchOver && gs.round === 1) {
        // Rematch started by either player
        setDuelRound(1)
        setRoundIndex(0)
        setP1Hp(myHp)
        setP2Hp(oppHp)
        setGuess(null)
        setP1LockedIn(false)
        setP2LockedIn(false)
        setP1NextReady(false)
        setP2NextReady(false)
        setNextRoundCountdown(null)
        setDuelRoundResult(null)
        setIsDuelMatchOver(false)
        setDuelWinner(null)
        setPhotoState('loading')
        duelRevealHandledRef.current = false
        friendGuessSubmittedRef.current = false
        duelOutcomeRef.current = null
        setPhase('duel_guessing')
        engineRef.current?.startRound()
        return
      }

      if (phase === 'duel_result' && gs.phase === 'guessing' && gs.round > duelRound) {
        // Opponent advanced to next round - sync
        setDuelRound(gs.round)
        setRoundIndex(Math.max(0, Math.min(deck.length - 1, gs.round - 1)))
        setGuess(null)
        setP1LockedIn(false)
        setP2LockedIn(false)
        setP1NextReady(false)
        setP2NextReady(false)
        setNextRoundCountdown(null)
        setDuelRoundResult(null)
        setPhotoState('loading')
        duelRevealHandledRef.current = false
        friendGuessSubmittedRef.current = false
        setPhase('duel_guessing')
        engineRef.current?.startRound()
        return
      }

      if (phase === 'duel_result') {
        const myNextReady = myRoleIsHost ? Boolean(gs.p1NextReady) : Boolean(gs.p2NextReady)
        const oppNextReady = myRoleIsHost ? Boolean(gs.p2NextReady) : Boolean(gs.p1NextReady)
        setP1NextReady(myNextReady)
        setP2NextReady(oppNextReady)
        if (typeof gs.nextDeadlineAt === 'number') {
          const secs = Math.max(0, Math.ceil((gs.nextDeadlineAt - Date.now()) / 1000))
          setNextRoundCountdown(secs)
        } else {
          setNextRoundCountdown(null)
        }
      }
    }

    const poll = async () => {
      try {
        const res = await fetch(`/api/duels/${encodeURIComponent(duelRoomCode)}`, { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled) applyServerState(data.room)
      } catch {
        // ignore polling errors
      }
    }

    poll()
    duelPollRef.current = setInterval(poll, 1200)

    return () => {
      cancelled = true
      if (duelPollRef.current) clearInterval(duelPollRef.current)
    }
  }, [gameMode, duelRoomCode, duelIsHost, phase, duelRound, deck.length, guess, location, p1LockedIn, submitFriendGuess])

  const handleStart = () => {
    sound.unlock()
    sound.start()
    const freshDeck = buildDeck()
    setDeck(freshDeck)
    setRoundIndex(0)
    setRoundResult(null)
    setResults([])
    setTotalScore(0)
    setGuess(null)
    setPhotoCollapsed(false)
    setPhotoState('loading')
    setScoreSaved(false)
    setScoreSaveFailed(false)
    setPhase('guessing')
    engineRef.current?.startRound()
  }

  const handleConfirm = useCallback(() => {
    if (!guess || phase !== 'guessing' || !location) return

    const km = distanceKm(guess.lat, guess.lon, location.lat, location.lon)
    const points = scoreForDistance(km)
    const tier = tierForPoints(points)
    const result = { ...location, km, points, tier, guess }

    pendingTierRef.current = tier
    setRoundResult(result)
    setResults((previous) => [...previous, result])
    setTotalScore((previous) => previous + points)
    setPhase('revealing')

    engineRef.current?.reveal(location)

    sound.confirm()
    sound.pop(0.5)
    sound.arc(0.55, 1.5)
  }, [guess, phase, location])

  // Post the final score once (guarded against double-submit); failures are
  // surfaced on the final screen with a retry instead of being swallowed.
  const submitFinalScore = useCallback(async () => {
    if (scoreSubmitInFlightRef.current || scoreSaved) return
    scoreSubmitInFlightRef.current = true
    setScoreSaveFailed(false)
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          totalScore,
          maxScore: MAX_TOTAL,
          roundsPlayed: deck.length,
          details: results,
          playerName: user?.name || 'Guest Explorer',
          playerAvatar: user?.avatar || 'felix',
        }),
      })
      if (!res.ok) throw new Error(`Score save failed (${res.status})`)
      setScoreSaved(true)
    } catch {
      setScoreSaveFailed(true)
    } finally {
      scoreSubmitInFlightRef.current = false
    }
  }, [token, totalScore, deck.length, results, user, scoreSaved])

  const handleNext = useCallback(() => {
    sound.click()

    if (roundIndex >= deck.length - 1) {
      setPhase('final')
      sound.fanfare()
      submitFinalScore()
      return
    }

    const nextIndex = roundIndex + 1
    setRoundIndex(nextIndex)
    setRoundResult(null)
    setGuess(null)
    setPhotoCollapsed(false)
    setPhotoState('loading')
    setPhase('guessing')
    engineRef.current?.startRound()
    sound.roundStart()
  }, [roundIndex, deck.length, submitFinalScore])

  const handleRestart = useCallback(() => {
    const nextDeck = buildDeck(deck.map((item) => item.id))

    setDeck(nextDeck)
    setRoundIndex(0)
    setRoundResult(null)
    setResults([])
    setTotalScore(0)
    setGuess(null)
    setPhotoCollapsed(false)
    setPhotoState('loading')
    setLightboxOpen(false)
    setPhase('guessing')
    setScoreSaved(false)
    setScoreSaveFailed(false)
    pendingTierRef.current = null

    engineRef.current?.startRound()
    sound.start()
  }, [deck])

  const toggleMute = useCallback(() => {
    const next = !sound.isMuted
    sound.setMuted(next)
    setMuted(next)
    if (!next) sound.click()
  }, [])

  // Reset photo skeleton when round changes
  useEffect(() => {
    setPhotoState('loading')
  }, [roundIndex, deck])

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return

      if (event.key === 'Escape') {
        if (activeModal) {
          setActiveModal(null)
          return
        }
        setLightboxOpen(false)
        return
      }

      // Never fire gameplay shortcuts behind an open modal/lightbox
      // (Enter on a focused modal button must only activate that button).
      if (activeModal || lightboxOpen) return

      if (event.key.toLowerCase() === 'm' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        toggleMute()
        return
      }

      if (event.key === 'Enter' && phase === 'guessing' && guess) {
        event.preventDefault()
        handleConfirm()
      }

      if (event.key === 'Enter' && phase === 'duel_guessing' && guess && !p1LockedIn) {
        event.preventDefault()
        handleConfirmDuel()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, guess, handleConfirm, handleConfirmDuel, toggleMute, activeModal, lightboxOpen, p1LockedIn])

  // Small pulse when total score updates
  useEffect(() => {
    const node = scoreRef.current
    if (!node || totalScore === 0) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    node.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.04)' },
        { transform: 'scale(1)' },
      ],
      { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
  }, [totalScore])

  const openLightbox = () => {
    sound.click()
    setLightboxOpen(true)
  }

  const hint =
    phase === 'revealing'
      ? 'Revealing the answer. Watch the route on the globe.'
      : phase === 'result'
        ? 'Round complete. Continue when you are ready.'
        : gameMode === 'duel' && p1LockedIn
          ? 'Guess locked in. Waiting for your opponent…'
          : guess
          ? isTouch
            ? 'Pin placed. Tap confirm, or tap elsewhere to move it.'
            : 'Pin placed. Adjust it, or confirm with Enter.'
          : isTouch
            ? 'Drag to rotate. Pinch to zoom. Tap the globe to drop your pin.'
            : 'Drag to rotate. Scroll to zoom. Click the globe to drop your pin.'

  const userAvatar = user ? getAvatarById(user.avatar) : null

  // Keyboard pin placement: focus the globe, move with arrow keys
  // (Shift = larger steps), then Enter confirms as usual.
  const handleStageKeyDown = (event) => {
    const inGuessing = phase === 'guessing' || phase === 'duel_guessing'
    if (!inGuessing || (phase === 'duel_guessing' && p1LockedIn)) return

    const step = event.shiftKey ? 10 : 2
    const current = guess || { lat: 20, lon: 0 }
    let { lat, lon } = current
    switch (event.key) {
      case 'ArrowUp':
        lat = Math.min(90, lat + step)
        break
      case 'ArrowDown':
        lat = Math.max(-90, lat - step)
        break
      case 'ArrowLeft':
        lon = lon - step < -180 ? lon - step + 360 : lon - step
        break
      case 'ArrowRight':
        lon = lon + step > 180 ? lon + step - 360 : lon + step
        break
      default:
        return
    }
    event.preventDefault()
    // Hide the confirm button while arrow-placing; it reappears ~0.9s
    // after the last arrow press (once the flag screen tracking resumes).
    keyboardPlacingRef.current = true
    if (confirmRef.current) confirmRef.current.style.visibility = 'hidden'
    if (keyboardPlacingTimeoutRef.current) clearTimeout(keyboardPlacingTimeoutRef.current)
    keyboardPlacingTimeoutRef.current = setTimeout(() => {
      keyboardPlacingRef.current = false
    }, 900)
    handlePick({ lat, lon })
  }

  return (
    <div className="app">
      <div
        className="stage"
        ref={stageRef}
        tabIndex={0}
        role="application"
        aria-label="Interactive globe. Click or tap to drop your pin, or focus here and use the arrow keys to place it. Press Enter to confirm."
        onKeyDown={handleStageKeyDown}
      />
      <span className="sr-only" aria-live="polite">
        {guess ? `Pin placed at latitude ${guess.lat.toFixed(1)}, longitude ${guess.lon.toFixed(1)}.` : ''}
      </span>

      {phase !== 'intro' && gameMode === 'solo' && (
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">
              <Icon name="globe" size={23} strokeWidth={2} />
            </span>
            <div className="brand-text">
              <strong>GeoGuess</strong>
              <span className="meta">Globe edition</span>
            </div>
          </div>

          <div className="round-block" aria-label={`Round ${roundIndex + 1} of ${deck.length}`}>
            <div className="round-track" aria-hidden="true">
              {deck.map((item, index) => {
                const done = index < roundIndex || phase === 'final'
                const current = index === roundIndex && phase !== 'final'
                return (
                  <span
                    key={item.id}
                    className={`round-dot${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}
                  >
                    {done ? <Icon name="check" size={15} strokeWidth={3} /> : index + 1}
                  </span>
                )
              })}
            </div>
          </div>

          <div className="topbar-right">
            {/* User Account / Profile Button */}
            {user ? (
              <button
                type="button"
                className="user-pill-btn"
                onClick={() => setActiveModal('profile')}
                title="View your explorer profile & stats"
              >
                <img
                  src={userAvatar?.src || '/avatars/felix.svg'}
                  alt={user.name}
                  width={22}
                  height={22}
                  style={{ borderRadius: '50%', display: 'block' }}
                />
                <span className="user-pill-name">{user.name}</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-sm btn-ghost user-join-btn"
                onClick={() => setActiveModal('register')}
              >
                <Icon name="user" size={16} />
                <span>Join / Sign In</span>
              </button>
            )}

            <div className="score-block" aria-label="Current score">
              <span className="score-star">
                <Icon name="star" size={17} />
              </span>
              <span className="score-value" ref={scoreRef}>
                <AnimatedNumber value={totalScore} />
              </span>
            </div>

            <button
              type="button"
              className="sound-btn"
              onClick={toggleMute}
              aria-label={muted ? 'Turn sound on' : 'Mute sound'}
              aria-pressed={!muted}
              title={muted ? 'Turn sound on (M)' : 'Mute sound (M)'}
            >
              <Icon name={muted ? 'volumeOff' : 'volume'} size={19} strokeWidth={2.2} />
            </button>

            <button
              type="button"
              className="sound-btn"
              onClick={() => setActiveModal('settings')}
              aria-label="Game settings"
              title="Settings & Appearance"
            >
              <Icon name="settings" size={19} strokeWidth={2.2} />
            </button>
          </div>
        </header>
      )}

      {/* 1v1 Duel HUD */}
      {phase !== 'intro' && gameMode === 'duel' && (
        <DuelHud
          p1={{
            name: user?.name || 'You',
            avatar: user?.avatar || 'felix',
            hp: p1Hp,
            maxHp: INITIAL_HP,
            isLockedIn: p1LockedIn,
          }}
          p2={{
            name: duelBot?.name || 'Opponent',
            avatar: duelBot?.avatar || 'aneka',
            hp: p2Hp,
            maxHp: INITIAL_HP,
            isLockedIn: p2LockedIn,
          }}
          timeLeft={duelTimeLeft}
          roundNumber={duelRound}
          totalRounds={5}
          multiplier={getRoundMultiplier(duelRound)}
          phase={phase}
          onLeaveDuel={handleLeaveDuel}
          onOpenSettings={() => setActiveModal('settings')}
        />
      )}

      {phase !== 'intro' && phase !== 'duel_match_over' && (
        <PhotoPanel
          location={location}
          photoState={photoState}
          hint={hint}
          roundNumber={gameMode === 'duel' ? duelRound : roundIndex + 1}
          totalRounds={gameMode === 'duel' ? 5 : deck.length}
          collapsed={photoCollapsed}
          onToggleCollapse={setPhotoCollapsed}
          onLoad={() => setPhotoState('ready')}
          onError={() => setPhotoState('error')}
          onExpand={openLightbox}
        />
      )}

      {phase !== 'intro' && (
        <div className="map-controls" aria-label="Globe controls">
          <button
            type="button"
            onClick={() => engineRef.current?.zoom(0.82)}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <Icon name="plus" size={19} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={() => engineRef.current?.zoom(1.22)}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <Icon name="minus" size={19} strokeWidth={2.4} />
          </button>
          <span className="map-divider" aria-hidden="true" />
          <button
            type="button"
            onClick={() => engineRef.current?.resetView()}
            aria-label="Reset globe view"
            title="Reset view"
          >
            <Icon name="compass" size={19} strokeWidth={2.2} />
          </button>
        </div>
      )}

      {/* Confirm Button */}
      {((gameMode === 'solo' && phase === 'guessing') || (gameMode === 'duel' && phase === 'duel_guessing' && !p1LockedIn)) && guess && (
        <button
          type="button"
          ref={confirmRef}
          className="confirm-btn"
          onClick={gameMode === 'duel' ? handleConfirmDuel : handleConfirm}
        >
          <Icon name="check" size={14} strokeWidth={2.2} />
          {gameMode === 'duel' ? 'Lock In Guess' : 'Confirm guess'}
          <kbd>Enter</kbd>
        </button>
      )}

      {gameMode === 'duel' && phase === 'duel_guessing' && p1LockedIn && (
        <div className="duel-wait-pill" role="status" aria-live="polite">
          <span className="duel-wait-dot" aria-hidden="true" />
          <span>
            {p2LockedIn
              ? 'Both locked in — revealing...'
              : duelRoomCode
                ? 'Guess locked. Waiting for opponent...'
                : 'Guess locked. Waiting for opponent...'}
          </span>
        </div>
      )}

      {/* Solo Result Card & Center Reaction Callout */}
      {gameMode === 'solo' && phase === 'result' && roundResult && (
        <>
          {roundResult.reaction && (
            <ReactionCallout reaction={roundResult.reaction} tier={roundResult.tier} />
          )}
          <ResultCard result={roundResult} isLast={isLastRound} onNext={handleNext} />
        </>
      )}

      {/* 1v1 Duel Round Result & Center Reaction Callout */}
      {gameMode === 'duel' && phase === 'duel_result' && duelRoundResult && (
        <>
          {duelRoundResult.reaction && (
            <ReactionCallout
              reaction={duelRoundResult.reaction}
              tier={
                duelRoundResult.winner === 'p1'
                  ? 'duel_win'
                  : duelRoundResult.winner === 'p2'
                    ? 'duel_loss'
                    : 'okay'
              }
            />
          )}
          <DuelRoundResult
            result={duelRoundResult}
            p1={{
              name: user?.name || 'You',
              avatar: user?.avatar || 'felix',
              hp: p1Hp,
            }}
            p2={{
              name: duelBot?.name || 'Opponent',
              avatar: duelBot?.avatar || 'aneka',
              hp: p2Hp,
            }}
            isMatchOver={isDuelMatchOver}
            onNext={handleNextDuelRound}
            isFriendDuel={Boolean(duelRoomCode)}
            myNextReady={p1NextReady}
            opponentNextReady={p2NextReady}
            nextCountdown={nextRoundCountdown}
          />
        </>
      )}

      {/* 1v1 Match Over Modal */}
      {gameMode === 'duel' && phase === 'duel_match_over' && (
        <DuelGameOverModal
          isOpen={true}
          isWinner={duelWinner === 'p1'}
          isTie={duelWinner === 'tie'}
          p1={{
            name: user?.name || 'You',
            avatar: user?.avatar || 'felix',
            hp: p1Hp,
          }}
          p2={{
            name: duelBot?.name || 'Opponent',
            avatar: duelBot?.avatar || 'aneka',
            hp: p2Hp,
          }}
          roundsPlayed={duelRound}
          onRematch={() =>
            duelRoomCode
              ? handleStartDuel({
                  opponentType: 'friend',
                  roomCode: duelRoomCode,
                  isHost: duelIsHost,
                  opponentName: duelBot?.name,
                  opponentAvatar: duelBot?.avatar,
                })
              : handleStartDuel({ bot: duelBot })
          }
          onExit={handleLeaveDuel}
        />
      )}

      {phase === 'final' && (
        <FinalScreen
          results={results}
          totalScore={totalScore}
          maxTotal={MAX_TOTAL}
          onRestart={handleRestart}
          scoreSaved={scoreSaved}
          scoreSaveFailed={scoreSaveFailed}
          onRetrySaveScore={submitFinalScore}
          user={user}
          onOpenLeaderboard={() => setActiveModal('leaderboard')}
        />
      )}

      {phase === 'intro' && (
        <IntroScreen
          onStart={handleStart}
          onOpenDuel={() => setActiveModal('duel_lobby')}
          muted={muted}
          onToggleMute={toggleMute}
          user={user}
          onOpenRegister={() => setActiveModal('register')}
          onOpenLogin={() => setActiveModal('login')}
          onOpenLeaderboard={() => setActiveModal('leaderboard')}
          onOpenProfile={() => setActiveModal('profile')}
        />
      )}

      {lightboxOpen && location && (
        <Lightbox
          location={location}
          roundNumber={roundIndex + 1}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {/* Distinct, Unmerged Modals */}
      <RegisterModal
        isOpen={activeModal === 'register'}
        onClose={() => setActiveModal(null)}
        onAuthSuccess={handleAuthSuccess}
        onSwitchToLogin={() => setActiveModal('login')}
      />

      <LoginModal
        isOpen={activeModal === 'login'}
        onClose={() => setActiveModal(null)}
        onAuthSuccess={handleAuthSuccess}
        onSwitchToRegister={() => setActiveModal('register')}
      />

      <LeaderboardModal
        isOpen={activeModal === 'leaderboard'}
        onClose={() => setActiveModal(null)}
      />

      <ProfileModal
        isOpen={activeModal === 'profile'}
        onClose={() => setActiveModal(null)}
        user={user}
        token={token}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
      />



      <SettingsModal
        isOpen={activeModal === 'settings'}
        onClose={() => setActiveModal(null)}
        theme={theme}
        onThemeChange={handleThemeChange}
        globeTexture={globeTexture}
        onGlobeTextureChange={handleGlobeTextureChange}
      />

      <DuelLobbyModal
        isOpen={activeModal === 'duel_lobby'}
        onClose={() => setActiveModal(null)}
        onStartDuel={handleStartDuel}
        user={user}
        initialRoomCode={initialDuelCode}
      />
    </div>
  )
}
