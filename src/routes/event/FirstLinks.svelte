<script lang="ts">
	import { getFirstLinks } from '$lib/firstEvents';

	export let event: any;

	$: links = getFirstLinks(event);
</script>

{#if links}
	<div class="d-grid gap-2">
		<a href={links.frcEvents} target="_blank" rel="noopener" class="btn btn-primary">
			FRC Events ↗
		</a>
		<a href={links.firstInspires} target="_blank" rel="noopener" class="btn btn-primary">
			FIRST Inspires Event Page ↗
		</a>
	</div>
{/if}
