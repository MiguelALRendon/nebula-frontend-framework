<script lang="ts">
import type { MentionOption } from '../utils/mentions'

export interface ThreadAttachment {
  id: string | number
  name: string
  size?: number
}
export interface ThreadComment {
  id: string | number
  author: string
  at: Date | string
  body: string
  parentId?: string | number
  attachments?: ThreadAttachment[]
}
export type { MentionOption }
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaFileUpload, { type UploadFile } from './NebulaFileUpload.vue'
import CommentComposer from './internal/CommentComposer.vue'
import CommentItem, { type CommentView } from './internal/CommentItem.vue'
import { useI18n } from '../utils/i18n'
import { splitMentions, toMentionMap } from '../utils/mentions'
import { formatSize } from '../utils/region'
import { stamp } from '../utils/stamp'

type CommentId = string | number

const props = withDefaults(
  defineProps<{
    comments: ThreadComment[]
    attachments?: boolean
    pendingAttachments?: UploadFile[]
    mentions?: MentionOption[]
    mentionOptions?: MentionOption[]
    modelValue?: string
    replyDraft?: string
    replyingTo?: CommentId
    maxLength?: number
    region?: string
  }>(),
  {
    attachments: true,
    pendingAttachments: () => [],
    mentions: () => [],
    mentionOptions: () => [],
    modelValue: undefined,
    replyDraft: undefined,
    replyingTo: undefined,
  },
)
const emit = defineEmits<{
  submit: [text: string, attachmentIds: string[]]
  reply: [parentId: CommentId, text: string]
  attach: [file: File]
  'remove-attachment': [id: string]
  'retry-attachment': [id: string]
  'cancel-attachment': [id: string]
  'mention-query': [text: string]
  'update:modelValue': [value: string]
  'update:replyDraft': [value: string]
  'update:replyingTo': [id: CommentId | undefined]
}>()

const i18n = useI18n()
const root = ref<HTMLElement | null>(null)
const draft = ref(props.modelValue ?? '')
const replyText = ref(props.replyDraft ?? '')
const replying = ref<CommentId | undefined>(props.replyingTo)
const announcement = ref('')
let sentDraft: string | undefined
let sentReply: string | undefined

watch(
  () => props.modelValue,
  (value) => {
    sentDraft = undefined
    draft.value = value ?? ''
  },
)
watch(
  () => props.replyDraft,
  (value) => {
    sentReply = undefined
    replyText.value = value ?? ''
  },
)
watch(
  () => props.replyingTo,
  (value) => {
    replying.value = value
  },
)

function setDraft(value: string): void {
  sentDraft = undefined
  draft.value = value
  emit('update:modelValue', value)
}
function setReplyDraft(value: string): void {
  sentReply = undefined
  replyText.value = value
  emit('update:replyDraft', value)
}
function setReplying(id: CommentId | undefined): void {
  sentReply = undefined
  replying.value = id
  emit('update:replyingTo', id)
}

const valid = (list: unknown): ThreadComment[] =>
  (Array.isArray(list) ? list : []).filter((comment): comment is ThreadComment => typeof comment === 'object' && comment !== null)

const known = computed(() => toMentionMap(props.mentions))

const tree = computed(() => {
  const list = valid(props.comments)
  const byId = new Map<CommentId, ThreadComment>()
  for (const comment of list) if (!byId.has(comment.id)) byId.set(comment.id, comment)
  const rootOf = (comment: ThreadComment): ThreadComment => {
    const seen = new Set<ThreadComment>([comment])
    let current = comment
    for (let parent = byId.get(current.parentId as CommentId); parent; parent = byId.get(current.parentId as CommentId)) {
      if (seen.has(parent)) return comment
      seen.add(parent)
      current = parent
    }
    return current
  }
  const present = (comment: ThreadComment): CommentView => ({
    comment,
    author: typeof comment.author === 'string' && comment.author.trim() !== '' ? comment.author : undefined,
    stamp: stamp(comment.at, props.region),
    parts: splitMentions(comment.body, known.value),
    files: (Array.isArray(comment.attachments) ? comment.attachments : [])
      .filter((file) => typeof file === 'object' && file !== null)
      .map((file) => ({
        name: file.name,
        size: typeof file.size === 'number' && Number.isFinite(file.size) ? formatSize(file.size, { region: props.region }) : undefined,
      })),
  })
  const children = new Map<ThreadComment, ThreadComment[]>()
  const roots: ThreadComment[] = []
  for (const comment of list) {
    const top = rootOf(comment)
    if (top === comment) roots.push(comment)
    else children.set(top, [...(children.get(top) ?? []), comment])
  }
  return roots.map((comment) => ({ ...present(comment), replies: (children.get(comment) ?? []).map(present) }))
})

