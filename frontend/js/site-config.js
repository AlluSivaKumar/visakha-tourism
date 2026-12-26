// Central Site & Monetization Configuration for Visakha Tourism
// Update ADSENSE_CLIENT_ID and ADSENSE_SLOTS once your Google AdSense account is approved.

export const SITE_CONFIG = {
  siteName: 'Visakha Tourism',
  siteUrl: 'https://visakhatourism.in',
  contactEmail: 'sivakumarallu4@gmail.com',
  secondaryEmail: 'rakeshparagada2004@gmail.com',
  contactPhone: '+91 6281429422',
  whatsappNumber: '916281429422',
  location: 'Gajuwaka, Visakhapatnam, Andhra Pradesh 530026, India',
  founders: ['Siva Kumar Allu', 'Rakesh Paragada'],

  // Google AdSense Configuration
  // 1. Apply at https://www.google.com/adsense/
  // 2. Replace empty string below with your Publisher ID, e.g. 'ca-pub-1234567890123456'
  // 3. Also update /ads.txt with the same numeric publisher ID.
  // Tip: Visit any page with ?adPreview=1 to preview exact ad placement zones before approval.
  adsenseClientId: '',

  // Optional: Create Display / In-Feed / In-Article ad units in AdSense and paste slot IDs here.
  // Leave blank to let Auto Ads manage placements once adsenseClientId is configured.
  adsenseSlots: {
    homeLeaderboard: '',
    catalogInFeed: '',
    destinationBanner: '',
    destinationSidebar: '',
    itineraryBanner: '',
    guideInArticle: ''
  },

  // Set to true only after verifying ads display properly in production
  enableAutoAds: true,

  // Optional affiliate/partner links (hotels, trains, cabs, tours). Leave empty to keep disabled.
  affiliate: {
    enabled: false,
    hotelsUrl: '',
    trainsUrl: '',
    cabsUrl: ''
  },

  // Google Sign-In ("Continue with Google") for User accounts
  // Create a free OAuth 2.0 Web Client ID at: https://console.cloud.google.com/apis/credentials
  // Add Authorized JavaScript origins: https://visakhatourism.in , https://www.visakhatourism.in , http://127.0.0.1:5500
  // Paste the same Client ID here AND as GOOGLE_CLIENT_ID in Render Environment Variables.
  googleClientId: ''
};
