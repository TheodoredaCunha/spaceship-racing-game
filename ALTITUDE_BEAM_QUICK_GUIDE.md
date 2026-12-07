# 🟡 Yellow Beam Checkpoint Guide - Quick Reference

## What's New

Each checkpoint now has a **bright yellow altitude-restricted zone** in the middle. You MUST fly through this yellow zone to clear the checkpoint.

## Visual Guide

```
        ↑ 5,010 units (top of yellow zone)
        |
    [YELLOW ZONE]  ← Fly through here! 20 units tall
        |
        ↓ 4,990 units (bottom of yellow zone)
```

## How to Clear a Checkpoint

✅ **What to do:**
1. Navigate toward checkpoint using compass
2. Adjust altitude to match yellow zone
3. Fly through the center of the yellow beam
4. Exit on other side → Checkpoint cleared!

❌ **What NOT to do:**
- Flying high above the yellow zone (too high)
- Flying low below the yellow zone (too low)
- Flying around the beam (must go through it)

## Altitude Challenge

The yellow zone is **20 units tall** - about 5x your plane height!

**Example:**
- Yellow zone is at: 4,990 to 5,010 units altitude
- If you're at 5,100 units: **TOO HIGH** ❌
- If you're at 4,900 units: **TOO LOW** ❌
- If you're at 5,000 units: **PERFECT!** ✅

## Terrain Impact

The checkpoint beam position varies with terrain:

| Terrain Type | Ground Height | Yellow Zone |
|--------------|---------------|-------------|
| Mountain peak | 300 units | 5,300 to 5,320 |
| Valley | -50 units | 4,950 to 4,970 |
| Plateau | 100 units | 5,100 to 5,120 |

**Key insight**: Each checkpoint feels different because terrain changes the required altitude!

## Flight Tips

### Approaching Checkpoints

1. **Use compass** to navigate toward checkpoint
2. **Watch altitude indicator** (top HUD shows speed, implied altitude)
3. **Adjust with W/S keys**:
   - **W key** = Up (increases altitude)
   - **S key** = Down (decreases altitude)
4. **Use Space** to brake for fine altitude adjustments
5. **Watch for yellow zone** - look for bright yellow rings

### Altitude Control Technique

```
Target altitude too high? Use S key (slow descent)
Target altitude too low?  Use W key (slow climb)
Target altitude in zone?  Maintain current altitude through
```

### Speed Management

- **Too fast**: Will overshoot zone, use Space to brake
- **Too slow**: May not make it through, use W for thrust
- **Just right**: Smooth approach through yellow zone

## Configuration (Advanced)

### Make Easier
```javascript
// In src/checkpoint.js
export const BEAM_HEIGHT = 40;  // Bigger zone (40 units instead of 20)
```

### Make Harder
```javascript
export const BEAM_HEIGHT = 10;  // Smaller zone (10 units instead of 20)
```

### Change Radius
```javascript
export const BEAM_INNER_RADIUS = 20;   // Narrower inner zone
export const BEAM_OUTER_RADIUS = 50;   // Wider outer zone
```

## Troubleshooting

### "I can't see the yellow zone!"
- Look for the cyan beam (tall tower)
- Yellow zone is in the **middle** of this beam
- Look for bright **yellow rings** at the zone boundary
- Yellow forms a hollow cylinder you fly through

### "I keep missing the zone!"
- Adjust altitude more gradually
- Use Space bar to brake before entering
- Approach at a shallower angle
- Look at the zone from far away first

### "The zone is too hard!"
- Increase `BEAM_HEIGHT` to 40 (makes zone 2x taller)
- Decrease speed before approaching
- Practice on easier terrain first

## Gameplay Loop

```
1. Navigate to checkpoint (use compass)
2. Spot yellow zone in beam
3. Adjust altitude to match zone
4. Fly through smoothly
5. Zone clears → New checkpoint generated
6. Repeat!
```

## Physics Explanation

The checkpoint system tracks your movement path frame-by-frame. It checks:

**Position check:**
- Must be within 40 units of checkpoint center ✓

**Altitude check:**
- Must pass through yellow zone (4,990-5,010 units) ✓

Both must be true at some point along your flight path to clear the checkpoint.

## Examples

### Example 1: Successful Clearance
```
Previous frame: altitude 5,050 units (above zone)
Current frame:  altitude 5,000 units (in zone)
Result: ✅ CHECKPOINT CLEARED!
```

### Example 2: Failed Clearance
```
Previous frame: altitude 5,050 units (above zone)
Current frame:  altitude 4,950 units (below zone)
Result: ❌ Skipped the zone, checkpoint NOT cleared
```

### Example 3: Hover Success
```
Previous frame: altitude 5,000 units (in zone)
Current frame:  altitude 5,000 units (in zone)
Result: ✅ CHECKPOINT CLEARED! (hovering in zone works)
```

## Challenge Progression

| Difficulty | Zone Height | Required Skill |
|-----------|------------|-----------------|
| Beginner | 40 units | Loose altitude control |
| Standard | 20 units | Moderate precision |
| Advanced | 10 units | Tight precision required |
| Expert | 5 units | Frame-perfect flying |

---

**Master the altitude challenge!** 🟡🚀

Pro tip: Look far ahead to plan your altitude changes before reaching checkpoints!
