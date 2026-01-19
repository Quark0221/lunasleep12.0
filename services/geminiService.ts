
import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing from process.env.API_KEY");
  }
  return new GoogleGenAI({ apiKey });
};

export const getBedtimeStory = async (theme: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `编写一个舒缓的、约300字的睡前故事，重点是放松和宁静。主题：${theme}。以建议做三次深呼吸结束故事。请用中文书写。`,
    config: {
      temperature: 0.8,
    }
  });
  return response.text;
};

export const transcribeSleepTalk = async (base64Audio: string, mimeType: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Audio
          }
        },
        { text: "你是一位专门分析人类梦呓的专家。请转录这段录音。即使声音模糊，也请结合常识推断可能的词汇。如果是纯粹的呼吸声或白噪音，请回答'未检测到清晰语音'。输出只需包含转录文字，用中文。" }
      ]
    }
  });
  return response.text;
};

export const reconstructDream = async (description: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `根据这段梦话描述，创作一幅梦幻的插画： "${description}"。艺术风格必须是温暖、柔和的手绘铅笔素描结合水彩，色调以深蓝、浅紫和粉红为主。` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
