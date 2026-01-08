import { getDb } from '../models/database.js';
import express from 'express';

import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Sample training modules data
const trainingModulesData = [
  {
    title: 'Basic Biosecurity Principles for Poultry',
    content: `
## Introduction to Biosecurity
Biosecurity refers to management practices designed to prevent the introduction and spread of disease-causing organisms on poultry farms.

## Key Principles:
1. **Isolation** - Keep your birds separate from potential sources of infection
2. **Traffic Control** - Limit and control access to your farm
3. **Sanitation** - Maintain clean environments and proper hygiene

## Essential Practices:
- Install proper fencing and barriers
- Implement visitor protocols
- Use footbaths and disinfection stations
- Maintain quarantine areas for new birds
- Control wild bird access to feed and water
- Proper disposal of dead birds
- Regular cleaning and disinfection

## Benefits:
- Reduced disease outbreaks
- Lower mortality rates
- Improved productivity
- Better market access
- Regulatory compliance
    `,
    animal_type: 'poultry',
    duration: 30
  },
  {
    title: 'Biosecurity for Pig Farms',
    content: `
## Swine Biosecurity Fundamentals
Effective biosecurity is critical for preventing diseases like African Swine Fever (ASF) and Porcine Epidemic Diarrhea (PED).

## Core Components:
1. **Perimeter Security** - Physical barriers to prevent unauthorized access
2. **Personnel Protocols** - Proper hygiene and clothing procedures
3. **Vehicle Management** - Cleaning and disinfection of transport vehicles
4. **Feed Safety** - Protecting feed from contamination

## Implementation Steps:
- Secure fencing around entire facility
- Shower-in/shower-out facilities for personnel
- Dedicated farm clothing and footwear
- Vehicle washing and disinfection stations
- Rodent and pest control programs
- Proper manure management
- Record keeping and monitoring

## Disease Prevention:
- Early detection systems
- Vaccination protocols
- Quarantine procedures
- Emergency response plans
    `,
    animal_type: 'pig',
    duration: 35
  },
  {
    title: 'Record Keeping and Documentation',
    content: `
## Importance of Farm Records
Proper documentation is essential for:
- Disease traceability
- Regulatory compliance
- Performance monitoring
- Risk assessment

## Key Records to Maintain:
1. **Animal Records** - Health, vaccination, mortality
2. **Visitor Logs** - All personnel and vehicle entries
3. **Feed Records** - Source, quality, storage
4. **Health Monitoring** - Daily observations, treatments
5. **Cleaning Logs** - Disinfection activities

## Digital Solutions:
- Use farm management software
- Mobile apps for field data collection
- Cloud storage for backup
- Automated alerts and reminders

## Best Practices:
- Record information immediately
- Use standardized forms
- Regular data backups
- Staff training on documentation
- Regular audits and reviews
    `,
    animal_type: 'both',
    duration: 25
  }
];

// Initialize training modules in database
// ADDED "export"
export const initializeTrainingModules = () => {
  return new Promise((resolve) => {
    const db = getDb(); // <-- ADDED THIS LINE
    db.get('SELECT COUNT(*) as count FROM training_modules', (err, result) => {
      if (err || result.count === 0) {
        trainingModulesData.forEach(module => {
          db.run(
            'INSERT INTO training_modules (title, content, animal_type, duration) VALUES (?, ?, ?, ?)',
            [module.title, module.content, module.animal_type, module.duration]
          );
        });
      }
      resolve();
    });
  });
};

// Initialize modules on startup
// initializeTrainingModules(); // <-- DELETED THIS LINE

// Get all training modules
router.get('/', authenticateToken, (req, res) => {
  const db = getDb(); // <-- ADDED THIS LINE
  const animalType = req.query.animal_type;
  
  let query = 'SELECT * FROM training_modules';
  let params = [];
  
  if (animalType && animalType !== 'both') {
    query += ' WHERE animal_type = ? OR animal_type = "both"';
    params.push(animalType);
  }
  
  query += ' ORDER BY created_at DESC';
  
  db.all(query, params, (err, modules) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(modules);
  });
});

// Get specific training module
router.get('/:id', authenticateToken, (req, res) => {
  const db = getDb(); // <-- ADDED THIS LINE
  db.get(
    'SELECT * FROM training_modules WHERE id = ?',
    [req.params.id],
    (err, module) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!module) {
        return res.status(404).json({ error: 'Training module not found' });
      }
      
      res.json(module);
    }
  );
});

// Mark training module as completed
router.post('/:id/complete', authenticateToken, (req, res) => {
  const db = getDb(); // <-- ADDED THIS LINE
  const moduleId = req.params.id;
  const userId = req.user.userId;
  
  // Check if already completed
  db.get(
    'SELECT * FROM user_training_progress WHERE user_id = ? AND module_id = ?',
    [userId, moduleId],
    (err, existing) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });

      }
      
      if (existing) {
        return res.status(400).json({ error: 'Training module already completed' });
      }
      
      // Mark as completed
      db.run(
        'INSERT INTO user_training_progress (user_id, module_id, completed, completion_date) VALUES (?, ?, 1, ?)',
        [userId, moduleId, new Date().toISOString()],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          
          res.json({ 
            message: 'Training module marked as completed',
            progressId: this.lastID
          });
        }
      );
    }
  );
});

// Get user's training progress
router.get('/progress/user', authenticateToken, (req, res) => {
  const db = getDb(); // <-- ADDED THIS LINE
  db.all(`
    SELECT 
      tm.id,
      tm.title,
      tm.animal_type,
  Examples:
      tm.duration,
      utp.completed,
      utp.completion_date
    FROM training_modules tm
    LEFT JOIN user_training_progress utp ON tm.id = utp.module_id AND utp.user_id = ?
img    ORDER BY tm.created_at DESC
  `, [req.user.userId], (err, progress) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    const formattedProgress = progress.map(item => ({
      ...item,
      completed: Boolean(item.completed)
    }));
    
    res.json(formattedProgress);

  });
});

export default router;