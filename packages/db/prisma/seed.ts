import { prisma } from '../src/index';

const LANGUAGES = [
  // Popular
  { id: 'english', name: 'English', native: 'English', category: 'Popular' },
  { id: 'hindi', name: 'Hindi', native: 'हिन्दी', category: 'Popular' },
  { id: 'punjabi', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', category: 'Popular' },
  { id: 'tamil', name: 'Tamil', native: 'தமிழ்', category: 'Popular' },
  { id: 'telugu', name: 'Telugu', native: 'తెలుగు', category: 'Popular' },
  
  // Regional
  { id: 'malayalam', name: 'Malayalam', native: 'മലയാളം', category: 'Regional' },
  { id: 'kannada', name: 'Kannada', native: 'കന്നਡ', category: 'Regional' },
  { id: 'marathi', name: 'Marathi', native: 'मराठी', category: 'Regional' },
  { id: 'bengali', name: 'Bengali', native: 'বাংলা', category: 'Regional' },
  { id: 'gujarati', name: 'Gujarati', native: 'ગુજરાતી', category: 'Regional' },
  { id: 'odia', name: 'Odia', native: 'ଓଡ଼ିଆ', category: 'Regional' },
  { id: 'assamese', name: 'Assamese', native: 'অসমীয়া', category: 'Regional' },
  { id: 'bhojpuri', name: 'Bhojpuri', native: 'भোজपुरी', category: 'Regional' },
  { id: 'haryanvi', name: 'Haryanvi', native: 'हरियाणवी', category: 'Regional' },
  { id: 'urdu', name: 'Urdu', native: 'اُردُو', category: 'Regional' },
  { id: 'sanskrit', name: 'Sanskrit', native: 'संस्कृतम्', category: 'Regional' },
  
  // Global
  { id: 'korean', name: 'Korean', native: '한국어', category: 'Global' },
  { id: 'japanese', name: 'Japanese', native: '日本語', category: 'Global' },
  { id: 'mandarin', name: 'Mandarin', native: '中文', category: 'Global' },
  { id: 'spanish', name: 'Spanish', native: 'Español', category: 'Global' },
  { id: 'french', name: 'French', native: 'Français', category: 'Global' },
  { id: 'german', name: 'German', native: 'Deutsch', category: 'Global' },
  { id: 'arabic', name: 'Arabic', native: 'العربية', category: 'Global' },
  { id: 'turkish', name: 'Turkish', native: 'Türkçe', category: 'Global' },
  { id: 'portuguese', name: 'Portuguese', native: 'Português', category: 'Global' },
  { id: 'russian', name: 'Russian', native: 'Русский', category: 'Global' },
  { id: 'thai', name: 'Thai', native: 'ไทย', category: 'Global' },
  { id: 'indonesian', name: 'Indonesian', native: 'Bahasa Indonesia', category: 'Global' },
  { id: 'african', name: 'African Languages', native: 'African Beats', category: 'Global' }
];

const ARTISTS_BY_LANG: Record<string, Array<{ name: string; avatar: string; category: string }>> = {
  english: [
    { name: 'Taylor Swift', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Drake', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'Kendrick Lamar', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'The Weeknd', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'Billie Eilish', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&q=80', category: 'New Gen' },
    { name: 'Eminem', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Travis Scott', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'Dua Lipa', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&q=80', category: 'New Gen' }
  ],
  hindi: [
    { name: 'Arijit Singh', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'KK', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Shreya Ghoshal', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Seedhe Maut', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&q=80', category: 'New Gen' },
    { name: 'Divine', avatar: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'Sonu Nigam', avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&q=80', category: 'Legends' }
  ],
  punjabi: [
    { name: 'Diljit Dosanjh', avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'AP Dhillon', avatar: 'https://images.unsplash.com/photo-1542206395-9feb3edaa68d?w=150&h=150&fit=crop&q=80', category: 'New Gen' },
    { name: 'Sidhu Moosewala', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Karan Aujla', avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&h=150&fit=crop&q=80', category: 'Trending' }
  ],
  tamil: [
    { name: 'Anirudh Ravichander', avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'A.R. Rahman', avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Yuvan Shankar Raja', avatar: 'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Sid Sriram', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&q=80', category: 'Trending' }
  ],
  telugu: [
    { name: 'Devi Sri Prasad', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'Thaman S', avatar: 'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'Keeravani', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&q=80', category: 'Legends' }
  ],
  korean: [
    { name: 'BTS', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&q=80', category: 'Legends' },
    { name: 'IU', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'NewJeans', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&q=80', category: 'New Gen' },
    { name: 'BLACKPINK', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&q=80', category: 'Legends' }
  ],
  japanese: [
    { name: 'YOASOBI', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&q=80', category: 'Trending' },
    { name: 'Fujii Kaze', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop&q=80', category: 'New Gen' },
    { name: 'RADWIMPS', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&q=80', category: 'Legends' }
  ]
};

const GENRES = [
  { id: 'pop', name: 'Pop', gradient: 'from-purple-600 to-pink-500' },
  { id: 'hiphop', name: 'Hip-Hop / Rap', gradient: 'from-amber-500 to-red-600' },
  { id: 'indie', name: 'Indie & Alt', gradient: 'from-teal-500 to-emerald-600' },
  { id: 'rock', name: 'Rock & Metal', gradient: 'from-rose-600 to-orange-700' },
  { id: 'jazz', name: 'Jazz & Blues', gradient: 'from-sky-600 to-indigo-700' },
  { id: 'lofi', name: 'Lo-Fi Chill', gradient: 'from-violet-500 to-fuchsia-600' },
  { id: 'edm', name: 'EDM & Techno', gradient: 'from-cyan-500 to-blue-600' },
  { id: 'classical', name: 'Classical & Folk', gradient: 'from-amber-700 to-yellow-600' },
  { id: 'devotional', name: 'Devotional & Sufi', gradient: 'from-orange-500 to-amber-600' },
  { id: 'romantic', name: 'Romantic / Love', gradient: 'from-pink-600 to-rose-500' },
  { id: 'phonk', name: 'Phonk & Trap', gradient: 'from-zinc-700 to-zinc-900' },
  { id: 'kpop', name: 'K-Pop', gradient: 'from-fuchsia-500 to-pink-400' },
  { id: 'rnb', name: 'R&B & Soul', gradient: 'from-purple-700 to-violet-900' },
  { id: 'ambient', name: 'Ambient & Space', gradient: 'from-slate-800 to-indigo-950' }
];

const MOODS = [
  { id: 'workout', name: '🔥 Workout & Energy', gradient: 'from-orange-600 to-red-500' },
  { id: 'focus', name: '🧠 Deep Focus & Coding', gradient: 'from-blue-600 to-teal-500' },
  { id: 'sleep', name: '🌙 Rest & Sleep', gradient: 'from-indigo-950 to-slate-900' },
  { id: 'party', name: '🎉 Party & Dance', gradient: 'from-fuchsia-600 to-pink-500' },
  { id: 'chill', name: '🍃 Relax & Chill', gradient: 'from-emerald-600 to-teal-500' },
  { id: 'sad', name: '🌧️ Emotional / Sad', gradient: 'from-sky-700 to-slate-600' },
  { id: 'romantic', name: '💖 Date Night', gradient: 'from-rose-500 to-pink-600' },
  { id: 'travel', name: '🚗 Highway Drive', gradient: 'from-indigo-600 to-purple-600' },
  { id: 'spiritual', name: '🧘 Meditation & Zen', gradient: 'from-teal-600 to-green-500' }
];

async function main() {
  console.log('🏁 Starting Onboarding Metadata database seed...');

  // 1. Clean existing records to prevent unique constraints or duplication issues
  console.log('🧹 Clearing old onboarding metadata...');
  await prisma.onboardingArtist.deleteMany();
  await prisma.onboardingLanguage.deleteMany();
  await prisma.onboardingGenre.deleteMany();
  await prisma.onboardingMood.deleteMany();

  // 2. Seed Languages
  console.log(`🌍 Seeding ${LANGUAGES.length} Languages...`);
  for (const lang of LANGUAGES) {
    await prisma.onboardingLanguage.create({
      data: {
        id: lang.id,
        name: lang.name,
        native: lang.native,
        category: lang.category
      }
    });
  }

  // 3. Seed Artists
  console.log('👥 Seeding Artists mapped to Languages...');
  let artistCount = 0;
  for (const [langId, artists] of Object.entries(ARTISTS_BY_LANG)) {
    for (const artist of artists) {
      await prisma.onboardingArtist.create({
        data: {
          name: artist.name,
          avatar: artist.avatar,
          category: artist.category,
          languageId: langId
        }
      });
      artistCount++;
    }
  }
  console.log(`✅ Seeded ${artistCount} Artists.`);

  // 4. Seed Genres
  console.log(`🎵 Seeding ${GENRES.length} Genres...`);
  for (const genre of GENRES) {
    await prisma.onboardingGenre.create({
      data: {
        id: genre.id,
        name: genre.name,
        gradient: genre.gradient
      }
    });
  }

  // 5. Seed Moods
  console.log(`🎭 Seeding ${MOODS.length} Moods...`);
  for (const mood of MOODS) {
    await prisma.onboardingMood.create({
      data: {
        id: mood.id,
        name: mood.name,
        gradient: mood.gradient
      }
    });
  }

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed with error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
