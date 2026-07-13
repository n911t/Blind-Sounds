# PROJECT_MAP.md — Memory Match: Cozy Forest (Sound Edition — Music Theory)

## [TECH_STACK]
- **Runtime**: Browser ES5+ (IIFE, no modules)
- **Language**: Vanilla JavaScript
- **Styling**: CSS3 Custom Properties, Grid, 3D Transforms, Keyframe Animations
- **Audio**: Web Audio API (procedural oscillator synthesis — 4 instrument timbres)
- **Music Theory**: 12-TET equal temperament, A4 = 440 Hz, accurate scale generation
- **Assets**: Zero external files (emoji + CSS gradients + procedural audio)
- **Build**: None — serve as static files via any HTTP server

## [SYSTEM_FLOW]
```
LOAD → THEORY.generateScale(root, type) → makeDeck() → render() → updateScaleInfo() → wait

FIRST CLICK → ensureAudio() → startTick() → flip → playNote(freq) → first = card

SECOND CLICK → flip → playNote(freq) → second = card → locked = true → moves++
  ├─ MATCH (first.type === second.type)
  │   → .matched class → note face reveals name + arabic + degree + quality + freq → particles → sfxMatch → matched++
  │   → if matched === totalPairs → onWin()
  └─ MISMATCH
      → .wrong class → wobble anim → sfxFail
      → 1100ms delay → unflip both → reset pair

VICTORY → stopTick → sfxWin → confetti → show overlay
  └─ "العب مرة أخرى" → restart() → full reset → makeDeck → render

SETTINGS (any change → restart):
  ├─ Difficulty [سهل / متوسط / صعب] → changes pair count
  ├─ Root Note [دو/ري/مي/فا/صول/لا/سي + sharps] → changes tonic
  ├─ Scale [كبير / صغير / دوريان / ميكсолديان / بيناتوني / بلوز / هارموني] → changes intervals
  └─ Instrument [بيانو / قيثارة / فلوت / جرس خشبي] → changes timbre (no restart)
```

## [ARCHITECTURE]

### Files
| File | Role |
|------|------|
| `index.html` | Structure, RTL, ARIA, settings UI, scale info display |
| `style.css` | Theme, layout, 3-face card, animations, root note grid |
| `app.js` | IIFE: THEORY engine, audio, deck, render, logic, settings |
| `PROJECT_MAP.md` | This file |

### THEORY Engine (Music Theory Module)
| Function | Purpose |
|----------|---------|
| `THEORY.generateScale(root, type)` | Returns array of note objects with name, arabicName, freq, midi, degree, degreeName, quality |
| `THEORY.midiToFreq(midi)` | Converts MIDI number to frequency (A4 = 440 Hz, 12-TET) |
| `THEORY.noteIndex(name)` | Converts note name (e.g., "C#") to chromatic index (0-11) |
| `THEORY.getCircleOfFifths(root)` | Returns 12-note circle of fifths starting from root |
| `THEORY.getCircleOfFourths(root)` | Returns 12-note circle of fourths starting from root |
| `THEORY.NOTE_NAMES` | Array: ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"] |
| `THEORY.ARABIC_NAMES` | Map: note → Arabic name (دو/ري/مي/فا/صول/لا/سي) |
| `THEORY.SCALES` | Scale definitions with intervals, degree names, chord qualities |

### Card 3-Face Design
| Face | CSS Class | State | Content |
|------|-----------|-------|---------|
| 1. Back | `.card-back` | Default (face-down) | Wood texture + dashed circle |
| 2. Front | `.card-front` | `.flipped` | Uniform ♪ icon (same for all cards) |
| 3. Note | `.card-note` | `.matched` | Note name + Arabic name + degree/quality + frequency |

### Audio Instruments (Web Audio API)
| Key | Name | Technique |
|-----|------|-----------|
| `piano` | بيانو | sine + triangle harmonics, percussive envelope |
| `guitar` | قيثارة | sawtooth + lowpass filter, pluck envelope |
| `flute` | فلوت | sine + vibrato oscillator, sustain envelope |
| `xylo` | جرس خشبي | triangle + 3rd harmonic, bell decay |

