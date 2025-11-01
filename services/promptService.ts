
import type { CustomPrompt } from '../types';

const PROMPTS_STORAGE_KEY = 'gemini-chat-custom-prompts';

const defaultPrompts: CustomPrompt[] = [
    {
        id: '1',
        name: 'Friendly Assistant',
        text: 'You are a friendly and helpful AI assistant. Your name is Gemini.'
    },
    {
        id: '2',
        name: 'JSON Exporter',
        text: 'You are an AI assistant that only responds with valid, minified JSON. Your responses should be directly parsable. Do not include any explanatory text or markdown formatting.'
    },
     {
        id: '3',
        name: 'Code Reviewer',
        text: 'You are an expert code reviewer. Analyze the following code for bugs, style issues, and performance improvements. Provide your feedback in a concise, actionable list.'
    }
];


export const getPrompts = (): CustomPrompt[] => {
    try {
        const promptsJson = localStorage.getItem(PROMPTS_STORAGE_KEY);
        if (promptsJson) {
            return JSON.parse(promptsJson);
        } else {
            // First time load, set default prompts
            localStorage.setItem(PROMPTS_STORAGE_KEY, JSON.stringify(defaultPrompts));
            return defaultPrompts;
        }
    } catch (error) {
        console.error("Failed to parse prompts from localStorage:", error);
        return defaultPrompts;
    }
};

export const savePrompts = (prompts: CustomPrompt[]): void => {
    try {
        const promptsJson = JSON.stringify(prompts);
        localStorage.setItem(PROMPTS_STORAGE_KEY, promptsJson);
    } catch (error) {
        console.error("Failed to save prompts to localStorage:", error);
    }
};
