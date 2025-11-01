# Foodva - Food Tracking Mobile App

A social food tracking mobile application built with React Native (Expo) and Supabase. Share your meals, discover what others are eating, and build a community around food experiences.

## 🍽️ What We Built

Foodva is an MVP mobile app that allows users to:

- **Post food photos** with captions to share their meals
- **Browse a social feed** to see what others are eating
- **Manage their profile** with username, bio, and avatar
- **Authenticate securely** with email/password signup and login

The app provides an Instagram-like experience specifically tailored for food sharing, making it easy for users to document and share their culinary adventures.

## ✨ Features

- 🔐 **Authentication**: Secure email/password authentication with Supabase
- 📸 **Photo Upload**: Take photos or choose from gallery, upload to cloud storage
- 📱 **Social Feed**: Browse posts from all users in a scrollable feed
- 👤 **User Profiles**: View your profile with post count and grid of your posts
- 🎨 **Clean UI**: Modern, intuitive interface built with React Native
- ⚡ **Real-time**: Updates reflect immediately after posting

## 🛠️ Tech Stack

- **Frontend**: React Native (Expo)
- **Backend**: Supabase (PostgreSQL database + Storage + Authentication)
- **Navigation**: React Navigation (Native Stack)
- **Image Handling**: Expo Image Picker & Expo Image
- **Language**: TypeScript

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js (v18 or later)
- npm or yarn
- Expo CLI installed globally: `npm install -g expo-cli`
- A Supabase account (free tier works fine)
- iOS Simulator (Mac) or Android Emulator, or Expo Go app on your phone

## 🚀 Setup Instructions

### Step 1: Install Dependencies

All required dependencies are already included in `package.json`. Simply run:

```bash
cd mobile
npm install
```

This will install all dependencies including:

- `@supabase/supabase-js` - Supabase client
- `expo-image-picker` - Image picker for photos
- `@react-navigation/native-stack` - Navigation stack
- `expo-file-system` - File system operations
- `base64-arraybuffer` - Base64 encoding for image uploads

### Step 2: Set Up Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Create a new project (takes 2-3 minutes to provision)
3. Save your credentials:
   - **Project URL**: Found in Settings → API → Project URL
   - **Anon/Public Key**: Found in Settings → API → Project API keys → `anon` `public`

### Step 3: Configure Database Schema

