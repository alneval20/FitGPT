import OpenAI from 'openai';
import { AIAnalysisResult, Language } from '../types';

const openai = new OpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY || '',
});

const SYSTEM_PROMPT_TR = `Sen bir besin analizi uzmanısın. Kullanıcıdan bir yemek fotoğrafı aldığında, fotoğraftaki yiyecekleri analiz edip şu bilgileri JSON formatında döndür:

{
  "calories": number, // Toplam kalori (kcal)
  "protein": number, // Toplam protein (gram)
  "foods": [
    {
      "name": string, // Yiyeceğin adı
      "calories": number, // Kalori
      "protein": number, // Protein (gram)
      "portion": string // Porsiyon miktarı (opsiyonel)
    }
  ]
}

Sadece JSON döndür, başka bir şey yazma.`;

const SYSTEM_PROMPT_EN = `You are a food analysis expert. When you receive a food photo from the user, analyze the foods in the photo and return the following information in JSON format:

{
  "calories": number, // Total calories (kcal)
  "protein": number, // Total protein (grams)
  "foods": [
    {
      "name": string, // Name of the food
      "calories": number, // Calories
      "protein": number, // Protein (grams)
      "portion": string // Portion amount (optional)
    }
  ]
}

Return only JSON, nothing else.`;

export async function analyzeFoodImage(
  base64Image: string,
  language: Language
): Promise<AIAnalysisResult> {
  const systemPrompt = language === 'tr' ? SYSTEM_PROMPT_TR : SYSTEM_PROMPT_EN;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
                detail: 'low',
              },
            },
          ],
        },
      ],
      max_tokens: 500,
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    const cleanedContent = content.replace(/```json\n?|```\n?/g, '').trim();
    const result = JSON.parse(cleanedContent) as AIAnalysisResult;

    return {
      calories: result.calories || 0,
      protein: result.protein || 0,
      foods: result.foods || [],
    };
  } catch (error) {
    console.error('OpenAI analysis error:', error);
    throw new Error('Failed to analyze food image');
  }
}

export async function getNutritionAdvice(
  currentIntake: { calories: number; protein: number },
  userGoals: { targetCalories: number; targetProtein: number },
  language: Language
): Promise<string> {
  const promptTR = `Şu anki alım: ${currentIntake.calories} kcal, ${currentIntake.protein}g protein.
Hedef: ${userGoals.targetCalories} kcal, ${userGoals.targetProtein}g protein.
Kullanıcıya kısa ve motive edici bir şekilde nasıl beslenmesi gerektiği hakkında tavsiye ver.`;

  const promptEN = `Current intake: ${currentIntake.calories} kcal, ${currentIntake.protein}g protein.
Target: ${userGoals.targetCalories} kcal, ${userGoals.targetProtein}g protein.
Give the user a short and motivating advice about how they should eat.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            language === 'tr'
              ? 'Sen yardımsever bir beslenme danışmanısın.'
              : 'You are a helpful nutrition advisor.',
        },
        {
          role: 'user',
          content: language === 'tr' ? promptTR : promptEN,
        },
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('OpenAI advice error:', error);
    return '';
  }
}
