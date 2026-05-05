import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Tamil translations
export const translations = {
  en: {
    // Common
    farmConnect: 'FarmConnect',
    welcome: 'Welcome',
    login: 'Login',
    register: 'Register',
    submit: 'Submit',
    cancel: 'Cancel',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    
    // Navigation
    dashboard: 'Dashboard',
    jobs: 'Jobs',
    profile: 'Profile',
    createJob: 'Post Job',
    logout: 'Logout',
    
    // User roles
    farmer: 'Farmer',
    driver: 'Driver',
    
    // Job related
    postJob: 'Post New Job',
    availableJobs: 'Available Jobs',
    myJobs: 'My Jobs',
    jobDetails: 'Job Details',
    location: 'Location',
    acres: 'Acres',
    budget: 'Budget',
    equipment: 'Equipment Required',
    
    // License
    uploadLicense: 'Upload License',
    licenseVerification: 'License Verification',
  },
  ta: {
    // Common - தமிழ்
    farmConnect: 'விவசாய இணைப்பு',
    welcome: 'வரவேற்கிறோம்',
    login: 'உள்நுழைய',
    register: 'பதிவு செய்ய',
    submit: 'சமர்ப்பிக்க',
    cancel: 'ரத்து செய்ய',
    save: 'சேமிக்க',
    edit: 'திருத்த',
    delete: 'அழிக்க',
    loading: 'ஏற்றுகிறது...',
    error: 'பிழை',
    success: 'வெற்றி',
    
    // Navigation
    dashboard: 'முக்கிய பக்கம்',
    jobs: 'வேலைகள்',
    profile: 'சுயவிவரம்',
    createJob: 'வேலை கொடுக்க',
    logout: 'வெளியேற',
    
    // User roles
    farmer: 'விவசாயி',
    driver: 'டிரைவர்',
    
    // Job related
    postJob: 'புதிய வேலை கொடுக்க',
    availableJobs: 'கிடைக்கும் வேலைகள்',
    myJobs: 'என் வேலைகள்',
    jobDetails: 'வேலை விவரங்கள்',
    location: 'இடம்',
    acres: 'ஏக்கர்',
    budget: 'பட்ஜெட்',
    equipment: 'தேவையான கருவிகள்',
    
    // License
    uploadLicense: 'லைசன்ஸ் பதிவேற்ற',
    licenseVerification: 'லைசன்ஸ் சரிபார்ப்பு',
    
    // Job creation - specific Tamil terms
    jobTitle: 'வேலையின் தலைப்பு',
    jobDescription: 'வேலை விளக்கம்',
    farmLocation: 'நிலத்தின் இடம்',
    totalAcres: 'மொத்த ஏக்கர்',
    cultivationType: 'சாகுபடி வகை',
    soilType: 'மண் வகை',
    cropType: 'பயிர் வகை',
    equipmentNeeded: 'தேவையான கருவிகள்',
    startDate: 'தொடங்கும் தேதி',
    endDate: 'முடியும் தேதி',
    minBudget: 'குறைந்த பட்ஜெட்',
    maxBudget: 'அதிக பட்ஜெட்',
    
    // Equipment in Tamil
    tractor: 'டிராக்டர்',
    plow: 'கலப்பை',
    harrow: 'குழைப்பான்',
    cultivator: 'உழவு கருவி',
    seeder: 'விதை இடும் கருவி',
    harvester: 'அறுவடை இயந்திரம்',
    thresher: 'கதிர் அடிக்கும் கருவி',
    
    // Cultivation types
    plowing: 'உழுதல்',
    harrowing: 'குழைத்தல்',
    seeding: 'விதைத்தல்',
    harvesting: 'அறுவடை',
    irrigation: 'நீர்ப்பாசனம்',
    
    // Soil types  
    clay: 'களிமண்',
    sandy: 'மணல் மண்',
    loamy: 'கலப்பு மண்',
    blackCotton: 'கருப்பு பஞ்சு மண்',
    redSoil: 'சிவப்பு மண்',
    
    // Form instructions
    fillAllDetails: 'அனைத்து விவரங்களையும் நிரப்பவும்',
    selectLocation: 'உங்கள் நிலத்தின் இடத்தை தேர்ந்தெடுக்கவும்',
    enterAcres: 'ஏக்கர் எண்ணிக்கையை உள்ளிடவும்',
    selectEquipment: 'தேவையான கருவிகளை தேர்ந்தெடுக்கவும்',
    setBudget: 'உங்கள் பட்ஜெட்டை நிர்ணயிக்கவும்',
    
    // Messages
    jobPostedSuccess: 'வேலை வெற்றிகரமாக போஸ்ட் செய்யப்பட்டது!',
    fillRequiredFields: 'தேவையான அனைத்து துறைகளையும் நிரப்பவும்',
    invalidLocation: 'சரியான இடத்தை உள்ளிடவும்',
    invalidAcres: 'சரியான ஏக்கர் எண்ணிக்கையை உள்ளிடவும்',
    
    // Help text
    locationHelp: 'உதாரணம்: கிராமம், தாலுகா, மாவட்டம், பின்கோடு',
    acresHelp: 'எத்தனை ஏக்கர் நிலத்தில் வேலை தேவை',
    budgetHelp: 'நீங்கள் கொடுக்க தயாரான தொகை',
    equipmentHelp: 'என்ன கருவிகள் தேவை என்பதை தேர்ந்தெடுக்கவும்',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('ta'); // Default to Tamil
  
  const t = (key) => {
    return translations[language][key] || translations.en[key] || key;
  };
  
  const switchLanguage = (lang) => {
    setLanguage(lang);
  };
  
  return (
    <LanguageContext.Provider value={{ language, setLanguage: switchLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};