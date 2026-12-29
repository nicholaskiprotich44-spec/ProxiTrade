const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

// npm i google-auth-library     (backend)
// .env: GOOGLE_CLIENT_ID=<the same Web client ID used by the front end>
let OAuth2Client;
try { ({ OAuth2Client } = require('google-auth-library')); } catch (e) { OAuth2Client = null; }

// Registration stores emails through express-validator's normalizeEmail(), so match the same way
let normalizeEmail = (e) => e;
try { normalizeEmail = require('validator/lib/normalizeEmail'); } catch (e) { /* fall back to lowercase only */ }

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_for_dev', { expiresIn: '30d' });

const publicUser = (u) => ({
  id: u.id,
  username: u.username,
  email: u.email,
  profileImage: u.profileImage,
  accountType: u.accountType,
  location: u.location,
  phoneNumber: u.phoneNumber,
});

const verifyGoogleToken = async (credential) => {
  const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
  return ticket.getPayload();
};

const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);

const uniqueUsername = async (name, email) => {
  let base = slug(name) || slug(String(email).split('@')[0]) || 'trader';
  if (base.length < 3) base = `${base}_user`;
  for (let i = 0; i < 6; i += 1) {
    const candidate = i === 0 ? base : `${base}_${crypto.randomInt(100, 99999)}`;
    // eslint-disable-next-line no-await-in-loop
    if (!(await User.findOne({ where: { username: candidate } }))) return candidate;
  }
  return `${base}_${crypto.randomBytes(3).toString('hex')}`;
};

// @desc    Sign in or sign up with Google
// @route   POST /api/users/google      body: { credential, accountType?, location? }
const googleAuth = async (req, res) => {
  const { credential, accountType, location } = req.body || {};

  if (!credential || typeof credential !== 'string') {
    return res.status(400).json({ success: false, message: 'Google sign-in did not return a token. Please try again.' });
  }
  if (!process.env.GOOGLE_CLIENT_ID || !OAuth2Client) {
    console.error('Google sign-in is not configured: set GOOGLE_CLIENT_ID and run npm i google-auth-library');
    return res.status(503).json({ success: false, message: 'Google sign-in is not set up on the server yet.' });
  }

  let payload;
  try {
    payload = await verifyGoogleToken(credential);
  } catch (error) {
    console.error('Google token verification failed:', error.message);
    return res.status(401).json({ success: false, message: 'We could not verify your Google account. Please try again.' });
  }

  if (!payload?.email || payload.email_verified === false) {
    return res.status(401).json({ success: false, message: 'Your Google email address is not verified.' });
  }

  try {
    const googleId = payload.sub;
    const email = normalizeEmail(payload.email) || payload.email.toLowerCase();
    const candidates = [...new Set([email, payload.email.toLowerCase(), payload.email])];

    // 1. already linked to this Google account
    let user = await User.findOne({ where: { googleId } });
    let isNew = false;

    // 2. same email registered with a password: link the two
    if (!user) {
      user = await User.findOne({ where: { email: candidates } });
      if (user) {
        user.googleId = googleId;
        if (!user.profileImage && payload.picture) user.profileImage = payload.picture;
        await user.save();
      }
    }

    // 3. brand new account
    if (!user) {
      const type = ['casual', 'pro'].includes(String(accountType).toLowerCase()) ? String(accountType).toLowerCase() : 'casual';
      user = await User.create({
        username: await uniqueUsername(payload.name, email),
        email,
        // Google accounts have no password; the model needs one, so store a random unguessable value (hashed by the model hook)
        password: crypto.randomBytes(32).toString('hex'),
        googleId,
        profileImage: payload.picture || null,
        accountType: type,
        location: typeof location === 'string' && location.trim() ? location.trim().slice(0, 100) : null,
      });
      isNew = true;
    }

    return res.status(isNew ? 201 : 200).json({ success: true, isNew, token: generateToken(user.id), user: publicUser(user) });
  } catch (error) {
    console.error('Google auth error:', error);
    return res.status(500).json({ success: false, message: 'Server error during Google sign-in.' });
  }
};

module.exports = { googleAuth };
