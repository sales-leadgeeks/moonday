/** As many as `/api/chat` takes. */
export const MAX_CONTEXT_IMAGES = 2;

export type ImageAttachment = {
	id: string;
	name: string;
	mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';
	dataUrl: string;
};

export type VideoAttachment = {
	id: string;
	name: string;
	mediaType: 'video/mp4' | 'video/webm' | 'video/quicktime';
	dataUrl: string;
};

export type UrlContext = {
	url: string;
	title: string;
	content: string;
};
