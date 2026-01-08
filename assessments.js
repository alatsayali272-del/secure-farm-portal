import express from 'express';
import { getDb } from '../models/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Risk assessment questions
const assessmentQuestions = {
  poultry: [
    { id: 1, question: 'Do you have proper fencing around your farm?', weight: 10 },
    { id: 2, question: 'Are visitors required to disinfect before entering?', weight: 15 },
    { id: 3, question: 'Do you have separate clothing for farm workers?', weight: 10 },
    { id: 4, question: 'Is there a quarantine area for new birds?', weight: 20 },
    { id: 5, question: 'Do you control wild bird access to feed and water?', weight: 15 },
    { id: 6, question: 'Are dead birds disposed of properly?', weight: 15 },
    { id: 7, question: 'Do you maintain records of all farm activities?', weight: 10 },
    { id: 8, question: 'Is your water source tested regularly?', weight: 5 }
  ],
  pig: [
    { id: 1, question: 'Do you have proper fencing around your farm?', weight: 10 },
    { id: 2, question: 'Are visitors required to disinfect before entering?', weight: 15 },
    { id: 3, question: 'Do you have separate clothing for farm workers?', weight: 10 },
    { id: 4, question: 'Is there a quarantine area for new pigs?', weight: 20 },
    { id: 5, question: 'Do you control rodent and wild animal access?', weight: 15 },
    { id: 6, question: 'Are dead animals disposed of properly?', weight: 15 },
    { id: 7, question: 'Do you maintain records of all farm activities?', weight: 10 },
    { id: 8, question: 'Is feed stored properly and protected from contamination?', weight: 5 }
  ]
};

// Calculate risk level based on score
const calculateRiskLevel = (score) => {
  if (score >= 80) return { level: 'Low', recommendations: 'Maintain current practices. Regular monitoring recommended.' };
  if (score >= 60) return { level: 'Medium', recommendations: 'Improve identified weak areas. Focus on visitor protocols and quarantine procedures.' };
  if (score >= 40) return { level: 'High', recommendations: 'Immediate action required. Implement basic biosecurity measures and seek professional guidance.' };
  return { level: 'Critical', recommendations: 'Urgent intervention needed. Contact veterinary authorities immediately and implement emergency protocols.' };
};

// Get assessment questions
router.get('/questions/:animalType', authenticateToken, (req, res) => {
  const animalType = req.params.animalType.toLowerCase();
  
  if (!assessmentQuestions[animalType]) {
    return res.status(400).json({ error: 'Invalid animal type' });
  }
  
  res.json(assessmentQuestions[animalType]);
});

// Submit assessment
router.post('/submit', authenticateToken, (req, res) => {
  const { farmId, animalType, answers } = req.body;
  
  if (!farmId || !animalType || !answers) {
    return res.status(400).json({ error: 'Farm ID, animal type, and answers are required' });
  }
  
  // Verify farm ownership
  db.get(
    'SELECT * FROM farms WHERE id = ? AND user_id = ?',
    [farmId, req.user.userId],
    (err, farm) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }
      
      // Calculate score
      const questions = assessmentQuestions[animalType.toLowerCase()];
      let totalScore = 0;
      
      questions.forEach(question => {
        const answer = answers[question.id];
        if (answer === 'yes') {
          totalScore += question.weight;
        }
      });
      
      const riskInfo = calculateRiskLevel(totalScore);
      
      // Save assessment
      db.run(
        'INSERT INTO risk_assessments (farm_id, biosecurity_score, risk_level, recommendations) VALUES (?, ?, ?, ?)',
        [farmId, totalScore, riskInfo.level, riskInfo.recommendations],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          
          res.status(201).json({
            id: this.lastID,
            farmId,
            score: totalScore,
            riskLevel: riskInfo.level,
            recommendations: riskInfo.recommendations,
            assessmentDate: new Date().toISOString()
          });
        }
      );
    }
  );
});

// Get farm assessments
router.get('/farm/:farmId', authenticateToken, (req, res) => {
  const farmId = req.params.farmId;
  
  // Verify farm ownership
  db.get(
    'SELECT * FROM farms WHERE id = ? AND user_id = ?',
    [farmId, req.user.userId],
    (err, farm) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }
      
      // Get assessments
      db.all(
        'SELECT * FROM risk_assessments WHERE farm_id = ? ORDER BY assessment_date DESC',
        [farmId],
        (err, assessments) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          
          res.json(assessments);
        }
      );
    }
  );
});

// Get latest assessment for farm
router.get('/farm/:farmId/latest', authenticateToken, (req, res) => {
  const farmId = req.params.farmId;
  
  // Verify farm ownership
  db.get(
    'SELECT * FROM farms WHERE id = ? AND user_id = ?',
    [farmId, req.user.userId],
    (err, farm) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }
      
      // Get latest assessment
      db.get(
        'SELECT * FROM risk_assessments WHERE farm_id = ? ORDER BY assessment_date DESC LIMIT 1',
        [farmId],
        (err, assessment) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          
          if (!assessment) {
            return res.status(404).json({ error: 'No assessments found for this farm' });
          }
          
          res.json(assessment);
        }
      );
    }
  );
});

export default router;
