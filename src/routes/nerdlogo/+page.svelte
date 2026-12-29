<script lang="ts">
	import Navbar from '$lib/Navbar.svelte';
	import { buildNerdLogo, LOGO_HEIGHT, LOGO_WIDTH } from './nerdLogo';
	import type { LogoBackground } from './nerdLogo';

	const PNG_WIDTH = 2400;
	const PNG_HEIGHT = Math.round((PNG_WIDTH * LOGO_HEIGHT) / LOGO_WIDTH);

	const currentYear = new Date().getFullYear();
	let yearInput: number | null = currentYear; // null while the field is empty
	let year = currentYear; // last valid year entered

	$: yearIsValid = yearInput !== null && /^[1-9]\d{3}$/.test(String(yearInput));
	$: if (yearInput !== null && yearIsValid) year = yearInput;

	let variants: { background: LogoBackground; title: string; svg: string }[];
	$: variants = [
		{
			background: 'transparent',
			title: 'Transparent background',
			svg: buildNerdLogo(year, 'transparent')
		},
		{ background: 'black', title: 'Black background', svg: buildNerdLogo(year, 'black') }
	];

	let error = '';

	const toDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

	function save(blob: Blob, year: number, background: LogoBackground, extension: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `NERD_Logo_${year}${background === 'black' ? '_black' : ''}.${extension}`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	function downloadSvg(svg: string, background: LogoBackground) {
		save(new Blob([svg], { type: 'image/svg+xml' }), year, background, 'svg');
	}

	async function downloadPng(svg: string, background: LogoBackground) {
		error = '';
		const pngYear = year; // the field may change while the image renders
		try {
			const image = new Image();
			// Rasterize at full size, some browsers otherwise scale up a small bitmap
			image.src = toDataUrl(
				svg.replace(/width="[^"]+" height="[^"]+"/, `width="${PNG_WIDTH}" height="${PNG_HEIGHT}"`)
			);
			await image.decode();

			const canvas = document.createElement('canvas');
			canvas.width = PNG_WIDTH;
			canvas.height = PNG_HEIGHT;
			const ctx = canvas.getContext('2d');
			if (!ctx) throw new Error('Canvas is not available');
			if (background === 'black') {
				// The SVG's own background can leave the outermost pixels partly transparent
				ctx.fillStyle = '#000';
				ctx.fillRect(0, 0, PNG_WIDTH, PNG_HEIGHT);
			}
			ctx.drawImage(image, 0, 0, PNG_WIDTH, PNG_HEIGHT);

			const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
			if (!blob) throw new Error('Could not encode the PNG');
			save(blob, pngYear, background, 'png');
		} catch (e) {
			error = `PNG download failed: ${e instanceof Error ? e.message : e}`;
		}
	}
</script>

<Navbar />

<div class="container mt-4">
	<h1>NERD Logo {year}</h1>
	<p>Download the New England Robotics Derby logo for any year.</p>

	<div class="mb-4">
		<label class="form-label" for="year">Year</label>
		<div class="d-flex gap-2">
			<input
				id="year"
				class="form-control year"
				class:is-invalid={!yearIsValid}
				type="number"
				min="1000"
				max="9999"
				step="1"
				aria-describedby="year-error"
				bind:value={yearInput}
			/>
			{#if yearInput !== currentYear}
				<button class="btn btn-outline-secondary" on:click={() => (yearInput = currentYear)}>
					Reset to {currentYear}
				</button>
			{/if}
		</div>
		<div id="year-error" class="text-danger small mt-1" aria-live="polite">
			{#if !yearIsValid}Enter a four digit year.{/if}
		</div>
	</div>

	{#if error}
		<div class="alert alert-danger" role="alert">{error}</div>
	{/if}

	<div class="row g-4">
		{#each variants as { background, title, svg }}
			<div class="col-md-6">
				<div class="card">
					<div class="card-img-top preview" class:checkerboard={background === 'transparent'}>
						<img src={toDataUrl(svg)} alt="NERD logo {year}, {title.toLowerCase()}" />
					</div>
					<div class="card-body">
						<h2 class="card-title h5">{title}</h2>
						<button
							class="btn btn-primary"
							disabled={!yearIsValid}
							on:click={() => downloadPng(svg, background)}
						>
							Download PNG
						</button>
						<button
							class="btn btn-outline-primary"
							disabled={!yearIsValid}
							on:click={() => downloadSvg(svg, background)}
						>
							Download SVG
						</button>
					</div>
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.year {
		width: 8rem;
	}
	.preview {
		overflow: hidden;
	}
	.preview img {
		display: block;
		width: 100%;
	}
	.checkerboard {
		background: repeating-conic-gradient(#e4e4e4 0% 25%, #fff 0% 50%) 0 0 / 24px 24px;
	}
</style>
