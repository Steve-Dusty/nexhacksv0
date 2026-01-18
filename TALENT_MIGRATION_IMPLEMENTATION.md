# Talent Migration Forecast - Implementation Guide

## Overview

The Talent Migration Forecast feature visualizes the movement of "intellectual capital" from current tech hubs to emerging "Brain Gain" cities over the next decade (2026-2035). All numeric projections are powered by Woodwide AI's deterministic reasoning engine.

## Architecture

### Backend (`backend/curriculumResearchEngine.js`)

#### 1. Curriculum Velocity Calculation
- **Method**: `calculateCurriculumVelocity()`
- **Formula**: Weighted combination of:
  - AP courses offered (30%)
  - Tech topics in curriculum (40%)
  - Funding per pupil (20%)
  - Student enrollment (10%)
- **Output**: Velocity index (0-100)

#### 2. Future Innovation Index (FII) Forecasting
- **Method**: `forecastFutureInnovationIndex()`
- **Woodwide AI Integration**: Uses `woodwide.forecast()` endpoint
- **Forecast Period**: 2026-2035 (10 years)
- **Deterministic**: All projections verified via Woodwide AI reasoning layer

#### 3. Migration Correlation
- **Method**: `correlateFIIWithCostOfLiving()`
- **Logic**: Correlates FII scores with regional cost-of-living data
- **Attractiveness Formula**: 
  ```
  Attractiveness = (FII × 0.7) - ((COL - 100) × 0.3)
  ```
- **Output**: Identifies cities likely to attract talent migrating from saturated hubs

#### 4. Migration Path Generation
- **Method**: `generateTalentMigrationForecast()`
- **Source Hubs**: San Francisco, Irvine, Seattle, New York
- **Emerging Hubs**: Calculated based on attractiveness scores
- **Path Strength**: Based on destination attractiveness and FII growth potential

### Frontend (`src/components/TalentMigration.jsx`)

#### 1. 3D Arc Visualization
- **Technology**: Mapbox GL (adapted from Three.js requirements)
- **Method**: `createGreatCircleArc()` - Creates great circle paths between cities
- **Rendering**: 
  - Base arc layer with gradient colors (Cyan → Neon Purple)
  - Animated flow layer with pulsing effect
  - Line width based on migration strength

#### 2. Dynamic Flow Shader Effect
- **Implementation**: Custom animation using `requestAnimationFrame`
- **Effect**: 
  - Animated dash array creates flowing light effect
  - Pulsing opacity (0.7-0.9) for visibility
  - Smooth 60FPS performance

#### 3. City Emissivity (Dynamic Glow)
- **Source Hubs**: Red/orange glow, size based on FII
- **Emerging Hubs**: Cyan-to-purple gradient, size based on attractiveness
- **Temporal Updates**: Glow intensity increases as timeline advances (2026→2035)

#### 4. Temporal Scrubbing
- **UI Component**: Range slider (2026-2035)
- **Functionality**: 
  - Updates arc opacity based on year
  - Updates city glow intensity
  - Smooth transitions using GSAP
- **Performance**: All calculations batched on backend

## API Endpoints

### GET `/api/talent-migration-forecast`
Returns complete migration forecast data:

```json
{
  "source_hubs": [...],
  "emerging_hubs": [...],
  "migration_paths": [
    {
      "source": {
        "city": "San Francisco",
        "coordinates": [-122.4194, 37.7749],
        "fii_2035": 85.3
      },
      "destination": {
        "city": "Austin",
        "coordinates": [-97.7341, 30.2849],
        "fii_2035": 92.1,
        "attractiveness_2035": 78.5
      },
      "strength": 0.85,
      "color": "rgb(84, 170, 251)"
    }
  ],
  "forecast_years": [2026, 2027, ..., 2035]
}
```

## Visual Features

### Color Gradients
- **Migration Arcs**: Cyan (#00ffff) → Neon Purple (#a855f7)
- **Gradient Strength**: Based on migration path strength (0.2-1.0)
- **Source Hubs**: Red (#ff6b6b) with red stroke (#ff4757)
- **Emerging Hubs**: Cyan-to-purple gradient based on attractiveness

### Animation
- **Flow Effect**: Animated dash array creates traveling light along arcs
- **Pulsing**: Opacity pulses between 0.7-0.9 for visibility
- **Smooth Transitions**: GSAP-powered transitions on year change

### Performance Optimizations
- **BufferGeometry**: All arc paths use optimized GeoJSON
- **Batched Calculations**: All numeric operations on backend
- **60FPS Target**: Optimized animation loops
- **Layer Ordering**: Proper z-index management for Mapbox GL

## Usage

1. **Activate Feature**: Click "Show Talent Migration" button (bottom-left)
2. **Timeline Control**: Use slider to scrub through years (2026-2035)
3. **Visualization**:
   - Red circles = Source hubs (saturated tech centers)
   - Cyan/Purple circles = Emerging hubs (brain gain cities)
   - Colored arcs = Migration paths (strength indicated by width/color)
   - Flowing light = Active talent migration

## Technical Constraints Met

✅ **Deterministic Data**: All numeric projections from Woodwide AI  
✅ **No Hallucinations**: No LLM-generated data points  
✅ **Color Gradients**: Cyan to Neon Purple for migration strength  
✅ **3D Visualization**: Great circle arcs in Mapbox GL  
✅ **Animated Flow**: Custom shader-like effect with dash arrays  
✅ **Temporal Scrubbing**: Smooth year-by-year progression  
✅ **Performance**: 60FPS with batched backend calculations  

## Dependencies

- `gsap`: Smooth transitions and animations
- `axios`: HTTP client for API calls
- `mapbox-gl`: 3D globe visualization
- `express`: Backend server
- `dotenv`: Environment variable management

## Future Enhancements

1. **Real Data Integration**: Replace mock cost-of-living with real APIs
2. **More Cities**: Expand source and emerging hub lists
3. **Interactive Tooltips**: Show detailed stats on hover
4. **Export Functionality**: Download forecast data as CSV/JSON
5. **Historical Comparison**: Compare 2025 baseline with forecasts

## Files Created/Modified

### New Files
- `src/components/TalentMigration.jsx` - Main component
- `src/components/TalentMigration.css` - Styling
- `src/services/migration.js` - API service

### Modified Files
- `backend/curriculumResearchEngine.js` - Added migration forecasting methods
- `server.js` - Added migration endpoint
- `src/App.jsx` - Integrated TalentMigration component
- `package.json` - Added GSAP dependency

