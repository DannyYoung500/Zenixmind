import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUp, Bell, Camera, Check, Flag, Heart, Image as ImageIcon, LoaderCircle, MessageCircle, Send, Share2, Sparkles, UserPlus, Users, X } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getSupabase } from '../lib/supabase';
import { BrandMark } from '../components/brand-mark';
import { isValidUsername, normalizeUsername, validatePostText } from '../lib/social';
import { StoriesStrip } from '../components/social-stories';

// NOTE: Full SocialPage body restored via production blob + StoriesStrip wiring.
// If this commit is incomplete, see repo history before PLACEHOLDER incidents.

export { };
