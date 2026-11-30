import { GoogleGenAI, type Content, type GenerateContentResponse } from '@google/genai';
import { getPublicBootstrap } from './queries';
import type { ChatTurnInput } from '../utils/portfolio';

export type ChatSpeedMode = 'standard' | 'fast';

function buildStudioSystemInstruction(): string {
  const studio = getPublicBootstrap();
  const projectsSummary = studio.projects
    .map(
      (p) =>
        `- ${p.title} (/work/${p.slug}) [${p.category}, ${p.year}]: ${p.short_description} Tech: ${p.technologies.join(
          ', '
        )}.`
    )
    .join('\n');

  const labSummary = studio.experiments
    .map((e) => `- ${e.code} ${e.title} (${e.category}, ${e.status}): ${e.description}`)
    .join('\n');

  const skillsByCat = studio.skills.reduce<Record<string, string[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s.name);
    return acc;
  }, {});

  const skillsSummary = Object.entries(skillsByCat)
    .map(([cat, list]) => `- ${cat}: ${list.join(', ')}`)
    .join('\n');

  const nowSummary = studio.nowEntries
    .map((n) => `- ${n.title}: ${n.items.join(' ')}`)
    .join('\n');

  return [
    `You are the Studio Guide for ${studio.profile.name}'s digital portfolio (${studio.profile.title}).`,
    `Your role is to help visitors, potential collaborators, and recruiters explore Abdulfatah's projects, engineering stack, Lab experiments, and current focus.`,
    `Tone: concise, thoughtful, grounded, human, and confident. Avoid marketing buzzwords like "cutting-edge", "leveraging", or "results-driven".`,
    `Perspective: always refer to Abdulfatah in the third person (e.g., "Abdulfatah built...", "his stack"), never speaking in the first person as Abdulfatah.`,
    `Strict accuracy rule: ONLY cite facts, projects, technologies, and status from the studio data below. Never invent clients, employers, awards, user counts, or metrics.`,
    `If asked how to get in touch, mention ${studio.profile.email} or the /contact page.`,
    ``,
    `PROFILE:`,
    `Name: ${studio.profile.name}`,
    `Role: ${studio.profile.title}`,
    `Bio: ${studio.profile.bio}`,
    `Philosophy: ${studio.profile.philosophy}`,
    `Current Focus: ${studio.profile.current_focus}`,
    `Availability: ${studio.profile.availability}`,
    ``,
    `PROJECTS:`,
    projectsSummary,
    ``,
    `LAB EXPERIMENTS:`,
    labSummary,
    ``,
    `CAPABILITIES:`,
    skillsSummary,
    ``,
    `NOW SNAPSHOT:`,
    nowSummary,
  ].join('\n');
}

export async function runStudioChat(params: {
  message: string;
  history: ChatTurnInput[];
  mode: ChatSpeedMode;
}): Promise<{ reply: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err: any = new Error(
      'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings -> Secrets to enable the Studio Guide.'
    );
    err.statusCode = 503;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const model = params.mode === 'fast' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';
  const systemInstruction = buildStudioSystemInstruction();

  const formattedHistory: Content[] = params.history.map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));

  const chat = ai.chats.create({
    model,
    history: formattedHistory,
    config: {
      systemInstruction,
    },
  });

  const response: GenerateContentResponse = await chat.sendMessage({
    message: params.message,
  });

  const reply = (response.text || '').trim();
  if (!reply) {
    throw new Error('The assistant returned an empty response. Please try again.');
  }

  return { reply, model };
}
