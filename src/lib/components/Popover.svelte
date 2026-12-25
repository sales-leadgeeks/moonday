<script lang="ts">
	import { tick, type Snippet } from 'svelte';

	/**
	 * A menu next to the button that opens it. Works the way menus do on a keyboard: the first item gets the
	 * focus, the arrows, Home and End move it, and Escape brings it back to the button.
	 *
	 * It is drawn above everything, so nothing around the button can cover it or cut it off.
	 */
	let {
		open = $bindable(false),
		children,
		trigger,
		placement = 'bottom-start',
		side = 'top'
	}: {
		open?: boolean;
		children: Snippet;
		trigger: Snippet<
			[
				{
					onclick: () => void;
					'aria-haspopup': 'menu';
					'aria-expanded': boolean;
				}
			]
		>;
		placement?: 'bottom-start' | 'bottom-end';
		/** Which side of the trigger the content opens on, if there is room. */
		side?: 'top' | 'bottom';
	} = $props();

	let triggerRef = $state<HTMLDivElement | null>(null);
	let contentRef = $state<HTMLDivElement | null>(null);

	const GAP = 8;

	/** Next to the button, and inside the window. */
	function place() {
		if (!triggerRef || !contentRef) return;
		const button = triggerRef.getBoundingClientRect();
		const { offsetWidth: width, offsetHeight: height } = contentRef;
		const above = button.top - GAP - height;
		const below = button.bottom + GAP;
		const fits = { top: above >= GAP, bottom: below + height <= innerHeight - GAP };
		const other = side === 'top' ? 'bottom' : 'top';
		const top =
			(fits[side as 'top' | 'bottom'] || !fits[other] ? side : other) === 'top' ? above : below;
		const left = placement === 'bottom-end' ? button.right - width : button.left;
		const within = (value: number, size: number, room: number) =>
			Math.max(GAP, Math.min(value, room - size - GAP));
		contentRef.style.top = `${within(top, height, innerHeight)}px`;
		contentRef.style.left = `${within(left, width, innerWidth)}px`;
		// Taller than the window it scrolls. Otherwise its shadow may reach out.
		contentRef.style.overflowY =
			contentRef.scrollHeight > innerHeight - 2 * GAP ? 'auto' : 'visible';
	}

	/** Some are only there on a phone. */
	const items = () =>
		[
			...(contentRef?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? [])
		].filter((item) => item.offsetParent !== null);

	/** Where an arrow leads, around the ends. */
	const STEPS: Record<string, (index: number, count: number) => number> = {
		ArrowDown: (index, count) => (index + 1) % count,
		ArrowUp: (index, count) => (index <= 0 ? count : index) - 1,
		Home: () => 0,
		End: (_, count) => count - 1
	};

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			// Only the menu closes, not the dialog it may be in.
			event.stopPropagation();
			close();
			return;
		}
		if (event.key === 'Tab') return close();
		const step = STEPS[event.key];
		const choices = items();
		if (!step || choices.length === 0) return;
		event.preventDefault();
		choices[step(choices.indexOf(document.activeElement as HTMLElement), choices.length)].focus();
	}

	/** Back to the button, unless the focus has already gone somewhere on purpose. */
	function close() {
		if (contentRef?.contains(document.activeElement)) {
			triggerRef?.querySelector<HTMLElement>('button')?.focus();
		}
		open = false;
	}

	// An item that closes the menu goes away with it, so the focus leaves before.
	$effect.pre(() => {
		if (!open) close();
	});

	function handleClickOutside(event: MouseEvent) {
		const target = event.target as Node;
		if (!contentRef?.contains(target) && !triggerRef?.contains(target)) open = false;
	}

	$effect(() => {
		if (!open) return;
		void tick().then(() => {
			contentRef?.showPopover();
			place();
			items()[0]?.focus({ preventScroll: true });
		});
		// In whatever part of the page it scrolls.
		window.addEventListener('scroll', place, { capture: true, passive: true });
		window.addEventListener('resize', place);
		// One of its items may unfold more of them.
		const observer = new ResizeObserver(place);
		void tick().then(() => contentRef && observer.observe(contentRef));
		document.addEventListener('keydown', handleKeyDown);
		document.addEventListener('click', handleClickOutside, { capture: true });
		return () => {
			window.removeEventListener('scroll', place, { capture: true });
			window.removeEventListener('resize', place);
			observer.disconnect();
			document.removeEventListener('keydown', handleKeyDown);
			document.removeEventListener('click', handleClickOutside, { capture: true });
		};
	});
</script>

<div class="relative inline-block" bind:this={triggerRef}>
	{@render trigger({
		onclick: () => (open = !open),
		'aria-haspopup': 'menu',
		'aria-expanded': open
	})}
</div>

{#if open}
	<div
		bind:this={contentRef}
		popover="manual"
		class="fixed inset-auto m-0 max-h-[calc(100dvh-1rem)] overflow-visible bg-transparent text-inherit"
	>
		{@render children()}
	</div>
{/if}
