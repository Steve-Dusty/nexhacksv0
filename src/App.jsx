import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { curriculumsGeoJSON, curriculums } from './data/curriculums';
import CurriculumPopup from './components/CurriculumPopup';
import VoiceControl from './components/VoiceControl';
import TalentMigration from './components/TalentMigration';
import './App.css';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

function App() {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [selectedCurriculum, setSelectedCurriculum] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);
  const rotationRef = useRef(null);

  // Comparison state - list of curriculums to compare
  const [comparisonList, setComparisonList] = useState([]);
  const [activeComparisonTab, setActiveComparisonTab] = useState(0); // 0-based index, last index = comparison view

  // Add curriculum to comparison list
  const addToComparison = useCallback((curriculum) => {
    setComparisonList(prev => {
      if (prev.find(c => c.id === curriculum.id)) return prev;
      return [...prev, curriculum];
    });
  }, []);

  // Remove curriculum from comparison list
  const removeFromComparison = useCallback((curriculumId) => {
    setComparisonList(prev => {
      const newList = prev.filter(c => c.id !== curriculumId);
      // Adjust active tab if needed
      if (activeComparisonTab >= newList.length && newList.length > 0) {
        setActiveComparisonTab(Math.max(0, newList.length - 1));
      } else if (newList.length === 0) {
        setActiveComparisonTab(0);
      }
      return newList;
    });
  }, [activeComparisonTab]);

  // Check if curriculum is in comparison
  const isInComparison = useCallback((curriculumId) => {
    return comparisonList.some(c => c.id === curriculumId);
  }, [comparisonList]);

  // Clear all comparisons
  const clearComparison = useCallback(() => {
    setComparisonList([]);
    setActiveComparisonTab(0);
  }, []);

  // Filter curriculums and update map
  const filterCurriculums = useCallback((matchingIds) => {
    if (!map.current || !isLoaded) return;

    const source = map.current.getSource('curriculums');
    if (!source) return;

    if (!matchingIds || matchingIds.length === 0) {
      // Show all curriculums
      source.setData(curriculumsGeoJSON);
      setActiveFilter(null);
    } else {
      // Filter to matching curriculums
      const filtered = {
        type: 'FeatureCollection',
        features: curriculumsGeoJSON.features.filter(f =>
          matchingIds.includes(f.properties.id)
        )
      };
      source.setData(filtered);
      setActiveFilter(matchingIds);
    }
  }, [isLoaded]);

  // Fly to location
  const flyToLocation = useCallback((flyTo) => {
    if (!map.current || !flyTo) return;

    // Stop rotation
    if (rotationRef.current) {
      cancelAnimationFrame(rotationRef.current);
      rotationRef.current = null;
    }

    // Use fitBounds if bounds provided (for multiple pins)
    if (flyTo.bounds) {
      map.current.fitBounds(flyTo.bounds, {
        padding: { top: 100, bottom: 150, left: 50, right: 400 },
        pitch: 50,
        duration: 2500,
        maxZoom: 12
      });
    } else {
      map.current.flyTo({
        center: flyTo.center,
        zoom: flyTo.zoom || 10,
        pitch: 55,
        duration: 2000,
        essential: true
      });
    }
  }, []);

  // Handle voice results
  const handleVoiceResults = useCallback((result) => {
    filterCurriculums(result.matchingIds);

    if (result.flyTo) {
      flyToLocation(result.flyTo);
    }

    // Auto-show curriculum panel when there are matches
    if (result.matchingIds && result.matchingIds.length > 0) {
      // Get top 3 matching curriculums for comparison
      const top3Ids = result.matchingIds.slice(0, 3);
      const top3Curriculums = top3Ids
        .map(id => curriculums.find(c => c.id === id))
        .filter(Boolean);

      // Auto-populate comparison list with top 3
      setComparisonList(top3Curriculums);
      setActiveComparisonTab(0);

      // Show the first matching curriculum
      const curriculum = curriculums.find(c => c.id === result.matchingIds[0]);
      if (curriculum) {
        // Delay slightly so the fly animation starts first
        setTimeout(() => {
          setSelectedCurriculum(curriculum);
        }, 800);
      }
    } else {
      // No matches - close the panel and clear comparison
      setSelectedCurriculum(null);
      setComparisonList([]);
    }
  }, [filterCurriculums, flyToLocation]);

  useEffect(() => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [20, 30],
      zoom: 2.5,
      pitch: 45,
      bearing: 0,
      projection: 'globe',
      antialias: true
    });

    map.current.on('style.load', () => {
      // Set atmosphere for realistic globe look
      map.current.setFog({
        color: 'rgb(10, 10, 20)',
        'high-color': 'rgb(20, 20, 40)',
        'horizon-blend': 0.08,
        'space-color': 'rgb(5, 5, 15)',
        'star-intensity': 0.6
      });

      // Add terrain for 3D effect
      map.current.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
        tileSize: 512,
        maxzoom: 14
      });

      map.current.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });
    });

    map.current.on('load', () => {
      // Add curriculum source WITHOUT clustering (so we can show individual colors)
      map.current.addSource('curriculums', {
        type: 'geojson',
        data: curriculumsGeoJSON
      });

      // Layer 1: Outer ambient glow
      map.current.addLayer({
        id: 'curriculum-glow-outer',
        type: 'circle',
        source: 'curriculums',
        paint: {
          'circle-color': ['get', 'color'],
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            2, 20,
            6, 35,
            12, 50
          ],
          'circle-opacity': 0.15,
          'circle-blur': 1.5
        }
      });

      // Layer 2: Inner glow
      map.current.addLayer({
        id: 'curriculum-glow-inner',
        type: 'circle',
        source: 'curriculums',
        paint: {
          'circle-color': ['get', 'color'],
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            2, 12,
            6, 20,
            12, 30
          ],
          'circle-opacity': 0.3,
          'circle-blur': 0.8
        }
      });

      // Layer 3: Shadow/depth
      map.current.addLayer({
        id: 'curriculum-shadow',
        type: 'circle',
        source: 'curriculums',
        paint: {
          'circle-color': 'rgba(0, 0, 0, 0.5)',
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            2, 8,
            6, 12,
            12, 16
          ],
          'circle-translate': [2, 2],
          'circle-blur': 0.5
        }
      });

      // Layer 4: Main pin body - white base
      map.current.addLayer({
        id: 'curriculum-pin-base',
        type: 'circle',
        source: 'curriculums',
        paint: {
          'circle-color': 'rgba(255, 255, 255, 0.95)',
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            2, 7,
            6, 10,
            12, 14
          ],
          'circle-stroke-width': 0
        }
      });

      // Layer 5: Colored ring
      map.current.addLayer({
        id: 'curriculum-pin-ring',
        type: 'circle',
        source: 'curriculums',
        paint: {
          'circle-color': 'transparent',
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            2, 7,
            6, 10,
            12, 14
          ],
          'circle-stroke-width': [
            'interpolate', ['linear'], ['zoom'],
            2, 2.5,
            6, 3.5,
            12, 4.5
          ],
          'circle-stroke-color': ['get', 'color']
        }
      });

      // Layer 6: Inner colored dot
      map.current.addLayer({
        id: 'curriculum-pins',
        type: 'circle',
        source: 'curriculums',
        paint: {
          'circle-color': ['get', 'color'],
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            2, 3,
            6, 5,
            12, 7
          ]
        }
      });

      // Layer 7: Center highlight (shiny effect)
      map.current.addLayer({
        id: 'curriculum-pin-highlight',
        type: 'circle',
        source: 'curriculums',
        paint: {
          'circle-color': 'rgba(255, 255, 255, 0.8)',
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            2, 1.5,
            6, 2,
            12, 3
          ],
          'circle-translate': [-1, -1]
        }
      });

      // School name labels
      map.current.addLayer({
        id: 'curriculum-labels',
        type: 'symbol',
        source: 'curriculums',
        layout: {
          'text-field': ['get', 'school'],
          'text-font': ['DIN Pro Medium', 'Arial Unicode MS Regular'],
          'text-size': [
            'interpolate', ['linear'], ['zoom'],
            2, 9,
            6, 11,
            12, 13
          ],
          'text-offset': [0, 1.8],
          'text-anchor': 'top',
          'text-max-width': 10
        },
        paint: {
          'text-color': 'rgba(255, 255, 255, 0.9)',
          'text-halo-color': 'rgba(0, 20, 40, 0.9)',
          'text-halo-width': 2,
          'text-halo-blur': 1
        }
      });

      // Click on pin to show popup
      map.current.on('click', 'curriculum-pins', (e) => {
        // Stop rotation
        if (rotationRef.current) {
          cancelAnimationFrame(rotationRef.current);
          rotationRef.current = null;
        }

        const feature = e.features[0];
        const curriculum = curriculums.find(c => c.id === feature.properties.id);

        if (curriculum) {
          setSelectedCurriculum(curriculum);

          // Fly to the location
          map.current.flyTo({
            center: feature.geometry.coordinates,
            zoom: 10,
            pitch: 60,
            duration: 1500
          });
        }
      });

      // Cursor changes
      map.current.on('mouseenter', 'curriculum-pins', () => {
        map.current.getCanvas().style.cursor = 'pointer';
      });
      map.current.on('mouseleave', 'curriculum-pins', () => {
        map.current.getCanvas().style.cursor = '';
      });

      setIsLoaded(true);
    });

    // Slow rotation animation
    const rotateGlobe = () => {
      if (!map.current) return;
      const center = map.current.getCenter();
      center.lng -= 0.008;
      map.current.setCenter(center);
      rotationRef.current = requestAnimationFrame(rotateGlobe);
    };

    // Start rotation after a delay
    const startRotation = setTimeout(() => {
      rotateGlobe();
    }, 2000);

    // Stop rotation on user interaction
    const stopRotation = () => {
      if (rotationRef.current) {
        cancelAnimationFrame(rotationRef.current);
        rotationRef.current = null;
      }
    };

    map.current.on('mousedown', stopRotation);
    map.current.on('wheel', stopRotation);
    map.current.on('touchstart', stopRotation);

    return () => {
      clearTimeout(startRotation);
      if (rotationRef.current) {
        cancelAnimationFrame(rotationRef.current);
      }
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  const closePopup = () => {
    setSelectedCurriculum(null);
  };

  const resetView = () => {
    setSelectedCurriculum(null);
    setActiveFilter(null);

    // Reset to show all curriculums
    if (map.current && isLoaded) {
      const source = map.current.getSource('curriculums');
      if (source) {
        source.setData(curriculumsGeoJSON);
      }

      map.current.flyTo({
        center: [20, 30],
        zoom: 2.5,
        pitch: 45,
        bearing: 0,
        duration: 2000
      });
    }
  };

  const displayedCount = activeFilter ? activeFilter.length : curriculums.length;

  return (
    <div className="app">
      <div ref={mapContainer} className="map-container" />

      {!isLoaded && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <span>Initializing Globe...</span>
        </div>
      )}

      <header className="header">
        <div className="header-content">
          <h1>OpenCurriculum</h1>
          <span className="header-divider"></span>
          <p>Global Curriculum Platform</p>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-value">{displayedCount}</span>
            <span className="stat-label">{activeFilter ? 'Matches' : 'Curriculums'}</span>
          </div>
          <div className="stat">
            <span className="stat-value">{new Set(curriculums.map(c => c.location.country)).size}</span>
            <span className="stat-label">Countries</span>
          </div>
          <div className="stat">
            <span className="stat-value">{(curriculums.reduce((a, c) => a + c.students, 0) / 1000).toFixed(1)}K</span>
            <span className="stat-label">Students</span>
          </div>
        </div>
      </header>

      <VoiceControl onResults={handleVoiceResults} />

      {activeFilter && (
        <button className="clear-filter-btn" onClick={resetView}>
          Clear Filter ({activeFilter.length} shown)
        </button>
      )}

      <CurriculumPopup
        curriculum={selectedCurriculum}
        onClose={closePopup}
        comparisonList={comparisonList}
        activeComparisonTab={activeComparisonTab}
        setActiveComparisonTab={setActiveComparisonTab}
        addToComparison={addToComparison}
        removeFromComparison={removeFromComparison}
        isInComparison={isInComparison}
        allCurriculums={curriculums}
      />

      <TalentMigration
        map={map.current}
        isMapLoaded={isLoaded}
      />
    </div>
  );
}

export default App;
