import { sharingTexts } from '$lib/i18n/sharing-page';
import { apiJson, describeError } from '$lib/api/client';
import { pictureOf, readFile } from './photo';
import { MAX_CONTEXT_IMAGES } from '$lib/types/multimodal';
import type { ImageAttachment, UrlContext, VideoAttachment } from '$lib/types/multimodal';

// Limits mirror the `/api/chat` request schema (images ≤ 2, video ≤ 1) with
// headroom for base64 growth under its `dataUrl` caps.
export const CONTEXT_IMAGE_TYPES: readonly ImageAttachment['mediaType'][] = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'image/gif'
];
export const CONTEXT_VIDEO_TYPES: readonly VideoAttachment['mediaType'][] = [
	'video/mp4',
	'video/webm',
	'video/quicktime'
];
export const MAX_CONTEXT_IMAGE_BYTES = 3 * 1024 * 1024;
/** What a phone takes is larger, and becomes smaller here before it goes anywhere (`photo.ts`). */
const MAX_PHOTO_BYTES = 40 * 1024 * 1024;
export const MAX_CONTEXT_VIDEO_BYTES = 6 * 1024 * 1024;

function isImageType(type: string): type is ImageAttachment['mediaType'] {
	return (CONTEXT_IMAGE_TYPES as readonly string[]).includes(type);
}

function isVideoType(type: string): type is VideoAttachment['mediaType'] {
	return (CONTEXT_VIDEO_TYPES as readonly string[]).includes(type);
}

interface ContextAttachmentOptions {
	/** Accept video files (one at a time; replaces any images). Default true. */
	allowVideo?: boolean;
}

/**
 * Transient image / video / link-preview context for the next chat reply.
 * Nothing here is persisted; the state lives as long as whoever holds it. Uses `$state`, so call it during component initialisation.
 */
export function createContextAttachments({ allowVideo = true }: ContextAttachmentOptions = {}) {
	let images = $state<ImageAttachment[]>([]);
	let videos = $state<VideoAttachment[]>([]);
	let preview = $state<UrlContext | null>(null);
	let error = $state<string | null>(null);
	let isPreviewing = $state(false);
	/** A large photo takes a moment to become smaller, and must not be left behind. */
	let isReading = $state(false);

	async function addFile(file: File) {
		const image = isImageType(file.type);
		const video = allowVideo && isVideoType(file.type);
		if (!image && !video) {
			error = allowVideo ? sharingTexts.sharing.wrongFile : sharingTexts.sharing.wrongImage;
			return;
		}
		const isDrawnAgain = file.type !== 'image/gif';
		if (image && file.size > (isDrawnAgain ? MAX_PHOTO_BYTES : MAX_CONTEXT_IMAGE_BYTES)) {
			error = sharingTexts.sharing.imageTooLarge;
			return;
		}
		if (video && file.size > MAX_CONTEXT_VIDEO_BYTES) {
			error = sharingTexts.sharing.videoTooLarge;
			return;
		}
		const named = { id: crypto.randomUUID(), name: file.name };
		if (video) {
			images = [];
			videos = [
				{
					...named,
					mediaType: file.type as VideoAttachment['mediaType'],
					dataUrl: await readFile(file)
				}
			];
			return;
		}
		try {
			const picture = { ...named, ...(await pictureOf(file)) };
			// In a message three bytes are written as four letters.
			if (picture.dataUrl.length > (MAX_CONTEXT_IMAGE_BYTES * 4) / 3 + 100) {
				error = sharingTexts.sharing.imageTooLarge;
				return;
			}
			videos = [];
			if (images.length === MAX_CONTEXT_IMAGES)
				error = sharingTexts.sharing.tooManyImages(MAX_CONTEXT_IMAGES);
			images = [...images, picture].slice(0, MAX_CONTEXT_IMAGES);
		} catch {
			// It calls itself a picture, and the browser cannot read it.
			error = sharingTexts.sharing.wrongImage;
		}
	}

	/** `onchange` handler for a file input; resets the input so the same file can be re-picked. */
	async function handleFileInput(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		error = null;
		const files = Array.from(input.files || []);
		input.value = '';
		isReading = true;
		try {
			for (const file of files) await addFile(file);
		} finally {
			isReading = false;
		}
	}

	async function fetchPreview(url: string): Promise<boolean> {
		if (!url.trim()) return false;
		isPreviewing = true;
		error = null;
		try {
			const data = await apiJson<{ preview: UrlContext }>('/api/context-preview', {
				method: 'POST',
				body: { url, confirmed: true }
			});
			preview = data.preview;
			return true;
		} catch (err) {
			error = describeError(err, sharingTexts.sharing.linkUnreachable);
			return false;
		} finally {
			isPreviewing = false;
		}
	}

	return {
		get images() {
			return images;
		},
		get videos() {
			return videos;
		},
		get preview() {
			return preview;
		},
		get isReading() {
			return isReading;
		},
		get error() {
			return error;
		},
		get isPreviewing() {
			return isPreviewing;
		},
		get hasAny() {
			return images.length > 0 || videos.length > 0 || preview !== null;
		},
		handleFileInput,
		fetchPreview,
		removeImage(id: string) {
			images = images.filter((image) => image.id !== id);
		},
		removeVideo(id: string) {
			videos = videos.filter((video) => video.id !== id);
		},
		removePreview() {
			preview = null;
		},
		clear() {
			images = [];
			videos = [];
			preview = null;
			error = null;
		}
	};
}

export type ContextAttachments = ReturnType<typeof createContextAttachments>;
