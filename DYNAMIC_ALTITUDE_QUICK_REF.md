# 🟡 Dynamic Yellow Beam - Quick Reference

## What Changed

The yellow beam now **adapts to terrain height** instead of being at a fixed altitude.

### Before
```
Fixed altitude zone (always at 5,000 units)
Issue: Looks disconnected from terrain
```

### After
```
Dynamic altitude zone (ground → ground + 300)
Benefit: Naturally adapts to each checkpoint's terrain
```

---

## Visual Examples

### Mountain Peak Checkpoint

```
         [TOP RING]
         ↑ 700 units (max altitude)
         |
    [YELLOW ZONE]  ← Fly through here
         |
         ↓ 400 units (ground level)
         [BOTTOM RING]
         
Terrain at peak: 400 units
Passable zone: 400-700 units (300 unit window)
Challenge: Climb to reach zone
```

### Valley Checkpoint

```
         [TOP RING]
         ↑ 250 units (max altitude)
         |
    [YELLOW ZONE]  ← Fly through here
         |
         ↓ -50 units (ground level)
         [BOTTOM RING]
         
Terrain at valley: -50 units
Passable zone: -50 to 250 units (300 unit window)
Challenge: Descend to reach zone
```

### Flat Checkpoint

```
         [TOP RING]
         ↑ 300 units (max altitude)
         |
    [YELLOW ZONE]  ← Fly through here
         |
         ↓ 0 units (ground level)
         [BOTTOM RING]
         
Terrain at plateau: 0 units
Passable zone: 0-300 units (300 unit window)
Challenge: Moderate (most balanced)
```

---

## Configuration

### Zone Size

```javascript
// In src/checkpoint.js
export const MAX_ALTITUDE_OFFSET = 300;  // Current

// 300-unit window (standard)
// 500-unit window (easy)
// 150-unit window (hard)
// 50-unit window (expert)
```

---

## Gameplay Implications

### Must Adapt Altitude to Terrain

✅ High peak checkpoint? Climb higher
✅ Deep valley checkpoint? Descend lower
✅ Flat plateau checkpoint? Moderate altitude

### No Fixed "Checkpoint Altitude"

❌ Can't just fly at one altitude
❌ Each checkpoint different
✅ Forces awareness of terrain

---

## Flight Strategy

### Approaching a Checkpoint

```
1. Use compass to navigate toward checkpoint
2. LOOK at the terrain around checkpoint
3. Estimate ground level height
4. Calculate required altitude (ground to ground+300)
5. Adjust flight path to match
6. Enter yellow zone smoothly
7. Continue through to other side
8. Next checkpoint appears
9. Repeat!
```

### Key Skill: Altitude Prediction

Before reaching checkpoint:
- Spot the terrain height
- Plan the climb/descent needed
- Adjust speed accordingly
- Enter zone at correct altitude

---

## Technical Details

### Altitude Calculation

```
Minimum passable = Ground height
Maximum passable = Ground + 300 units
Window = 300 units (always)

Example:
Ground = 150 units
Min = 150 units
Max = 450 units
Zone height = 300 units
```

### Dynamic Rendering

The yellow zone meshes update every frame to match current ground height:

```javascript
useFrame(() => {
  const ground = groundHeightRef.current;
  const zoneTop = ground + MAX_ALTITUDE_OFFSET;
  const zoneBottom = ground;
  
  // Update yellow zone position to match terrain
  updateYellowZonePosition(zoneBottom, zoneTop);
});
```

---

## Difficulty Levels

| Setting | Zone Height | Difficulty | Use Case |
|---------|------------|-----------|----------|
| 500 units | Huge window | Very Easy | Tutorial/Learning |
| 300 units | Standard | Medium | Standard game |
| 150 units | Tight window | Hard | Skilled players |
| 50 units | Tiny window | Expert | Challenge mode |

---

## Common Questions

### Q: Why does the zone move?
**A:** It adapts to terrain! Each checkpoint has different ground height, so the zone moves with the ground.

### Q: What if I'm at wrong altitude?
**A:** You can pass through! The zone is 300 units tall. Just adjust your altitude before entering.

### Q: How do I know the zone's exact altitude?
**A:** Look at the yellow rings (top/bottom boundaries). They mark the zone edges.

### Q: Does zone height ever change?
**A:** Only if terrain changes (doesn't). It's always ground → ground+300 units.

---

## Pro Tips

🏆 **Read terrain ahead**
- Spot checkpoint from distance
- Estimate ground height
- Plan altitude change early

🏆 **Use gradual climbs/descents**
- Sharp altitude changes = hard to control
- Gentle slopes = easier precision
- Plan 10 seconds ahead

🏆 **Watch the rings**
- Yellow top ring = max altitude
- Yellow bottom ring = min altitude
- Must pass between both rings

🏆 **Match ground height**
- Think: "Ground is at X, so zone is X to X+300"
- Adjust accordingly
- Smooth approach = clean pass

---

## Summary

✅ **Dynamic system** = zones adapt to terrain
✅ **Altitude challenge** = must fly at correct height
✅ **Terrain integration** = makes checkpoints natural
✅ **Skill scaling** = adjust MAX_ALTITUDE_OFFSET for difficulty

**The game now rewards altitude awareness and terrain reading!** 🟡✈️

---

**Configuration Reference:**

```javascript
// Easy mode (learning)
export const MAX_ALTITUDE_OFFSET = 500;

// Standard mode (balanced)
export const MAX_ALTITUDE_OFFSET = 300;  // Current

// Hard mode (challenging)
export const MAX_ALTITUDE_OFFSET = 150;

// Expert mode (precision)
export const MAX_ALTITUDE_OFFSET = 50;
```

Change in `src/checkpoint.js` and rebuild with `npm run dev`
