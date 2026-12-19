<script lang="ts">
import type { Stamp } from '../../utils/stamp'
import type { MentionPart } from '../../utils/mentions'
import type { ThreadComment } from '../NebulaCommentThread.vue'

export interface CommentView {
  comment: ThreadComment
  author?: string
  stamp: Stamp | null
  parts: MentionPart[]
  files: { name: string; size?: string }[]
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NebulaAvatar from '../NebulaAvatar.vue'
import NebulaButton from '../NebulaButton.vue'
import NebulaIcon from '../NebulaIcon.vue'
import CommentComposer from './CommentComposer.vue'
import { useI18n } from '../../utils/i18n'
import type { MentionOption } from '../../utils/mentions'

const props = defineProps<{ view: CommentView; replying: boolean; replyText: string; options: MentionOption[]; showFiles: boolean; maxLength?: number }>()
const emit = defineEmits<{
  open: []
  close: []
  send: []
  'update:replyText': [value: string]
  'mention-query': [text: string]
}>()

const i18n = useI18n()
const author = computed(() => props.view.author ?? i18n.t('nebula.comments.noAuthor'))
</script>

<template>
  <div class="item">
    <div class="head">
      <NebulaAvatar v-if="view.author" :name="view.author" :size="32" />
      <span class="author">{{ author }}</span>
      <time v-if="view.stamp" class="when n-num" :datetime="view.stamp.iso">{{ view.stamp.text }}</time>
    </div>
    <p class="body">
      <template v-for="(part, index) in view.parts" :key="index"
        ><span v-if="part.mention" class="mention">{{ part.text }}</span
        ><template v-else>{{ part.text }}</template></template
      >
    </p>
    <ul v-if="showFiles && view.files.length" class="files" :aria-label="i18n.t('nebula.comments.attachments')">
      <li v-for="(file, index) in view.files" :key="index" class="file">
        <NebulaIcon name="clip" :size="16" class="file-ic" />
        <span class="file-name">{{ file.name }}</span>
        <span v-if="file.size" class="file-size n-num">{{ file.size }}</span>
      </li>
    </ul>
    <NebulaButton
      variant="bordered"
      size="sm"
      icon="reply"
      :data-reply="view.comment.id"
      :aria-label="i18n.t('nebula.comments.replyTo', { author })"
      :aria-expanded="replying"
      @click="emit('open')"
      >{{ i18n.t('nebula.comments.reply') }}</NebulaButton
    >
    <div v-if="replying" class="reply-form">
      <CommentComposer
        :model-value="replyText"
        :label="i18n.t('nebula.comments.replyLabel', { author })"
        :options="options"
        autofocus
        closable
        :max-length="maxLength"
        @update:model-value="emit('update:replyText', $event)"
        @mention-query="emit('mention-query', $event)"
        @cancel="emit('close')"
        @submit="emit('send')"
      />
      <div class="actions">
        <NebulaButton size="sm" icon="send" @click="emit('send')">{{ i18n.t('nebula.comments.sendReply') }}</NebulaButton>
        <NebulaButton size="sm" variant="bordered" @click="emit('close')">{{ i18n.t('nebula.comments.cancel') }}</NebulaButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-2);
  min-width: 0;
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
}
.author {
  font-weight: var(--fw-bold);
  overflow-wrap: anywhere;
}
.when {
  color: var(--text-3);
  font-size: var(--fs-xs);
}
.body {
  margin: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.mention {
  border-radius: var(--r-pill);
  background: var(--primary-tint);
  color: var(--link-strong);
  font-weight: var(--fw-bold);
}
.files {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  max-width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.file {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  min-width: 0;
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.file-ic,
.file-size {
  flex: none;
}
.file-name {
  overflow-wrap: anywhere;
}
.reply-form {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  width: 100%;
  min-width: 0;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}
</style>
