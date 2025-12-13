export interface AppConfig {
  pageTitle: string;
  pageDescription: string;
  companyName: string;

  // Feature flags
  supportsChatInput: boolean;
  supportsVideoInput: boolean;
  supportsScreenShare: boolean;

  // Branding
  logo?: string;
  startButtonText: string;
  accent?: string;
  logoDark?: string;
  accentDark?: string;
}

export const APP_CONFIG_DEFAULTS: AppConfig = {
  companyName: 'Syllabal',
  pageTitle: 'Syllabal Voice Agent',
  pageDescription: 'A voice AI agent powered by LiveKit and Anam',

  supportsChatInput: false,
  supportsVideoInput: true,
  supportsScreenShare: false,

  accent: '#002cf2',
  accentDark: '#1fd5f9',
  startButtonText: 'Start conversation',
};

export const APP_CONFIG_TEST: AppConfig = {
  companyName: 'Syllabal Test',
  pageTitle: 'Syllabal Test Agent',
  pageDescription: 'Audio-only voice agent testing (no avatar)',

  supportsChatInput: false,
  supportsVideoInput: false,
  supportsScreenShare: false,

  accent: '#10b981',
  accentDark: '#34d399',
  startButtonText: 'Start test conversation',
};
