import type { ConfigContext, ExpoConfig } from 'expo/config';
import path from 'node:path';

// Build variant, set per EAS profile in eas.json. Local `expo start` defaults to development.
// See docs/engineering/config.md.
type Variant = 'development' | 'preview' | 'production';
const VARIANT = (process.env.APP_VARIANT ?? 'development') as Variant;

// Decided 2 Dec 2026. PERMANENT once uploaded to Google Play. See docs/decisions/0011-name-and-package-id.md.
const PACKAGE_ID = 'com.prashantdasari.munshi';
// Not secret; defaults let builds work without .env.local (docs/engineering/config.md).
const EAS_PROJECT_ID = process.env.EAS_PROJECT_ID ?? '171414c8-6002-4265-8703-f027f9e4f0b0';

const VARIANTS: Record<Variant, { name: string; packageSuffix: string; scheme: string }> = {
  development: { name: 'Lifedesk (Dev)', packageSuffix: '.dev', scheme: 'lifedesk-dev' },
  preview: { name: 'Lifedesk (Preview)', packageSuffix: '.preview', scheme: 'lifedesk-preview' },
  production: { name: 'Lifedesk', packageSuffix: '', scheme: 'lifedesk' },
};

const v = VARIANTS[VARIANT];

// Embedded at build time; family names are the file names (see packages/ui/src/fonts.ts).
const FONT_FILES = [
  '@expo-google-fonts/dm-mono/400Regular/DMMono_400Regular.ttf',
  '@expo-google-fonts/dm-mono/500Medium/DMMono_500Medium.ttf',
  '@expo-google-fonts/space-mono/700Bold/SpaceMono_700Bold.ttf',
  '@expo-google-fonts/noto-sans-devanagari/400Regular/NotoSansDevanagari_400Regular.ttf',
  '@expo-google-fonts/noto-sans-devanagari/500Medium/NotoSansDevanagari_500Medium.ttf',
  '@expo-google-fonts/noto-sans-devanagari/700Bold/NotoSansDevanagari_700Bold.ttf',
].map((file) => path.relative(__dirname, require.resolve(file))); // relative, so the fingerprint is machine-independent

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: v.name,
  slug: 'munshi',
  owner: process.env.EXPO_OWNER || 'dasariprashant0',
  version: '1.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: v.scheme,
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  runtimeVersion: { policy: 'fingerprint' },
  android: {
    package: `${PACKAGE_ID}${v.packageSuffix}`,
    // Set by .github/workflows/release.yml so each GitHub release installs over the last. EAS builds use
    // the remote version code instead (eas.json appVersionSource).
    ...(process.env.ANDROID_VERSION_CODE ? { versionCode: Number(process.env.ANDROID_VERSION_CODE) } : {}),
    adaptiveIcon: {
      backgroundColor: '#16120E',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // Android Auto Backup copies the database to the user's Google Drive daily, free, no sign-in (ADR 0014).
    allowBackup: true,
    // Alarm permissions, receivers, the ring service and activity come from packages/alarms'
    // AndroidManifest.xml through manifest merging (docs/architecture/alarms.md#permissions).
    // INTERNET is used only to ask GitHub for a newer release and download it, and installing it needs
    // REQUEST_INSTALL_PACKAGES (ADR 0022). Nothing else goes online (ADR 0003, ADR 0013).
    permissions: ['android.permission.INTERNET', 'android.permission.REQUEST_INSTALL_PACKAGES'],
    // Libraries declare old storage permissions that nothing here uses.
    blockedPermissions:
      VARIANT === 'development'
        ? []
        : ['android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'],
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        resizeMode: 'contain',
        backgroundColor: '#FAFAF5',
        dark: { backgroundColor: '#111110' },
      },
    ],
    'expo-localization',
    'expo-sqlite',
    ['expo-font', { fonts: FONT_FILES }],
    [
      'expo-build-properties',
      {
        android: {
          // Release builds are shrunk with R8, which strips the constructor WorkManager's Room database is
          // created through by reflection; the app then crashed on start (expo-background-task uses
          // WorkManager). Keep Room databases and WorkManager's internals.
          extraProguardRules: [
            '-keep class * extends androidx.room.RoomDatabase { <init>(); }',
            '-keep class androidx.work.impl.** { *; }',
          ].join('\n'),
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    variant: VARIANT,
    // The GitHub release tag this build is published as (set by .github/workflows/release.yml). Only builds
    // with one check for updates.
    releaseTag: process.env.RELEASE_TAG || undefined,
    eas: { projectId: EAS_PROJECT_ID },
  },
});
