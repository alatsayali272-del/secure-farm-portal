import express from 'express';
import { getDb } from '../models/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Standard compliance items for different farm types
const standardComplianceItems = {
  poultry: [
    { name: 'Perimeter fencing inspection', category: 'Infrastructure', frequency: 'monthly' },
    { name: 'Visitor log maintenance', category: 'Documentation', frequency: 'daily' },
    { name: 'Disinfection station check', category: 'Sanitation', frequency: 'weekly' },
    { name: 'Feed storage inspection', category: 'Feed Safety', frequency: 'weekly' },
    { name: 'Water quality testing', category: 'Water Safety', frequency: 'monthly' },
    { name: 'Dead bird disposal log', category: 'Waste Management', frequency: 'daily' },
    { name: 'Wild bird control measures', category: 'Pest Control', frequency: 'weekly' },
    { name: 'Health monitoring records', category: 'Health Management', frequency: 'daily' }
  ],
  pig: [
    { name: 'Perimeter fencing inspection', category: 'Infrastructure', frequency: 'monthly' },
    { name: 'Visitor log maintenance', category: 'Documentation', frequency: 'daily' },
    { name: 'Shower-in/out facility check', category: 'Sanitation', frequency: 'daily' },
    { name: 'Feed storage inspection', category: 'Feed Safety', frequency: 'weekly' },
    { name: 'Rodent control program', category: 'Pest Control', frequency: 'weekly' },
    { name: 'Manure management compliance', category: 'Waste Management', frequency: 'weekly' },
    { name: 'Vehicle disinfection log', category: 'Transport Safety', frequency: 'per visit' },
    { name: 'Health monitoring records', category: 'Health Management', frequency: 'daily' }
  ]
};

// Initialize compliance items for a farm
router.post('/initialize/:farmId', authenticateToken, (req, res) => {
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
      
      const items = standardComplianceItems[farm.type.toLowerCase()] || [];
      
      // Check if already initialized
      db.get(
        'SELECT COUNT(*) as count FROM compliance_items WHERE farm_id = ?',
        [farmId],
        (err, result) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          
          if (result.count > 0) {
            return res.status(400).json({ error: 'Compliance items already initialized for this farm' });
          }
          
          // Insert compliance items
          const stmt = db.prepare('INSERT INTO compliance_items (farm_id, item_name, category, status, due_date) VALUES (?, ?, ?, ?, ?)');
          
          items.forEach(item => {
            const dueDate = new Date();
            // Set due date based on frequency
            switch (item.frequency) {
              case 'daily':
                dueDate.setDate(dueDate.getDate() + 1);
                break;
              case 'weekly':
                dueDate.setDate(dueDate.getDate() + 7);
                break;
              case 'monthly':
                dueDate.setMonth(dueDate.getMonth() + 1);
                break;
              default:
                dueDate.setDate(dueDate.getDate() + 7);
            }
            
            stmt.run(farmId, item.name, item.category, 'pending', dueDate.toISOString().split('T')[0]);
          });
          
          stmt.finalize((err) => {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }
            
            res.status(201).json({ 
              message: 'Compliance items initialized successfully',
              itemsCreated: items.length
            });
          });
        }
      );
    }
  );
});

// Get compliance items for a farm
router.get('/farm/:farmId', authenticateToken, (req, res) => {
  const farmId = req.params.farmId;
  const status = req.query.status;
  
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
      
      let query = 'SELECT * FROM compliance_items WHERE farm_id = ?';
      let params = [farmId];
      
      if (status) {
        query += ' AND status = ?';
        params.push(status);
      }
      
      query += ' ORDER BY due_date ASC';
      
      db.all(query, params, (err, items) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        res.json(items);
      });
    }
  );
});

// Update compliance item status
router.put('/item/:itemId', authenticateToken, (req, res) => {
  const itemId = req.params.itemId;
  const { status } = req.body;
  
  if (!status || !['pending', 'completed', 'overdue'].includes(status)) {
    return res.status(400).json({ error: 'Valid status is required' });
  }
  
  // Verify item ownership through farm
  db.get(`
    SELECT ci.*, f.user_id 
    FROM compliance_items ci 
    JOIN farms f ON ci.farm_id = f.id 
    WHERE ci.id = ?
  `, [itemId], (err, item) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    if (!item || item.user_id !== req.user.userId) {
      return res.status(404).json({ error: 'Compliance item not found' });
    }
    
    const completedDate = status === 'completed' ? new Date().toISOString().split('T')[0] : null;
    
    db.run(
      'UPDATE compliance_items SET status = ?, completed_date = ? WHERE id = ?',
      [status, completedDate, itemId],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        
        res.json({ message: 'Compliance item updated successfully' });
      }
    );
  });
});

// Get compliance summary for user's farms
router.get('/summary', authenticateToken, (req, res) => {
  db.all(`
    SELECT 
      f.id as farm_id,
      f.name as farm_name,
      COUNT(ci.id) as total_items,
      SUM(CASE WHEN ci.status = 'completed' THEN 1 ELSE 0 END) as completed_items,
      SUM(CASE WHEN ci.status = 'pending' AND ci.due_date < date('now') THEN 1 ELSE 0 END) as overdue_items
    FROM farms f
    LEFT JOIN compliance_items ci ON f.id = ci.farm_id
    WHERE f.user_id = ?
    GROUP BY f.id, f.name
    ORDER BY f.name
  `, [req.user.userId], (err, summary) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    
    const formattedSummary = summary.map(item => ({
      ...item,
      compliance_percentage: item.total_items > 0 ? Math.round((item.completed_items / item.total_items) * 100) : 0
    }));
    
    res.json(formattedSummary);
  });
});

// Alerts routes
router.get('/alerts', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM alerts WHERE active = 1 ORDER BY created_at DESC LIMIT 20',
    (err, alerts) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(alerts);
    }
  );
});

// Create sample alerts (for demo purposes)
router.post('/alerts/sample', authenticateToken, (req, res) => {
  const sampleAlerts = [
    {
      title: 'Avian Influenza Alert',
      message: 'Avian Influenza H5N1 detected in neighboring district. Increase biosecurity measures.',
      alert_type: 'disease_outbreak',
      severity: 'high',
      location: 'Regional'
    },
    {
      title: 'Feed Contamination Warning',
      message: 'Contaminated feed batch reported from Supplier XYZ. Check your feed sources.',
      alert_type: 'feed_safety',
      severity: 'medium',
      location: 'National'
    },
    {
      title: 'Regulatory Update',
      message: 'New biosecurity guidelines published by Ministry of Animal Husbandry.',
      alert_type: 'regulatory',
      severity: 'low',
      location: 'National'
    }
  ];
  
  sampleAlerts.forEach(alert => {
    db.run(
      'INSERT INTO alerts (title, message, alert_type, severity, location) VALUES (?, ?, ?, ?, ?)',
      [alert.title, alert.message, alert.alert_type, alert.severity, alert.location]
    );
  });
  
  res.json({ message: 'Sample alerts created successfully' });
});

export default router;
