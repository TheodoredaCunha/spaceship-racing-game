# 🟡 Yellow Altitude Restriction Beam System

## Overview

Each checkpoint now features a **yellow altitude-restricted beam** that forces players to maintain a specific flight altitude to pass through. This adds a new dimension to gameplay - players must not just navigate to checkpoints but also control their altitude precisely.

## Visual Design

### Beam Structure
The checkpoint beam now consists of:

1. **Cyan outer beam** - Full height (10,000 units)
   - Marks the checkpoint location visually
   - Allows orientation but doesn't restrict

2. **Yellow middle zone** - Height-restricted (20 units)
   - **This is what you must fly through!**
   - Located at mid-height of the checkpoint
   - Only 20 units tall (~5x plane height)
   - Yellow cylinder with top/bottom rings

3. **Cyan landing marker** - Base ring
   - Visual indicator at ground level
   - Helps with navigation

## Gameplay Mechanics

### How to Clear a Checkpoint

✅ **Must do:**
1. Navigate to the checkpoint location
2. Enter the yellow zone (height-restricted)
3. Exit on the other side

❌ **Won't work:**
- Flying too high above the yellow zone
- Flying too low below the yellow zone
- Just passing nearby without going through yellow zone

### Altitude Challenge

The yellow zone is **only 20 units tall**, so:
- Cannot fly high above checkpoints
- Cannot fly low below checkpoints
- **Must maintain precise altitude control**

This forces players to:
- Monitor altitude constantly
- Adjust vertical flight (W/S keys)
- Use controlled acceleration/braking
- Navigate through tight altitude windows

## Technical Implementation

### Checkpoint Parameters

In `src/checkpoint.js`:
```javascript
export const BEAM_HEIGHT = 20;              // Height of yellow zone
export const BEAM_INNER_RADIUS = 30;        // Inner yellow cylinder
export const BEAM_OUTER_RADIUS = 40;        // Outer yellow cylinder
```

### Beam Position Calculation

```javascript
const beamCenter = ground + (CHECKPOINT_HEIGHT / 2);
const beamBottom = beamCenter - BEAM_HEIGHT / 2;
const beamTop = beamCenter + BEAM_HEIGHT / 2;
```

The yellow zone is centered at **5,000 units above ground** and extends ±10 units.

### Collision Detection

In `reachedCheckpoint()`:
- Checks X/Z position (must be within CHECKPOINT_RADIUS)
- **Checks Y position (must pass through yellow zone)**
- Only marks checkpoint as reached if both conditions met

```javascript
// Must pass through yellow beam zone (height-restricted)
const beamCenter = ground + (CHECKPOINT_HEIGHT / 2);
const beamBottom = beamCenter - BEAM_HEIGHT / 2;
const beamTop = beamCenter + BEAM_HEIGHT / 2;

if (dy === 0) {
  // Not changing altitude - must be within yellow beam
  if (previous.y < beamBottom || previous.y > beamTop) return false;
}
```

## Visual Appearance

### Yellow Beam Components
- **Outer cylinder** (40 unit radius, 20 units tall)
  - 25% opacity yellow
  - Additive blending for glow effect
  
- **Inner cylinder** (30 unit radius, 20 units tall)
  - 40% opacity yellow
  - Brighter, more visible
  
- **Top ring** (40→30 units, yellow)
  - 80% opacity
  - Clear visual boundary
  
- **Bottom ring** (40→30 units, yellow)
  - 80% opacity
  - Clear visual boundary

### How to Spot Yellow Zone
- Look for **bright yellow horizontal rings** in the checkpoint beam
- Yellow area is in the **middle height** of the beam
- Forms a "donut" shape you must fly through

## Flight Tips

### Approaching a Checkpoint
1. **Orient toward checkpoint** using compass
2. **Adjust altitude** to yellow zone level (watch your Y coordinate)
3. **Approach smoothly** - don't dive or climb sharply
4. **Maintain speed** through yellow zone
5. **Watch for height variation** - terrain height affects beam position

### Altitude Control Techniques
- **Gentle W/S** - Fine altitude adjustments
- **Space bar** - Quick deceleration before altitude adjustment
- **Roll (A/D)** - Coordinate lateral and vertical movement
- **Look ahead** - Use camera to preview altitude needed

### Common Mistakes
- ❌ Flying too high (above yellow zone)
- ❌ Flying too low (below yellow zone)
- ❌ Not noticing altitude change needed
- ❌ Overshooting the yellow zone

## Configuration

### Adjust Yellow Zone Height
Make checkpoints easier or harder:

```javascript
// Easier (taller zone)
export const BEAM_HEIGHT = 40;  // 2x wider

// Harder (narrower zone)
export const BEAM_HEIGHT = 10;  // 2x narrower

// Current (default)
export const BEAM_HEIGHT = 20;
```

### Adjust Zone Radius
Make zone wider or narrower horizontally:

```javascript
export const BEAM_INNER_RADIUS = 30;   // Increase to make wider
export const BEAM_OUTER_RADIUS = 40;   // Increase to make wider
```

### Adjust Zone Position
Make zone higher or lower relative to checkpoint:

```javascript
// In reachedCheckpoint():
const beamCenter = ground + (CHECKPOINT_HEIGHT / 2);  // Mid-height
// Change second part to adjust: + 2000 = lower, + 8000 = higher
```

## Design Philosophy

### Why Height Restrictions?

1. **Adds skill requirement** - Precision flying is challenging
2. **Varies challenge** - Different terrain = different beam heights
3. **Terrain integration** - Forces awareness of environment
4. **Replayability** - Each checkpoint is unique challenge
5. **Physics engagement** - Demands altitude control mastery

### Balance

The 20-unit height restriction is chosen because:
- **Not too easy**: Can't just fly by and pass
- **Not too hard**: Still achievable with practice
- **Reasonable skill ceiling**: Expert players can fly efficiently
- **Varies naturally**: Terrain changes affect beam position, so each checkpoint feels different

## Examples

### Scenario 1: Mountain Checkpoint
- Checkpoint at 300-unit tall mountain peak
- Yellow zone: 5,000 ± 10 units = 4,990 to 5,010 units altitude
- Player must climb to 5,000+ units to pass
- Terrain forces steep climb

### Scenario 2: Valley Checkpoint
- Checkpoint in -50 unit deep valley
- Yellow zone: 4,950 to 5,050 units altitude
- Player must descend significantly then climb through zone
- Terrain forces altitude management

### Scenario 3: Plateau Checkpoint
- Checkpoint on flat 100-unit plateau
- Yellow zone: 5,050 to 5,050 units altitude
- Easier to navigate but still requires precision
- Relatively forgiving checkpoint

## Visual Debugging

### Finding Yellow Zone
If you can't find the yellow zone:
1. Look for the **cyan beam** (full height)
2. Yellow zone is in the **middle** (around 5,000 units up)
3. Yellow forms **rings** at top/bottom of zone
4. Use compass to navigate to checkpoint first

### Checking Altitude
- **Top HUD** shows speed and direction
- **Can see Y coordinate** in developer console (optional)
- **Visual reference**: Yellow zone is bright and obvious

## Summary

✅ **New challenge**: Fly through yellow altitude-restricted zone
✅ **Skill requirement**: Precise vertical flight control
✅ **Visual clarity**: Bright yellow marking shows where to fly
✅ **Replayability**: Each checkpoint unique based on terrain
✅ **Physics engagement**: Forces awareness of altitude and terrain

**Master the altitude challenge and clear every checkpoint!** 🟡✈️
