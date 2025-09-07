import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { ImageResult, EnhancementStyle, GeneratedTextContent } from '../types';
import { fileToDataUrl } from '../utils/fileUtils';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getPromptForStyle = (style: EnhancementStyle, creativityLevel: number, bestViewSuggestion: string | null, enhanceResolution: boolean, customStyle?: string): string => {
  let creativityInstruction: string;
  if (creativityLevel < 25) {
      creativityInstruction = "Creativity: Low. Make only minor improvements to lighting, color, and sharpness. Do not add any new elements or change the background.";
  } else if (creativityLevel < 75) {
      creativityInstruction = "Creativity: Medium. Tastefully enhance the image. Complete the plating if needed, improve the background, and add one or two small, realistic garnishes that complement the dish.";
  } else {
      creativityInstruction = "Creativity: High. Maximum creative freedom. Completely reimagine the scene. Create a beautiful, new, stylized background. Add multiple artistic garnishes and props to create a magazine-quality photo.";
  }
  
  let styleInstruction: string;
  if (customStyle && customStyle.trim()) {
    styleInstruction = `Style: Custom. Follow this user-provided description: "${customStyle.trim()}"`;
  } else {
    const styleInstructions: Record<EnhancementStyle, string> = {
      'Vibrant & Bold': 'Style: Vibrant & Bold. Increase color saturation and create bright, crisp lighting.',
      'Soft & Natural': 'Style: Soft & Natural. Create soft, gentle lighting and true-to-life colors.',
      'Dramatic Lighting': 'Style: Dramatic Lighting. Use high contrast with deep shadows and bright highlights for a moody look.',
      'Cinematic': 'Style: Cinematic. Apply rich, deep tones with a slightly desaturated, wide-screen feel.',
      'Crisp & Clean': 'Style: Crisp & Clean. Use a bright, clean, or white background with sharp focus.',
      'Golden Hour': 'Style: Golden Hour. Bathe the dish in warm, late-afternoon light.'
    };
    styleInstruction = styleInstructions[style];
  }


  const framingInstruction = bestViewSuggestion 
    ? `Composition: "${bestViewSuggestion}". Crucially, the main food plate must be perfectly centered in the final image.` 
    : "Composition: The main food plate must be perfectly centered in the final image. Ensure the entire dish is visible and well-composed, expanding the frame if necessary.";

  const resolutionInstruction = enhanceResolution 
    ? "Resolution: Generate the final image at a high resolution with sharp details." 
    : "";

  const finalPrompt = [
    "You are an AI food photography editor. Edit the provided image based on these instructions:",
    framingInstruction,
    styleInstruction,
    creativityInstruction,
    resolutionInstruction
  ].filter(Boolean).join('\n');
  
  return finalPrompt;
};

export const findBestViewWithGemini = async (imageFile: File): Promise<string> => {
  let dataUrl: string;
  try {
    dataUrl = await fileToDataUrl(imageFile);
  } catch (e) {
    console.error("File processing error in findBestViewWithGemini:", e);
    throw new Error("Failed to read the image file. It might be corrupted or in an unsupported format.");
  }

  try {
    const base64Data = dataUrl.split(',')[1];
     if (!base64Data) {
      throw new Error('Internal error: Could not extract image data.');
    }

    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: imageFile.type,
      },
    };

    const textPart = {
      text: `As an expert food photographer, analyze this image. Describe the single best way to crop or frame it to make it most appealing for a restaurant menu. Consider composition (like rule of thirds), focus, and lighting. Explain your reasoning in one or two concise sentences. Your goal is to provide a clear, actionable instruction for re-framing the shot.`
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
    });

    const suggestion = response.text;
    if (!suggestion) {
      throw new Error("The AI couldn't generate a suggestion for this image. It might be unclear or not contain food.");
    }

    return suggestion;

  } catch (error) {
    console.error("Gemini API error in findBestViewWithGemini:", error);
     if (error instanceof Error) {
        if (error.message.toLowerCase().includes('network') || error.message.toLowerCase().includes('fetch')) {
            throw new Error("A network error occurred. Please check your internet connection and try again.");
        }
        throw new Error(`The AI service failed to analyze the image. Please try again later.`);
    }
    throw new Error("An unknown error occurred during image analysis.");
  }
};


