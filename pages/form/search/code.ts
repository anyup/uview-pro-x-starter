/**
 * search 演示代码片段
 * 每个片段为可直接运行的完整示例（含 template / script / style）
 */

/** 基础用法 */
const basic = `
<template>
    <ux-search v-model="value" @search="onSearch" />
</template>

<script setup lang="ts">
const value = ref<string>('');

const onSearch = (val: string) => {
    uni.showToast({ title: '搜索: ' + val, icon: 'none' });
};
</script>
`;

/** 搜索框形状 */
const shape = `
<template>
    <!-- 两档形状全演示：square 小圆角（4px，不传即此档） / round 胶囊 -->
    <ux-search v-model="squareValue" shape="square" />
    <ux-search v-model="roundValue" shape="round" />
</template>

<script setup lang="ts">
const squareValue = ref<string>('');
const roundValue = ref<string>('');
</script>
`;

/** 清除控件 */
const clearable = `
<template>
    <ux-search v-model="value" :clearabled="true" />
</template>

<script setup lang="ts">
const value = ref<string>('可清除内容');
</script>
`;

/** 右侧控件 */
const action = `
<template>
    <ux-search v-model="value" :show-action="true" @custom="onCustom" />
</template>

<script setup lang="ts">
const value = ref<string>('');

const onCustom = (val: string) => {
    uni.showToast({ title: '点击了右侧按钮: ' + val, icon: 'none' });
};
</script>
`;

/** 右侧按钮样式 */
const actionStyle = `
<template>
    <ux-search v-model="value" :action-style="actionStyle" :action-text-style="actionTextStyle" @custom="onCustom" />
</template>

<script setup lang="ts">
import { $u, type JsonObject } from '@/uni_modules/uview-pro-x';

const value = ref<string>('');

const actionStyle = computed((): JsonObject => {
    const style: JsonObject = {
        width: 72,
        height: '32px',
        padding: '0 12px',
        background: $u.color.primary ?? '',
        borderRadius: '8px'
    };
    return style;
});

const actionTextStyle: JsonObject = {
    color: '#ffffff',
    fontSize: '14px'
};

const onCustom = (val: string) => {
    uni.showToast({ title: '点击了右侧按钮: ' + val, icon: 'none' });
};
</script>
`;

/** 自定义右侧按钮插槽 */
const actionSlot = `
<template>
    <ux-search v-model="value" :action-style="actionSlotStyle" @custom="onCustom">
        <template #action>
            <ux-badge :count="filterCount" :offset="slotBadgeOffset" :custom-style="slotBadgeStyle">
                <view class="action-btn" @click.stop="toggleFilter">
                    <ux-icon name="list" size="14" :color="slotColor" />
                    <text class="action-btn-text" :style="'color:' + slotColor">筛选</text>
                </view>
            </ux-badge>
        </template>
    </ux-search>
</template>

<script setup lang="ts">
import { $u, type JsonObject } from '@/uni_modules/uview-pro-x';

const value = ref<string>('');
/** 筛选条件数量（点击插槽内按钮切换，角标随状态显示） */
const filterCount = ref(0);
/** 图标/文字跟随主题主色 */
const slotColor = computed((): string => $u.color.primary ?? '');

const actionSlotStyle = computed((): JsonObject => {
    const style: JsonObject = {
        width: 84,
        height: '32px',
        background: $u.color.primaryLight ?? '',
        borderRadius: '16px'
    };
    return style;
});
/** ux-badge 角标位置 [top, right]，缩在按钮盒内不被裁剪 */
const slotBadgeOffset: number[] = [2, 4];
/** ux-badge 包裹层撑满按钮盒宽度，角标贴右上角 */
const slotBadgeStyle: JsonObject = {
    width: '100%'
};

/** 插槽内独立响应：@click.stop 阻止冒泡到组件 @custom */
const toggleFilter = () => {
    filterCount.value = filterCount.value > 0 ? 0 : 3;
};

const onCustom = (val: string) => {
    uni.showToast({ title: '点击了右侧按钮: ' + val, icon: 'none' });
};
</script>

<style lang="scss">
.action-btn {
    width: 100%;
    height: 32px;
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
}

.action-btn-text {
    font-size: 12px;
    margin-left: 4px;
}
</style>
`;

/** 动画展开 */
const animation = `
<template>
    <ux-search v-model="value" :animation="true" />
</template>

<script setup lang="ts">
const value = ref<string>('');
</script>
`;

/** 输入框对齐方式 */
const align = `
<template>
    <ux-search v-model="value" input-align="center" />
</template>

<script setup lang="ts">
const value = ref<string>('');
</script>
`;

export const codes = {
    basic,
    shape,
    clearable,
    action,
    actionStyle,
    actionSlot,
    animation,
    align
};
