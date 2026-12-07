# 🟡 Dynamic Altitude Beam System - Updated

## Overview

The yellow beam system now **adapts to terrain height dynamically**. Instead of a fixed altitude zone, the passable area varies based on the ground height at each checkpoint.

---

## How It Works

### Dynamic Zone Calculation

```
Minimum altitude = Ground level (where terrain is)
Maximum altitude = Ground + 300 units (MAX_ALTITUDE_OFFSET)
```

### Examples

| Terrain | Ground Height | Min Alt | Max Alt | Zone Height |
|---------|---------------|---------|---------|-------------|
| Peak | 300 units | 300 | 600 | 300 units |
| Flat | 0 units | 0 | 300 | 300 units |
| Valley | -50 units | -50 | 250 | 300 units |

### Visual Effect

The yellow zone appears at different **absolute heights** but always covers the **same relative distance** (ground to ground+300).

---

## Gameplay Changes

### Challenge Varies by Terrain

✅ **Mountain checkpoint:**
- Must fly at 300-600 unit altitude
- Relatively high checkpoint

✅ **Valley checkpoint:**
- Must fly at -50 to 250 unit altitude
- Relatively low checkpoint

✅ **Plateau checkpoint:**
- Must fly at 0-300 unit altitude
- Middle-range checkpoint

### Player Must Adapt

Each checkpoint requires different altitude management:
- **High terrain**: Climb higher to pass through
- **Low terrain**: Descend lower to pass through
- **Varied terrain**: Constantly adjust altitude

---

## Technical Implementation

### In `src/checkpoint.js`

```javascript
export const MAX_ALTITUDE_OFFSET = 300;  // Zone height

// In reachedCheckpoint():
const beamBottom = ground;  // Min passable altitude
const beamTop = ground + MAX_ALTITUDE_OFFSET;  // Max passable altitude
```

### In `src/Checkpoint.jsx`

```javascript
// YellowZoneVisuals component dynamically positions yellow zone
const zoneBottom = ground;
const zoneTop = ground + MAX_ALTITUDE_OFFSET;
const zoneCenter = (zoneBottom + zoneTop) / 2;
const zoneHeight = zoneTop - zoneBottom;

// All yellow meshes positioned at zoneCenter with size zoneHeight
```

---

## Configuration

### Adjust Zone Height

```javascript
// In src/checkpoint.js
export const MAX_ALTITUDE_OFFSET = 300;  // Current: 300 units

// Make easier (taller zone)
export const MAX_ALTITUDE_OFFSET = 500;

// Make harder (shorter zone)
export const MAX_ALTITUDE_OFFSET = 150;
```

### Adjust Starting Point

```javascript
// If you want zone to NOT start at ground level:
const beamBottom = ground + 50;  // Start 50 units above ground
const beamTop = ground + 350;    // End at 350 units
```

---

## Gameplay Examples

### Scenario 1: Mountain Peak Checkpoint

```
Checkpoint at mountain peak (ground = 400 units)

Yellow zone: 400 → 700 units altitude
Player approaching from low altitude (200 units)

Required action:
1. Climb steeply upward
2. Enter yellow zone at 400 units
3. Continue through zone
4. Exit at 700 units
Result: Dynamic altitude challenge based on mountain height
```

### Scenario 2: Valley Checkpoint

```
Checkpoint in deep valley (ground = -100 units)

Yellow zone: -100 → 200 units altitude
Player at high altitude (500 units)

Required action:
1. Descend significantly
2. Enter yellow zone at -100 units
3. Navigate through zone
4. Exit at 200 units
Result: Requires skillful descent management
```

### Scenario 3: Plateau Checkpoint

```
Checkpoint on flat plateau (ground = 50 units)

Yellow zone: 50 → 350 units altitude
Player at mid-altitude (200 units)

Required action:
1. Adjust altitude slightly
2. Enter yellow zone at 50 units
3. Continue smoothly
4. Exit at 350 units
Result: Moderate difficulty, terrain-agnostic
```

---

## Benefits of Dynamic System