export const enhanceImageWithGemini = async (imageFile: File, style: EnhancementStyle, creativityLevel: number, bestViewSuggestion: string | null, enhanceResolution: boolean, customStyle: string): Promise<ImageResult> => {
  let dataUrl: string;
  try {
    dataUrl = await fileToDataUrl(imageFile);
  } catch (e) {
    console.error("File processing error in enhanceImageWithGemini:", e);
    throw new Error("Failed to read the image file. It might be corrupted or in an unsupported format.");
  }
  
  try {
    const base64Data = dataUrl.split(',')[1];
    const prompt = getPromptForStyle(style, creativityLevel, bestViewSuggestion, enhanceResolution, customStyle);

    if (!base64Data) {
      throw new Error('Internal error: Could not extract image data.');
    }
    
    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: imageFile.type,
      },
    };

    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
            parts: [imagePart, textPart],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error('The AI service did not return a valid response. The image might have been flagged as unsafe. Please try a different image.');
    }

    const parts = response.candidates[0].content.parts;
    let enhancedImageUrl: string | null = null;
    let responseText: string | null = null;
    
    for (const part of parts) {
      if (part.inlineData) {
        const enhancedBase64 = part.inlineData.data;
        const mimeType = part.inlineData.mimeType;
        enhancedImageUrl = `data:${mimeType};base64,${enhancedBase64}`;
      } else if (part.text) {
        responseText = part.text;
      }
    }

    if (!enhancedImageUrl) {
      throw new Error("The AI service did not return an enhanced image. This can happen with certain images or styles. Please try again.");
    }

    return { imageUrl: enhancedImageUrl, text: responseText };
    
  } catch (error) {
    console.error("Gemini API error in enhanceImageWithGemini:", error);
    if (error instanceof Error) {
        if (error.message.toLowerCase().includes('network') || error.message.toLowerCase().includes('fetch')) {
            throw new Error("A network error occurred. Please check your internet connection and try again.");
        }
        throw new Error(`The AI service failed to enhance the image. Please try again later.`);
    }
    throw new Error("An unknown error occurred while enhancing the image.");
  }
};

export const generatePreviewWithGemini = async (imageFile: File, style: EnhancementStyle): Promise<string> => {
  let dataUrl: string;
  try {
    dataUrl = await fileToDataUrl(imageFile);
  } catch (e) {
    console.error("File processing error in generatePreviewWithGemini:", e);
    throw new Error("Failed to read the image file for preview.");
  }

  try {
    const base64Data = dataUrl.split(',')[1];
    if (!base64Data) {
      throw new Error('Internal error: Could not extract image data for preview.');
    }

    const prompt = `
      Task: Generate a small, low-resolution (approximately 256x256 pixels) preview of the provided food image.
      Style: ${style}. Apply this style subtly for a quick preview.
      Creativity: Low. Make only minor, quick adjustments. Do not add elements or change the background.
      Goal: Speed is the absolute priority. The output must be generated as fast as possible. The food must remain the central subject.
    `.trim();

    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: imageFile.type,
      },
    };

    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE], // Only need the image
      },
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error('The AI service did not return a valid preview.');
    }

    const part = response.candidates[0].content.parts.find(p => p.inlineData);

    if (!part || !part.inlineData) {
      throw new Error("The AI service did not return an image in the preview response.");
    }
    
    const enhancedBase64 = part.inlineData.data;
    const mimeType = part.inlineData.mimeType;
    return `data:${mimeType};base64,${enhancedBase64}`;

  } catch (error) {
    console.error("Gemini API error in generatePreviewWithGemini:", error);
    if (error instanceof Error && (error.message.toLowerCase().includes('network') || error.message.toLowerCase().includes('fetch'))) {
      throw new Error("A network error occurred while generating the preview.");
    }
    throw new Error("The AI service failed to generate the preview.");
  }
};

export const generateTextForImage = async (enhancedImageDataUrl: string): Promise<GeneratedTextContent> => {
  try {
    const [header, base64Data] = enhancedImageDataUrl.split(',');
    if (!base64Data) {
      throw new Error('Internal error: Could not extract image data from data URL.');
    }
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';

    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    };

    const textPart = {
      text: "You are an expert restaurant marketer. Analyze the food in this image and generate two pieces of content: a 'menuDescription' and a 'socialMediaCaption'. The menu description should be enticing, professional, and relatively short, focusing on ingredients and flavors. The social media caption should be engaging, use emojis, include 3-5 relevant hashtags, and have a friendly tone to attract customers on platforms like Instagram."
    };
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                menuDescription: { type: Type.STRING },
                socialMediaCaption: { type: Type.STRING },
            },
            required: ["menuDescription", "socialMediaCaption"],
        }
      }
    });

    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);

    if (!parsedJson.menuDescription || !parsedJson.socialMediaCaption) {
        throw new Error("AI response was missing required text fields.");
    }

    return parsedJson;

  } catch (error) {
    console.error("Gemini API error in generateTextForImage:", error);
    if (error instanceof Error) {
      if (error.message.toLowerCase().includes('network') || error.message.toLowerCase().includes('fetch')) {
        throw new Error("A network error occurred. Please check your internet connection and try again.");
      }
      if (error instanceof SyntaxError) { // Catches JSON.parse errors
        throw new Error("The AI returned an invalid response. Please try generating again.");
      }
      throw new Error(`The AI service failed to generate text. Please try again later.`);
    }
    throw new Error("An unknown error occurred while generating text content.");
  }
};
