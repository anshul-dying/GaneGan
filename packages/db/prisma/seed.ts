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

const ARTISTS_BY_LANG: Record<string, Array<{ name: string; avatar: string; category: string; mbid: string }>> = {
  english: [
    { name: 'Taylor Swift', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '06634690-4c37-45b7-ab0f-815719c14502' },
    { name: 'Drake', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'b7073607-ad0f-4ab6-857e-e5c9b1f5a9e2' },
    { name: 'Kendrick Lamar', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '3810865a-848e-44ca-b605-64a40d524d80' },
    { name: 'The Weeknd', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'c8b03190-aeab-469f-9ab1-24112574e4a8' },
    { name: 'Billie Eilish', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&q=80', category: 'New Gen', mbid: 'e5204c3c-2ec0-4da2-bb17-802523f95ff4' },
    { name: 'Eminem', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: 'b95ad3e0-b3db-4747-8b20-fd99e0e47851' },
    { name: 'Travis Scott', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'e4a51f16-a570-44d7-9c9a-25c7871b69e4' },
    { name: 'Dua Lipa', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&q=80', category: 'New Gen', mbid: '0d3fc39e-2c85-4ab2-83e8-5d259c636f32' }
  ],
  hindi: [
    { name: 'Arijit Singh', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: '9846b08b-6f4e-4f3b-8260-fe1d2938b813' },
    { name: 'KK', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '493a7431-50e5-42a1-aa8e-49b04f7fe4d1' },
    { name: 'Shreya Ghoshal', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: 'e9714ab0-b47c-47bc-8f4f-4d6cb0cb9443' },
    { name: 'Seedhe Maut', avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&q=80', category: 'New Gen', mbid: '91cd0482-1279-43c2-a9b6-8f3b145b23d9' },
    { name: 'Divine', avatar: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: '6f0e4b8b-e85d-4f3b-8d0f-be9d76c7ee64' },
    { name: 'Sonu Nigam', avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: 'a82a0d9e-1d54-469b-9c4c-be88c0356ffc' }
  ],
  punjabi: [
    { name: 'Diljit Dosanjh', avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'b86377e0-f2b7-4e6f-be6b-8877e8cd83d9' },
    { name: 'AP Dhillon', avatar: 'https://images.unsplash.com/photo-1542206395-9feb3edaa68d?w=150&h=150&fit=crop&q=80', category: 'New Gen', mbid: '690c7be6-bd27-4a0b-99f5-ff8cbe8b2e3a' },
    { name: 'Sidhu Moosewala', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '7f0c1d68-085e-4efb-8664-df0a256a5c3a' },
    { name: 'Karan Aujla', avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'a57f18b6-eb10-4f5a-bc8a-78f9cdcfbe3e' }
  ],
  tamil: [
    { name: 'Anirudh Ravichander', avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'a824cb0b-22f3-4fe6-beee-eebeae152b11' },
    { name: 'A.R. Rahman', avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: 'e685f0ef-1ef1-4b13-80b6-be7f735e5d32' },
    { name: 'Yuvan Shankar Raja', avatar: 'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '39420bfd-59cc-4e89-bd0f-bdc71eb527c7' },
    { name: 'Sid Sriram', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'a492f23b-0bbd-4d7a-be9b-e87f7dcbcf22' }
  ],
  telugu: [
    { name: 'Devi Sri Prasad', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: 'ec82c5f6-cbbd-4c8d-bd1f-bc87e7eb16cd' },
    { name: 'Thaman S', avatar: 'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'd01cd6fb-9b2f-4882-9516-eebcdcf622eb' },
    { name: 'Keeravani', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '9c3a37ab-712c-4be7-ab8c-0fc72dbe154e' }
  ],
  korean: [
    { name: 'BTS', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '5441c29d-ee90-47f7-950d-ada11174d1dd' },
    { name: 'IU', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: '3a420bfa-8abf-49b0-9510-ad17711467bd' },
    { name: 'NewJeans', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&q=80', category: 'New Gen', mbid: '0f983696-2ec0-449e-8dbf-1c4b8b60bb4a' },
    { name: 'BLACKPINK', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: 'f541c6ab-d12f-4d9f-9fbe-ff50ae6fcdbb' }
  ],
  japanese: [
    { name: 'YOASOBI', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&q=80', category: 'Trending', mbid: 'c958cb0a-deff-4e78-9fe8-3011a681329c' },
    { name: 'Fujii Kaze', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop&q=80', category: 'New Gen', mbid: 'c959cb0b-df0e-4f7f-8be8-4011a78243ad' },
    { name: 'RADWIMPS', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&q=80', category: 'Legends', mbid: '853e3fa2-d096-419b-a5cc-96c237894a4c' }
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
          mbid: artist.mbid,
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
