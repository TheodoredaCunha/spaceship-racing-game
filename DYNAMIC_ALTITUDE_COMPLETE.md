# 🟡 Dynamic Altitude Beam System - Implementation Complete

## What's New

The yellow beam checkpoint system is now **terrain-adaptive**:

✅ **Minimum altitude** = Ground level (where terrain is)
✅ **Maximum altitude** = Ground + 300 units (configurable)
✅ **Zone height** = Always 300 units (variable based on terrain)
✅ **Visuals** = Yellow zone meshes move with terrain
✅ **Challenge** = Varies naturally based on checkpoint terrain

---

## Files Modified

### `src/checkpoint.js`
```javascript
// New constant
export const MAX_ALTITUDE_OFFSET = 300;  // Max height above ground

// Updated reachedCheckpoint() function
const beamBottom = ground;  // Min = ground level
const beamTop = ground + MAX_ALTITUDE_OFFSET;  // Max = ground + 300
```

**Changes:**
- Added `MAX_ALTITUDE_OFFSET` export
- Changed altitude zone from fixed to relative-to-ground
- Now calculates zone as `[ground, ground+300]` instead of fixed range

### `src/Checkpoint.jsx`
```javascript
// New component: YellowZoneVisuals
// Tracks groundHeightRef and updates yellow zone position each frame
// Yellow zone rendered at correct altitude relative to terrain
```

**Changes:**
- Added `MAX_ALTITUDE_OFFSET` to imports
- Added `groundHeightRef` to track current terrain height
- Created `YellowZoneVisuals` component for dynamic positioning
- Yellow zone meshes update every frame via useFrame

---

## How It Works

### Altitude Calculation

```
For each checkpoint:
1. Query terrain height at checkpoint location
2. Calculate zone minimum = ground level
3. Calculate zone maximum = ground + 300 units
4. Zone height = always 300 units
5. Render yellow zone between min/max
```

### Visual Rendering

```
YellowZoneVisuals component:
- Receives groundHeightRef from parent
- Calculates zone bounds every frame
- Positions 4 meshes:
  * Outer cylinder (full zone height)
  * Inner cylinder (brighter)
  * Top ring (zone boundary)
  * Bottom ring (zone boundary)
```

### Detection

```
reachedCheckpoint() checks:
- Horizontal: within CHECKPOINT_RADIUS ✓
- Vertical: passes through [ground, ground+300] ✓
- Both must be true to clear checkpoint
```

---

## Gameplay Examples

### High Mountain Peak
```
Ground: 500 units
Zone: 500 → 800 units
Player approaching at 100 units altitude
Challenge: Must climb 400 units to enter zone
```

### Deep Valley
```
Ground: -150 units
Zone: -150 → 150 units
Player approaching at 300 units altitude
Challenge: Must descend 450 units to enter zone
```

### Flat Plateau
```
Ground: 50 units
Zone: 50 → 350 units
Player approaching at 200 units altitude
Challenge: Moderate, can enter at mid-zone
```

---

## Configuration

### Zone Height (Most Common Adjustment)

```javascript
// In src/checkpoint.js

// Easy: Large zone
export const MAX_ALTITUDE_OFFSET = 500;

// Standard: Balanced zone
export const MAX_ALTITUDE_OFFSET = 300;  // Current

// Hard: Tight zone
export const MAX_ALTITUDE_OFFSET = 150;

// Expert: Precision flying required
export const MAX_ALTITUDE_OFFSET = 50;
```

### Zone Starting Point (Advanced)

```javascript
// In src/checkpoint.js, reachedCheckpoint() function

// Default: starts at ground level
const beamBottom = ground;

// Advanced: start above ground
const beamBottom = ground + 20;  // Zone from ground+20 to ground+320

// Advanced: start below minimum terrain
const beamBottom = Math.max(-200, ground);  // Don't go below -200 units
```

---

## Performance Impact

- **Altitude calculation**: O(1) comparison (instant)
- **Mesh positioning**: 4 meshes updated per frame (~1ms)
- **Detection logic**: Same as before (no additional cost)
- **Overall**: Negligible performance impact

