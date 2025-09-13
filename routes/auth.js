const express = require('express');
const { supabase } = require('../config/supabase');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Login error',
        message: 'Email and password are required'
      });
    }

    // Sign in with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return res.status(401).json({
        error: 'Login error',
        message: error.message
      });
    }

    const { user, session } = data;

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        user_metadata: user.user_metadata,
        app_metadata: user.app_metadata,
        isAdmin: user.app_metadata?.role === 'admin' || user.user_metadata?.role === 'admin'
      },
      token: session.access_token,
      refresh_token: session.refresh_token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login error',
      message: 'Login failed'
    });
  }
});

// @route   GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  try {
    res.json({
      user: req.user
    });
  } catch (error) {
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get user info'
    });
  }
});

// @route   POST /api/auth/logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // Get the token from the request
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      // Sign out from Supabase
      await supabase.auth.signOut();
    }

    res.json({
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      error: 'Logout error',
      message: 'Logout failed'
    });
  }
});

// @route   POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password, metadata } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Signup error',
        message: 'Email and password are required'
      });
    }

    // Sign up with Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata || {}
      }
    });

    if (error) {
      return res.status(400).json({
        error: 'Signup error',
        message: error.message
      });
    }

    res.json({
      message: 'Signup successful',
      user: data.user,
      session: data.session
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      error: 'Signup error',
      message: 'Signup failed'
    });
  }
});

// @route   POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({
        error: 'Refresh error',
        message: 'Refresh token is required'
      });
    }

    // Refresh session with Supabase
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token
    });

    if (error) {
      return res.status(401).json({
        error: 'Refresh error',
        message: error.message
      });
    }

    res.json({
      message: 'Token refreshed successfully',
      session: data.session
    });

  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({
      error: 'Refresh error',
      message: 'Token refresh failed'
    });
  }
});

module.exports = router;
