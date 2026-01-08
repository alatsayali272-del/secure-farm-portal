import express from 'express';
import { getDb } from '../models/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get user's farms
router.get('/', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM farms WHERE user_id = ?',
    [req.user.userId],
    (err, farms) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(farms);
    }
  );
});

// Create new farm
router.post('/', authenticateToken, (req, res) => {
  const { name, type, location, size, animal_count } = req.body;
  
  if (!name || !type) {
    return res.status(400).json({ error: 'Farm name and type are required' });
  }

  db.run(
    'INSERT INTO farms (user_id, name, type, location, size, animal_count) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user.userId, name, type, location, size, animal_count],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      // Return the created farm
      db.get(
        'SELECT * FROM farms WHERE id = ?',
        [this.lastID],
        (err, farm) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          res.status(201).json(farm);
        }
      );
    }
  );
});

// Get specific farm
router.get('/:id', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM farms WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.userId],
    (err, farm) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!farm) {
        return res.status(404).json({ error: 'Farm not found' });
      }
      
      res.json(farm);
    }
  );
});

// Update farm
router.put('/:id', authenticateToken, (req, res) => {
  const { name, type, location, size, animal_count } = req.body;
  
  db.run(
    'UPDATE farms SET name = ?, type = ?, location = ?, size = ?, animal_count = ? WHERE id = ? AND user_id = ?',
    [name, type, location, size, animal_count, req.params.id, req.user.userId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Farm not found' });
      }
      
      res.json({ message: 'Farm updated successfully' });
    }
  );
});

// Delete farm
router.delete('/:id', authenticateToken, (req, res) => {
  db.run(
    'DELETE FROM farms WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.userId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Farm not found' });
      }
      
      res.json({ message: 'Farm deleted successfully' });
    }
  );
});

export default router;
