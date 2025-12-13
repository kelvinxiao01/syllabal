export interface AppConfig {
  pageTitle: string;
  pageDescription: string;
  companyName: string;
  supportsChatInput: boolean;
  supportsVideoInput: boolean;
  supportsScreenShare: boolean;
  startButtonText: string;
}

export const APP_CONFIG: AppConfig = {
  companyName: "Syllabal",
  pageTitle: "Syllabal App - Practice Languages",
  pageDescription: "AI-powered conversation practice for language learning",
  supportsChatInput: false,
  supportsVideoInput: true,
  supportsScreenShare: false,
  startButtonText: "Start Session",
};
