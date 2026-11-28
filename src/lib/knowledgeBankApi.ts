import { supabase } from './supabase';
import type { KbPrompt, KbPromptInput, KbPromptVersion } from '../types';

export async function fetchPrompts(): Promise<KbPrompt[]> {
  const { data, error } = await supabase
    .from('kb_prompts')
    .select('*')
    .order('is_favorite', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as KbPrompt[];
}

export async function createPrompt(input: KbPromptInput): Promise<KbPrompt> {
  const { data: userRes, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userRes.user) throw new Error('Please sign in to save prompts.');

  const payload = {
    user_id: userRes.user.id,
    title: input.title.trim(),
    prompt_text: input.prompt_text.trim(),
    ai_tool: input.ai_tool,
    category: input.category.trim() || 'General',
    tags: input.tags.map((t) => t.trim()).filter(Boolean),
    outcome_notes: input.outcome_notes.trim(),
    is_favorite: Boolean(input.is_favorite),
  };

  const { data, error } = await supabase
    .from('kb_prompts')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw error;
  const created = data as KbPrompt;

  // Record initial v1 snapshot
  await supabase.from('kb_prompt_versions').insert({
    prompt_id: created.id,
    user_id: userRes.user.id,
    version_number: 1,
    title: created.title,
    prompt_text: created.prompt_text,
    outcome_notes: created.outcome_notes,
    change_note: 'Initial version',
  });

  return created;
}

export async function updatePrompt(
  id: number,
  input: KbPromptInput,
  previous: KbPrompt,
  changeNote = ''
): Promise<KbPrompt> {
  const { data: userRes, error: userErr } = await supabase.auth.getUser();
  if (userErr || !userRes.user) throw new Error('Please sign in to update prompts.');

  const nextTitle = input.title.trim();
  const nextPromptText = input.prompt_text.trim();
  const nextOutcome = input.outcome_notes.trim();

  const { data, error } = await supabase
    .from('kb_prompts')
    .update({
      title: nextTitle,
      prompt_text: nextPromptText,
      ai_tool: input.ai_tool,
      category: input.category.trim() || 'General',
      tags: input.tags.map((t) => t.trim()).filter(Boolean),
      outcome_notes: nextOutcome,
      is_favorite: input.is_favorite ?? previous.is_favorite,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  const updated = data as KbPrompt;

  const contentChanged =
    previous.title !== nextTitle ||
    previous.prompt_text !== nextPromptText ||
    previous.outcome_notes !== nextOutcome;

  if (contentChanged) {
    const { data: latest } = await supabase
      .from('kb_prompt_versions')
      .select('version_number')
      .eq('prompt_id', id)
      .order('version_number', { ascending: false })
      .limit(1);

    const nextVersionNumber = ((latest?.[0]?.version_number as number | undefined) ?? 0) + 1;

    await supabase.from('kb_prompt_versions').insert({
      prompt_id: id,
      user_id: userRes.user.id,
      version_number: nextVersionNumber,
      title: updated.title,
      prompt_text: updated.prompt_text,
      outcome_notes: updated.outcome_notes,
      change_note: changeNote.trim() || 'Updated prompt',
    });
  }

  return updated;
}

export async function deletePrompt(id: number): Promise<void> {
  const { error } = await supabase.from('kb_prompts').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleFavoritePrompt(id: number, isFavorite: boolean): Promise<KbPrompt> {
  const { data, error } = await supabase
    .from('kb_prompts')
    .update({ is_favorite: isFavorite })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as KbPrompt;
}

export async function recordPromptUse(id: number, currentCount: number): Promise<KbPrompt> {
  const { data, error } = await supabase
    .from('kb_prompts')
    .update({
      use_count: currentCount + 1,
      last_used_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as KbPrompt;
}

export async function fetchPromptVersions(promptId: number): Promise<KbPromptVersion[]> {
  const { data, error } = await supabase
    .from('kb_prompt_versions')
    .select('*')
    .eq('prompt_id', promptId)
    .order('version_number', { ascending: false });

  if (error) throw error;
  return (data ?? []) as KbPromptVersion[];
}

export async function restorePromptVersion(
  prompt: KbPrompt,
  version: KbPromptVersion
): Promise<KbPrompt> {
  return updatePrompt(
    prompt.id,
    {
      title: version.title,
      prompt_text: version.prompt_text,
      ai_tool: prompt.ai_tool,
      category: prompt.category,
      tags: prompt.tags,
      outcome_notes: version.outcome_notes,
      is_favorite: prompt.is_favorite,
    },
    prompt,
    `Restored from v${version.version_number}`
  );
}
