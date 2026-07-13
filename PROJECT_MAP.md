# PROJECT_MAP.md — Memory Match: Cozy Forest (Sound Edition)

## [TECH_STACK]
- **Runtime**: Browser ES5+ (IIFE, no modules)
- **Language**: Vanilla JavaScript
- **Styling**: CSS3 Custom Properties, Grid, 3D Transforms, Keyframe Animations
- **Audio**: Web Audio API (procedural oscillator synthesis — 4 instrument timbres)
- **Assets**: Zero external files (emoji + CSS gradients + procedural audio)
- **Build**: None — serve as static files via any HTTP server

## [SYSTEM_FLOW]
```
LOAD → makeDeck() [scale × difficulty → pairs] → render() → wait

FIRST CLICK → ensureAudio() → startTick() → flip → playNote(freq) → first = card

SECOND CLICK → flip → playNote(freq) → second = card → locked = true → moves++
  ├─ MATCH (first.type === second.type)
  │   → .matched class → note face reveals name + freq → particles → sfxMatch → matched++
  │   → if matched === totalPairs → onWin()
  └─ MISMATCH
      → .wrong class → wobble anim → sfxFail
      → 1100ms delay → unflip both → reset pair

VICTORY → stopTick → sfxWin → confetti → show overlay
  └─ "العب مرة أخرى" → restart() → full reset → makeDeck → render

SETTINGS (any change → restart):
  ├─ Difficulty [سهل / متوسط / صعب] → changes pair count
  ├─ Scale [كبير / صغير / بيناتوني / بلوز] → changes note set
  └─ Instrument [بيانو / قيثارة / فلوت / جرس خشبي] → changes timbre (no restart)
```

## [ARCHITECTURE]

### Files
| File | Lines | Role |
|------|-------|------|
| `index.html` | ~55 | Structure, RTL, ARIA, settings UI |
| `style.css` | ~260 | Theme, layout, 3-face card, animations |
| `app.js` | ~320 | IIFE: audio, deck, render, logic, settings |
| `PROJECT_MAP.md` | — | This file |

### Card 3-Face Design
| Face | CSS Class | State | Content |
|------|-----------|-------|---------|
| 1. Back | `.card-back` | Default (face-down) | Wood texture + dashed circle |
| 2. Front | `.card-front` | `.flipped` | Uniform ♪ icon (same for all cards) |
| 3. Note | `.card-note` | `.matched` | Note name (دو/ري/مي...) + frequency |

### Audio Instruments (Web Audio API)
| Key | Name | Technique |
|-----|------|-----------|
| `piano` | بيانو | sine + triangle harmonics, percussive envelope |
| `guitar` | قيثارة | sawtooth + lowpass filter, pluck envelope |
| `flute` | فلوت | sine + vibrato oscillator, sustain envelope |
| `xylo` | جرس خشبي | triangle + 3rd harmonic, bell decay |

### Musical Scales
| Key | Name | Notes |
|-----|------|-------|
| `major` | سلم كبير | C D E F G A B C |
| `minor` | سلم صغير | A B C D E F G A |
| `penta` | بيناتوني | C D E G A C |
| `blues` | بلوز | C Eb F Gb G Bb C |

### Difficulty
| Key | Pairs | Cards |
|-----|-------|-------|
| `easy` | 4 | 8 (4×2 grid) |
| `medium` | 6 | 12 (4×3 grid) |
| `hard` | 8 | 16 (4×4 grid) |

### State Shape
```
cards:     [{ type, key, name, freq, color, idx, el, flipped, matched }]
first:     null | card
second:    null | card
locked:    boolean
moves:     number
matched:   number (0..totalPairs)
totalPairs: number (4 | 6 | 8)
seconds:   number
started:   boolean
diff:      "easy" | "medium" | "hard"
scaleKey:  "major" | "minor" | "penta" | "blues"
inst:      "piano" | "guitar" | "flute" | "xylo"
```

## [VERIFIABLE_GOALS]
| ID | Goal | Status |
|----|------|--------|
| G1 | Grid renders with correct number of cards per difficulty | ✅ |
| G2 | Flip card → 3D rotation + tone plays + sound ring animation | ✅ |
| G3 | Match → cards stay, note name revealed, particles, chord SFX | ✅ |
| G4 | Mismatch → wobble, flip back after 1.1s, fail SFX | ✅ |
| G5 | Board locked during match check | ✅ |
| G6 | Moves counter increments per pair attempt | ✅ |
| G7 | Timer starts on first click, updates every 1s | ✅ |
| G8 | All matched → overlay, stats, confetti, victory fanfare | ✅ |
| G9 | Restart → full state reset, new shuffle, re-render | ✅ |
| G10 | Difficulty buttons change pair count + restart | ✅ |
| G11 | Scale selector changes note set + restart | ✅ |
| G12 | Instrument selector changes timbre (no restart) | ✅ |
| G13 | Mobile touch + desktop click + keyboard (Enter/Space) | ✅ |
| G14 | RTL Arabic UI | ✅ |
| G15 | Reduced-motion + high-contrast media queries | ✅ |
| G16 | No placeholders, no TODO, no dead code | ✅ |

## [ORPHANS_AND_PENDING]
_None — all goals complete._

---
*Last updated: 2026-07-13*