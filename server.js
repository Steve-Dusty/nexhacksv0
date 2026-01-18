import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { CurriculumResearchEngine } from './backend/curriculumResearchEngine.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Research endpoint - analyzes curriculum data using Woodwide AI
app.post('/api/curriculum-research', async (req, res) => {
  try {
    const { curriculum, city, country } = req.body;

    if (!curriculum || !city || !country) {
      return res.status(400).json({ 
        error: 'Missing required fields: curriculum, city, country' 
      });
    }

    console.log('Received curriculum research request:', {
      id: curriculum.id,
      title: curriculum.title,
      topics: curriculum.topics,
      format: curriculum.format,
      tags: curriculum.tags
    });

    const engine = new CurriculumResearchEngine();
    const results = await engine.analyzeCurriculum(curriculum, city, country);

    // Log the results to verify they're correct
    console.log('Returning results:', {
      topic_count: results.curriculum_metrics?.metrics?.topic_count,
      topic_diversity: results.curriculum_metrics?.metrics?.topic_diversity,
      industry_relevance: results.curriculum_metrics?.metrics?.industry_relevance_score,
      format_score: results.curriculum_metrics?.metrics?.format_score,
      quality_score: results.curriculum_quality_score
    });

    res.json(results);
  } catch (error) {
    console.error('Research engine error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze curriculum',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get educational data for a city
app.get('/api/educational-data/:city/:country', async (req, res) => {
  try {
    const { city, country } = req.params;
    const engine = new CurriculumResearchEngine();
    const data = await engine.fetchEducationalData(city, country);
    res.json(data);
  } catch (error) {
    console.error('Educational data fetch error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch educational data',
      message: error.message 
    });
  }
});

// Talent Migration Forecast endpoint
app.get('/api/talent-migration-forecast', async (req, res) => {
  try {
    const engine = new CurriculumResearchEngine();
    const forecast = await engine.generateTalentMigrationForecast();
    res.json(forecast);
  } catch (error) {
    console.error('Talent migration forecast error:', error);
    res.status(500).json({ 
      error: 'Failed to generate talent migration forecast',
      message: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