watch(
  () => props.comments,
  async (list, before) => {
    const seen = new Set(valid(before).map((comment) => comment.id))
    const fresh = valid(list).filter((comment) => !seen.has(comment.id))
    announcement.value = ''
    if (fresh.length === 0) return
    const author = fresh[fresh.length - 1].author
    await nextTick()
    announcement.value = i18n.t('nebula.comments.announce', {
      author: typeof author === 'string' && author.trim() !== '' ? author : i18n.t('nebula.comments.noAuthor'),
    })
  },
)

const attachmentIds = computed(() => props.pendingAttachments.filter((file) => file.status === 'completado').map((file) => file.id))

function send(): void {
  const text = draft.value.trim()
  if (text === '' || text === sentDraft) return
  sentDraft = text
  emit('submit', text, attachmentIds.value)
}

function sendReply(id: CommentId): void {
  const text = replyText.value.trim()
  const key = `${String(id)}:${text}`
  if (text === '' || key === sentReply) return
  sentReply = key
  emit('reply', id, text)
}

async function closeReply(id: CommentId): Promise<void> {
  setReplying(undefined)
  await nextTick()
  const buttons = [...(root.value?.querySelectorAll<HTMLElement>('[data-reply]') ?? [])]
  buttons.find((button) => button.dataset.reply === String(id))?.focus()
}
</script>

<template>
  <section ref="root" class="thread" :aria-label="i18n.t('nebula.comments.label')">
    <div class="sr-only" aria-live="polite" aria-atomic="true">{{ announcement }}</div>
    <ul v-if="tree.length" class="comments">
      <li v-for="view in tree" :key="view.comment.id" class="comment">
        <CommentItem
          :view="view"
          :replying="replying === view.comment.id"
          :reply-text="replyText"
          :options="mentionOptions"
          :show-files="attachments"
          :max-length="maxLength"
          @open="setReplying(view.comment.id)"
          @close="closeReply(view.comment.id)"
          @send="sendReply(view.comment.id)"
          @update:reply-text="setReplyDraft"
          @mention-query="emit('mention-query', $event)"
        />
        <ul
          v-if="view.replies.length"
          class="replies"
          :aria-label="i18n.t('nebula.comments.replies', { author: view.author ?? i18n.t('nebula.comments.noAuthor') })"
        >
          <li v-for="reply in view.replies" :key="reply.comment.id" class="comment">
            <CommentItem
              :view="reply"
              :replying="replying === reply.comment.id"
              :reply-text="replyText"
              :options="mentionOptions"
              :show-files="attachments"
              :max-length="maxLength"
              @open="setReplying(reply.comment.id)"
              @close="closeReply(reply.comment.id)"
              @send="sendReply(reply.comment.id)"
              @update:reply-text="setReplyDraft"
              @mention-query="emit('mention-query', $event)"
            />
          </li>
        </ul>
      </li>
    </ul>
    <p v-else class="empty">{{ i18n.t('nebula.comments.empty') }}</p>
    <div class="new">
      <CommentComposer
        :model-value="draft"
        :label="i18n.t('nebula.comments.newLabel')"
        :options="mentionOptions"
        :max-length="maxLength"
        @update:model-value="setDraft"
        @mention-query="emit('mention-query', $event)"
        @submit="send"
      />
      <NebulaFileUpload
        v-if="attachments"
        :files="pendingAttachments"
        :label="i18n.t('nebula.comments.attach')"
        @select="(files) => files.forEach((file) => emit('attach', file))"
        @remove="emit('remove-attachment', $event)"
        @retry="emit('retry-attachment', $event)"
        @cancel="emit('cancel-attachment', $event)"
      />
      <div class="actions">
        <NebulaButton icon="send" @click="send">{{ i18n.t('nebula.comments.send') }}</NebulaButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.thread {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  min-width: 0;
  color: var(--text);
}
.comments,
.replies {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  margin: 0;
  padding: 0;
  list-style: none;
}
.comments {
  gap: var(--sp-5);
}
.comment {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.replies {
  padding-inline-start: var(--sp-6);
}
.new {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}
.empty {
  margin: 0;
  color: var(--text-2);
}
</style>
