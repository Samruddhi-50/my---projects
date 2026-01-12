import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { preference } = await request.json();

    if (!preference || !preference.trim()) {
      return NextResponse.json(
        { error: 'Preference is required' },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
    });

    const prompt = `You are a helpful product recommendation assistant. Based on the user's preference, provide 3-5 product recommendations with realistic product names and prices.

User Preference: "${preference}"

Return your response as a valid JSON array with this exact structure:
[
  {
    "name": "<product name>",
    "price": <price as number>,
    "category": "<category>",
    "description": "<2-3 sentence description>",
    "reason": "<why this matches their preference>"
  }
]

Return ONLY valid JSON, no other text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let recommendations;
    try {
      const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      recommendations = JSON.parse(cleanedText);
      
      if (!Array.isArray(recommendations) || recommendations.length === 0) {
        return NextResponse.json(
          { error: 'No suitable products found for your preference', recommendations: [] },
          { status: 200 }
        );
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', text);
      return NextResponse.json(
        { error: 'Could not generate recommendations. Please try a different search.' },
        { status: 200 }
      );
    }

    return NextResponse.json({
      recommendations: recommendations.slice(0, 5),
      query: preference,
      success: true
    });

  } catch (error) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json(
      { 
        error: 'AI service temporarily unavailable. Please try again.',
        success: false,
        recommendations: []
      },
      { status: 200 }
    );
  }
}