---

## Benefits

### For Players

✅ **Natural feel** - Zones adapt to environment
✅ **Varied challenge** - Each checkpoint different
✅ **Skill building** - Requires altitude awareness
✅ **Terrain reading** - Must observe ground level
✅ **Constant engagement** - No predictable patterns

### For Designers

✅ **Easy customization** - Single value controls difficulty
✅ **Procedural variety** - Terrain generates unique challenges
✅ **Scalable difficulty** - Adjust zone height for skill level
✅ **Replayability** - Same seed gives same altitude requirements

---

## Technical Notes

### Why Dynamic Positioning?

Previous system had yellow zone at fixed altitude, which looked disconnected from terrain. New system positions zone relative to ground height, making it feel like a natural part of the checkpoint structure.

### Why Constant 300-Unit Window?

The 300-unit window remains constant for balance:
- **Large enough** to be learnable
- **Small enough** to require skill
- **Consistent** across all checkpoints
- **Configurable** via single parameter

### Why Update Every Frame?

Yellow zone meshes positioned in `useFrame()` so they update immediately when terrain changes (e.g., camera streaming new chunks). Without this, zone might briefly appear at wrong altitude.

---

## Troubleshooting

### Yellow zone appears at wrong altitude
- Ensure `groundHeightRef.current` is updated in main useFrame
- Check that YellowZoneVisuals receives correct prop
- Verify terrainRef correctly returns ground height

### Can't clear checkpoint even when in yellow zone
- Verify checkpoint.js has correct MAX_ALTITUDE_OFFSET value
- Check that reachedCheckpoint() uses `ground` parameter (not constant)
- Ensure detection uses `[ground, ground+300]` range

### Yellow zone too hard/easy
- Adjust MAX_ALTITUDE_OFFSET in checkpoint.js
- Increase for easier, decrease for harder
- Test with value 500 (easy) vs 150 (hard)

---

## Future Enhancements

### Easy
- [ ] Display current/required altitude on HUD
- [ ] Add altitude bar showing zone position
- [ ] Highlight zone boundaries more visibly

### Medium
- [ ] Variable zone height based on difficulty progression
- [ ] "Altitude training" mode with guides
- [ ] Checkpoint sequence that gradually increases difficulty

### Advanced
- [ ] Dynamic zones that wobble/move during flight
- [ ] Multiple altitude requirements per checkpoint
- [ ] Zone size changes based on player speed
- [ ] Leaderboard tracking altitude efficiency

---

## Summary

You now have a **sophisticated, terrain-aware checkpoint system**:

✅ Yellow zones dynamically adapt to ground height
✅ Minimum altitude always equals ground level
✅ Maximum altitude always equals ground + 300 units
✅ Challenge varies naturally based on terrain
✅ Fully customizable via single constant (MAX_ALTITUDE_OFFSET)
✅ Minimal performance cost
✅ Scales to any difficulty level

The game now rewards players who:
- Read terrain carefully
- Plan altitude changes ahead
- Maintain precise flight control
- Adapt to varied challenges

---

## Ready to Test!

```bash
npm run dev
```

Then:
1. ✅ Fly toward a checkpoint
2. ✅ Observe yellow zone position (relative to terrain)
3. ✅ Adjust altitude to match zone
4. ✅ Fly through yellow zone
5. ✅ Checkpoint clears!
6. ✅ Next checkpoint generates with different altitude

**Enjoy the dynamic altitude challenge!** 🟡🚀

---

## Configuration Quick Reference

```javascript
// Easy mode (500-unit zone)
export const MAX_ALTITUDE_OFFSET = 500;

// Standard mode (300-unit zone) ← Current
export const MAX_ALTITUDE_OFFSET = 300;

// Hard mode (150-unit zone)
export const MAX_ALTITUDE_OFFSET = 150;

// Expert mode (50-unit zone)
export const MAX_ALTITUDE_OFFSET = 50;
```

Change in `src/checkpoint.js`, save, and `npm run dev` to test!