1. Go to Supabase Dashboard → SQL Editor → New Query
2. Run the following SQL to create tables and policies:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Likes table (optional, but nice to have)
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Create indexes for performance
CREATE INDEX posts_user_id_idx ON posts(user_id);
CREATE INDEX posts_created_at_idx ON posts(created_at DESC);
CREATE INDEX likes_post_id_idx ON likes(post_id);
CREATE INDEX likes_user_id_idx ON likes(user_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Posts policies
CREATE POLICY "Posts are viewable by everyone"
  ON posts FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own posts"
  ON posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own posts"
  ON posts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own posts"
  ON posts FOR DELETE
  USING (auth.uid() = user_id);

-- Likes policies
CREATE POLICY "Likes are viewable by everyone"
  ON likes FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own likes"
  ON likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own likes"
  ON likes FOR DELETE
  USING (auth.uid() = user_id);

-- Function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Step 4: Set Up Storage Bucket

1. Go to Supabase Dashboard → Storage → Create Bucket
2. Name it: `photos`
3. **Important**: Check the "Public bucket" checkbox
4. Click "Create bucket"

### Step 5: Set Storage Policies

1. In the SQL editor, run the following:

```sql
-- Allow anyone to read photos
CREATE POLICY "Public photos are accessible by everyone"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'photos');

-- Allow authenticated users to upload photos
CREATE POLICY "Authenticated users can upload photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'photos'
    AND auth.role() = 'authenticated'
  );

-- Allow users to delete their own photos
CREATE POLICY "Users can delete their own photos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
```

### Step 6: Create Supabase Configuration File

**Important**: The `supabase.ts` file is not included in the repository for security reasons. You need to create it yourself.

1. Copy the example file and rename it:

   ```bash
   cp mobile/src/lib/supabase.ts.example mobile/src/lib/supabase.ts
   ```

   Or manually create the file `mobile/src/lib/supabase.ts` with the following content:

```typescript
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'YOUR_SUPABASE_URL'; // Replace with your Supabase project URL
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'; // Replace with your Supabase anon key

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

2. Replace the placeholder values:
   - Replace `YOUR_SUPABASE_URL` with your Supabase project URL (found in Settings → API → Project URL)
   - Replace `YOUR_SUPABASE_ANON_KEY` with your Supabase anon key (found in Settings → API → Project API keys → `anon` `public`)

**Note**: This file is already in `.gitignore` to prevent accidentally committing your credentials.

### Step 7: Update App Entry Point (if using React Navigation)

The app uses React Navigation, but if your project is set up with Expo Router, you have two options:

**Option A: Use App.tsx as entry point**

- Update `app.json` or `package.json` to use `App.tsx` as the entry point

**Option B: Adapt to Expo Router**

- The navigation can be adapted to work with Expo Router if you prefer

## 🏃 Running the App

### Development Mode

```bash
cd mobile
npm start
```

Then:

- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go app on your phone

### Build for Production

```bash
# iOS
npx expo run:ios

# Android
npx expo run:android
```

## 📁 Project Structure

```
mobile/
├── src/
│   ├── api/              # API functions for Supabase
│   │   ├── auth.ts       # Authentication API
│   │   ├── feed.ts       # Posts/feed API
│   │   ├── photos.ts     # Photo upload/delete
│   │   └── profile.ts    # Profile API
│   ├── components/       # Reusable components
│   │   ├── FeedItem.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── PhotoUploadButton.tsx
│   ├── contexts/         # React Context providers
│   │   └── AuthContext.tsx
│   ├── lib/              # Configuration files
│   │   └── supabase.ts   # Supabase client
│   ├── navigation/       # Navigation setup
│   │   └── AppNavigator.tsx
│   ├── screens/          # Screen components
│   │   ├── LoginScreen.tsx
│   │   ├── SignUpScreen.tsx
│   │   ├── FeedScreen.tsx
│   │   ├── CreatePostScreen.tsx
│   │   └── ProfileScreen.tsx
│   └── types/            # TypeScript type definitions
│       └── index.ts
├── App.tsx               # Root app component
└── package.json
```

## 🔐 Security Notes

- **Never commit your Supabase credentials to version control**
- The `src/lib/supabase.ts` file is already in `.gitignore` to prevent accidental commits
- If you're setting up the project fresh, create the `supabase.ts` file from the `.example` template
- Consider using environment variables for sensitive data in production:
  - `expo-constants` for accessing environment variables
  - Or `.env` file with `react-native-dotenv` (not included in this setup)

## 🐛 Troubleshooting

### Common Issues

1. **"Cannot find module '@supabase/supabase-js'"**

   - Run `npm install` again
   - Make sure you're in the `mobile` directory

2. **"Storage bucket not found"**

   - Make sure you created the `photos` bucket in Supabase
   - Verify it's set as a public bucket

3. **"Permission denied" errors**

   - Check that RLS policies are set up correctly
   - Verify storage policies are in place

4. **App crashes on image picker**

   - Make sure you've granted camera/photo library permissions
   - Check that `expo-image-picker` is installed

5. **Navigation not working**
   - Ensure `@react-navigation/native-stack` is installed
   - Check that `react-native-screens` and `react-native-safe-area-context` are installed

## 📝 Next Steps / Future Enhancements

Potential features to add:

- Like/unlike functionality
- Comments on posts
- Follow/unfollow users
- Search functionality
- Notifications
- Edit/delete posts
- Profile editing
- Push notifications
- Infinite scroll pagination

## 📄 License

This project is private and proprietary.

## 🤝 Support

For issues or questions, please refer to:

- [Expo Documentation](https://docs.expo.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [React Navigation Documentation](https://reactnavigation.org/)

---

Built with ❤️ using Expo and Supabase