✅ **Terrain Integration**
- Checkpoints adapt to environment
- Altitude challenge varies naturally
- No "floating" zones far from terrain

✅ **Skill Progression**
- Low terrain = easier initially
- High terrain = increasingly challenging
- Mixed terrain = complex navigation

✅ **Player Agency**
- Constant altitude awareness required
- Must read terrain and plan approach
- Rewards observational skills

✅ **Replayability**
- Each checkpoint unique
- Same seed generates same altitude requirements
- Different seeds create new altitude challenges

---

## Flight Strategy with Dynamic Zones

### Terrain Reading

1. **Identify checkpoint** (compass & cyan beam)
2. **Assess ground height** (look at terrain around beam)
3. **Calculate required altitude** (ground to ground+300)
4. **Plan altitude change** (gradual vs steep)
5. **Execute approach** (maintain speed through zone)

### Altitude Adjustment Techniques

**For high terrain:**
```
Current altitude: 100 units
Required zone: 400-700 units
Gap: 300 units above current

Action: Gradual climb using W key
Speed: Accelerate slowly to avoid overshoot
```

**For low terrain:**
```
Current altitude: 500 units
Required zone: -100 to 200 units
Gap: 600 units below current

Action: Gradual descent using S key
Speed: Brake first (Space) for control
```

**For mixed terrain:**
```
Current altitude: 200 units
Required zones vary between checkpoints
Gap: Different for each checkpoint

Action: Anticipate next checkpoint altitude
Speed: Adjust speed based on required altitude change
```

---

## Visual Indicators

### Yellow Zone Appearance

- **Height**: Varies (ground to ground+300)
- **Position**: Always relative to terrain
- **Top ring**: Marks maximum altitude
- **Bottom ring**: Marks minimum altitude
- **Brightness**: Bright yellow for visibility

### How to Spot It

1. Find checkpoint using compass (cyan beam visible)
2. Look for **yellow rings** at top and bottom of zone
3. Zone appears at **different absolute heights** per checkpoint
4. Yellow area is always **300 units tall**

---

## Common Mistakes

❌ **Flying at fixed altitude**
- Won't work because zones vary
- Must adjust for each checkpoint

❌ **Not reading terrain**
- Can't plan altitude change
- May miss yellow zone entirely

❌ **Overshooting the zone**
- Too fast → passes through zone too quickly
- Too steep → misses zone boundaries

✅ **Best approach:**
1. Spot checkpoint far away
2. Plan descent/climb needed
3. Approach at controlled speed
4. Enter and exit zone smoothly

---

## Performance Considerations

- **Dynamic positioning**: Updated every frame via useFrame
- **Mesh updates**: 4 meshes updated per frame (minimal cost)
- **Altitude calculation**: O(1) comparison (instant)
- **Overall impact**: <1ms per frame

---

## Configuration Examples

### Easy Mode
```javascript
export const MAX_ALTITUDE_OFFSET = 500;  // 500-unit window
// Player has more altitude wiggle room
// Better for learning the system
```

### Standard Mode
```javascript
export const MAX_ALTITUDE_OFFSET = 300;  // 300-unit window
// Balanced challenge
// Requires skill but not impossible
```

### Hard Mode
```javascript
export const MAX_ALTITUDE_OFFSET = 150;  // 150-unit window
// Tight altitude requirements
// Demands precision flying
```

### Expert Mode
```javascript
export const MAX_ALTITUDE_OFFSET = 50;  // 50-unit window
// Extreme precision required
// Frame-perfect flying challenge
```

---

## Summary

The dynamic yellow beam system:

✅ **Adapts to terrain** - Min at ground, max at ground+300
✅ **Varies challenge** - Different terrain = different difficulty
✅ **Requires skill** - Altitude awareness essential
✅ **Feels natural** - Zones positioned relative to environment
✅ **Scales difficulty** - Adjust MAX_ALTITUDE_OFFSET for challenge level

**Result**: A sophisticated checkpoint system that forces constant altitude management and terrain awareness!

---

**Master the dynamic altitude challenge!** 🟡🚀
