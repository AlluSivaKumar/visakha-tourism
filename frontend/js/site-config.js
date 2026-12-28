// Central Static Site & Monetization Configuration for Visakha Tourism
// Update ADSENSE_CLIENT_ID and ADSENSE_SLOTS once your Google AdSense account is approved.

export const SITE_CONFIG = {
  siteName: 'Visakha Tourism',
  siteUrl: 'https://visakhatourism.in',
  contactEmail: 'sivakumarallu4@gmail.com',
  secondaryEmail: 'rakeshparagada2004@gmail.com',
  contactPhone: '+91 6281429422',
  location: 'Gajuwaka, Visakhapatnam, Andhra Pradesh 530026, India',
  founders: ['Siva Kumar Allu', 'Rakesh Paragada'],

  // Google AdSense Configuration
  // 1. Apply at https://www.google.com/adsense/
  // 2. Replace empty string below with your Publisher ID, e.g. 'ca-pub-1234567890123456'
  // 3. Also update /ads.txt with the same numeric publisher ID.
  // Tip: Visit any page with ?adPreview=1 to preview exact ad placement zones before approval.
  adsenseClientId: '',

  adsenseSlots: {
    homeLeaderboard: '',
    catalogInFeed: '',
    destinationBanner: '',
    destinationSidebar: '',
    guideInArticle: ''
  },

  enableAutoAds: true
};