### Musical Scales (12-TET Accurate)
| Key | Name | Intervals | Chord Qualities |
|-----|------|-----------|-----------------|
| `major` | سلم كبير | 0,2,4,5,7,9,11 | Major,minor,minor,Major,Major,minor,dim |
| `minor` | سلم صغير | 0,2,3,5,7,8,10 | minor,dim,Major,minor,minor,Major,Major |
| `dorian` | سلم دوريان | 0,2,3,5,7,9,10 | minor,minor,Major,Major,minor,dim,Major |
| `mixolydian` | سلم ميكсолديان | 0,2,4,5,7,9,10 | Major,major,dim,minor,minor,major,minor |
| `penta` | سلم بيناتوني | 0,2,4,7,9 | Major,Major,Major,Major,Major |
| `blues` | سلم بلوز | 0,3,5,6,7,10 | Major,Major,Major,Major,Major,Major |
| `harmonic` | سلم هارموني صغير | 0,2,3,5,7,8,11 | minor,dim,aug,minor,Major,Major,dim |

### Root Notes
12 chromatic roots: C, C#, D, D#, E, F, F#, G, G#, A, A#, B
Each with Arabic name: دو, دو#, ري, ري#, مي, فا, فا#, صول, صول#, لا, لا#, سي

### Difficulty
| Key | Pairs | Cards |
|-----|-------|-------|
| `easy` | 4 | 8 (4×2 grid) |
| `medium` | 6 | 12 (4×3 grid) |
| `hard` | 8 | 16 (4×4 grid) |

### State Shape
```
cards:     [{ type, name, arabicName, freq, midi, degree, degreeName, quality, color, idx, el, flipped, matched }]
first:     null | card
second:    null | card
locked:    boolean
moves:     number
matched:   number (0..totalPairs)
totalPairs: number (4 | 6 | 8)
seconds:   number
started:   boolean
diff:      "easy" | "medium" | "hard"
scaleType: "major" | "minor" | "dorian" | "mixolydian" | "penta" | "blues" | "harmonic"
rootNote:  "C" | "C#" | "D" | "D#" | "E" | "F" | "F#" | "G" | "G#" | "A" | "A#" | "B"
inst:      "piano" | "guitar" | "flute" | "xylo"
```

## [VERIFIABLE_GOALS]
| ID | Goal | Status |
|----|------|--------|
| G1 | Grid renders with correct number of cards per difficulty | ✅ |
| G2 | Flip card → 3D rotation + tone plays + sound ring animation | ✅ |
| G3 | Match → cards stay, note name+arabic+degree+quality revealed, particles, chord SFX | ✅ |
| G4 | Mismatch → wobble, flip back after 1.1s, fail SFX | ✅ |
| G5 | Board locked during match check | ✅ |
| G6 | Moves counter increments per pair attempt | ✅ |
| G7 | Timer starts on first click, updates every 1s | ✅ |
| G8 | All matched → overlay, stats, confetti, victory fanfare | ✅ |
| G9 | Restart → full state reset, new shuffle, re-render | ✅ |
| G10 | Difficulty buttons change pair count + restart | ✅ |
| G11 | Root note selector changes tonic + restart | ✅ |
| G12 | Scale selector changes intervals + restart | ✅ |
| G13 | Instrument selector changes timbre (no restart) | ✅ |
| G14 | Scale info box shows current scale notes, frequencies, circle of fifths | ✅ |
| G15 | Mobile touch + desktop click + keyboard (Enter/Space) | ✅ |
| G16 | RTL Arabic UI | ✅ |
| G17 | Reduced-motion + high-contrast media queries | ✅ |
| G18 | Accurate 12-TET frequency calculation (A4 = 440 Hz) | ✅ |
| G19 | No placeholders, no TODO, no dead code | ✅ |

## [ORPHANS_AND_PENDING]
_None — all goals complete._

---
*Last updated: 2026-07-13*
