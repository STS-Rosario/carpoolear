<template>
    <div
        class="banner-carousel"
        @mouseenter="paused = true"
        @mouseleave="paused = false"
    >
        <div class="banner-carousel__viewport">
            <a
                v-for="(slide, index) in slides"
                :key="index"
                :href="slideHref(slide)"
                :target="slideTarget(slide)"
                class="banner-carousel__slide"
                :class="{ 'banner-carousel__slide--active': index === activeIndex }"
                @click.prevent="onSlideClick(slide, $event)"
            >
                <img alt="" :src="slideImageSrc(slide)" />
            </a>
        </div>
        <div
            v-if="slides.length > 1"
            class="banner-carousel__dots"
            role="tablist"
            aria-label="Banner"
        >
            <button
                v-for="(slide, index) in slides"
                :key="`dot-${index}`"
                type="button"
                class="banner-carousel__dot"
                :class="{ 'banner-carousel__dot--active': index === activeIndex }"
                :aria-label="`Banner ${index + 1}`"
                :aria-selected="index === activeIndex ? 'true' : 'false'"
                @click="goTo(index)"
            />
        </div>
    </div>
</template>

<script>
const DEFAULT_INTERVAL_MS = 5000;

export default {
    name: 'AppBannerCarousel',
    props: {
        slides: {
            type: Array,
            required: true
        },
        intervalMs: {
            type: Number,
            default: DEFAULT_INTERVAL_MS
        },
        resolveImageSrc: {
            type: Function,
            default: null
        },
        isInternalUrl: {
            type: Function,
            default: null
        },
        onNavigate: {
            type: Function,
            default: null
        }
    },
    emits: ['slide-click'],
    data() {
        return {
            activeIndex: 0,
            paused: false,
            timerId: null
        };
    },
    watch: {
        slides: {
            handler() {
                this.activeIndex = 0;
                this.restartTimer();
            },
            deep: true
        },
        paused() {
            this.restartTimer();
        },
        intervalMs() {
            this.restartTimer();
        }
    },
    mounted() {
        this.restartTimer();
    },
    beforeUnmount() {
        this.clearTimer();
    },
    methods: {
        slideImageSrc(slide) {
            const image = slide && slide.image;
            if (this.resolveImageSrc) {
                return this.resolveImageSrc(image);
            }
            return image;
        },
        slideHref(slide) {
            const url = slide && slide.url;
            return typeof url === 'string' && url ? url : '#';
        },
        slideTarget(slide) {
            if (this.isInternalUrl && this.isInternalUrl(this.slideHref(slide))) {
                return null;
            }
            return '_blank';
        },
        goTo(index) {
            if (index < 0 || index >= this.slides.length) {
                return;
            }
            this.activeIndex = index;
            this.restartTimer();
        },
        advance() {
            if (this.slides.length <= 1) {
                return;
            }
            this.activeIndex = (this.activeIndex + 1) % this.slides.length;
        },
        clearTimer() {
            if (this.timerId != null) {
                clearInterval(this.timerId);
                this.timerId = null;
            }
        },
        restartTimer() {
            this.clearTimer();
            if (this.paused || this.slides.length <= 1) {
                return;
            }
            this.timerId = setInterval(() => {
                this.advance();
            }, this.intervalMs);
        },
        onSlideClick(slide, event) {
            this.$emit('slide-click', slide, event);
            if (this.onNavigate) {
                this.onNavigate(slide, event);
            }
        }
    }
};
</script>

<style scoped>
.banner-carousel {
    position: relative;
    margin: 1em 0 0 0;
    display: block;
}

.banner-carousel__viewport {
    position: relative;
    width: 100%;
}

.banner-carousel__slide {
    display: none;
    width: 100%;
}

.banner-carousel__slide--active {
    display: block;
}

.banner-carousel__slide img {
    width: 100%;
    height: auto;
    display: block;
}

.banner-carousel__dots {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0.75rem;
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    pointer-events: auto;
}

.banner-carousel__dot {
    width: 0.5rem;
    height: 0.5rem;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.55);
    cursor: pointer;
}

.banner-carousel__dot--active {
    background: #fff;
}
</style>