/**
 * 计数器 Store（setup store 写法）：工具示例页用它演示跨页面状态共享
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', () => {
	// state
	const count = ref<number>(0)

	// getters
	const doubleCount = computed((): number => count.value * 2)

	// actions
	function increment(): void {
		count.value++
	}

	function decrement(): void {
		count.value--
	}

	function reset(): void {
		count.value = 0
	}

	return {
		count,
		doubleCount,
		increment,
		decrement,
		reset
	}
})