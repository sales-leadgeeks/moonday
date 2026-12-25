import type { ImageAttachment } from '$lib/types/multimodal';

/** AI services make a picture smaller than this anyway. */
const LONGEST_SIDE = 2048;

export const readFile = (file: Blob) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});

/**
 * What can be seen in a picture, and nothing else. A photo also says where and when it was taken and with which phone, and
 * none of that belongs in a message to an AI service. So it is drawn once more. A GIF would stand still, and phones write
 * nothing like it into one; the privacy page says that it goes as it is.
 */
export async function pictureOf(
	file: File
): Promise<Pick<ImageAttachment, 'dataUrl' | 'mediaType'>> {
	if (file.type === 'image/gif') return { dataUrl: await readFile(file), mediaType: 'image/gif' };
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	const context = canvas.getContext('2d')!;
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();
	const drawn = canvas.toDataURL(file.type, 0.9);
	// A screenshot stays sharp as a PNG, but a photo can become many times as large.
	const dataUrl = drawn.length > MAX_LETTERS ? asPhoto() : drawn;
	function asPhoto() {
		// Nothing shines through a JPEG, and what would becomes black.
		context.globalCompositeOperation = 'destination-over';
		context.fillStyle = '#fff';
		context.fillRect(0, 0, canvas.width, canvas.height);
		return canvas.toDataURL('image/jpeg', 0.9);
	}
	// Not every browser can write every type.
	const mediaType = dataUrl.slice('data:'.length, dataUrl.indexOf(';'));
	return { dataUrl, mediaType: mediaType as ImageAttachment['mediaType'] };
}

/** Three megabytes, the way they are written down in a message. */
const MAX_LETTERS = 4 * 1024 * 1024;
