/**
 * dropdown 演示代码片段
 * 每个片段为可直接运行的完整示例（含 template / script）
 */

/** 基础用法 */
const basic = `
<template>
    <ux-dropdown @open="onOpen" @close="onClose" @change="onChange">
        <ux-dropdown-item v-model="sort" name="sort" title="排序" :options="sortOptions" />
        <ux-dropdown-item v-model="filter" name="filter" title="筛选" :options="filterOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const sort = ref<string | number>('');
const filter = ref<string | number>('');

const sortOptions: DropdownOption[] = [
    { label: '综合排序', value: 'default' },
    { label: '销量优先', value: 'sales' },
    { label: '价格从低到高', value: 'priceAsc' }
];

const filterOptions: DropdownOption[] = [
    { label: '全部', value: 'all' },
    { label: '促销中', value: 'onSale' }
];

function onOpen(): void {
    console.log('面板已展开');
}

function onClose(): void {
    console.log('面板开始收起');
}

function onChange(name: string): void {
    console.log('当前激活项', name);
}
</script>
`;

/** 选中后文案：面板留全称，菜单栏换成短文案；highlight-selected 控制收起后是否保持激活色 */
const selected = `
<template>
    <view style="display: flex; flex-direction: row; align-items: center; justify-content: space-between;">
        <text style="font-size: 14px; color: #606266;">选中后常亮</text>
        <ux-switch v-model="highlightOn" />
    </view>
    <ux-gap :height="10"></ux-gap>
    <ux-dropdown>
        <ux-dropdown-item v-model="sort" name="sort" title="排序" :options="sortOptions" :highlight-selected="highlightOn" />
        <ux-dropdown-item v-model="area" name="area" title="区域" title-name="text" :options="areaOptions" :highlight-selected="highlightOn" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const sort = ref<string | number>('default');
const area = ref<string | number>('');
/** 打开时有选中值的标题收起后保持激活色，关闭时只在展开期间高亮 */
const highlightOn = ref<boolean>(true);

/** label 是面板里显示的全称，title 是选中后菜单栏显示的短文案；不给 title 就回退 label */
const sortOptions: DropdownOption[] = [
    { label: '综合排序', title: '综合', value: 'default' },
    { label: '销量优先', title: '销量', value: 'sales' },
    { label: '价格从低到高', title: '低价', value: 'priceAsc' }
];

/** 短文案字段叫 text 时，用 title-name 指认 */
const areaOptions = [
    { label: '不限区域', text: '不限', value: 'all' },
    { label: '王府井大街', text: '王府井', value: 'wangfujing' },
    { label: '三里屯太古里', text: '三里屯', value: 'sanlitun' }
] as unknown as DropdownOption[];
</script>
`;

/** 自定义面板与字段适配 */
const custom = `
<template>
    <ux-dropdown>
        <ux-dropdown-item name="quick" title="快捷筛选">
            <view style="padding: 12px;">
                <ux-button size="small" text="只看新品" @click="onPick"></ux-button>
            </view>
        </ux-dropdown-item>
        <ux-dropdown-item
            v-model="city"
            name="city"
            title="城市"
            label-name="text"
            value-name="id"
            :options="cityOptions"
        />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const city = ref<string | number>('');

/** 字段名不是 label / value 时，用 label-name 与 value-name 指认 */
const cityOptions = [
    { text: '北京', id: 1 },
    { text: '上海', id: 2 },
    { text: '广州', id: 3 }
] as unknown as DropdownOption[];

function onPick(): void {
    console.log('点了插槽里的按钮');
}
</script>
`;

/** 展开方向 */
const direction = `
<template>
    <ux-dropdown direction="up">
        <ux-dropdown-item v-model="sort" name="sort" title="排序" :options="sortOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const sort = ref<string | number>('');

const sortOptions: DropdownOption[] = [
    { label: '综合排序', value: 'default' },
    { label: '销量优先', value: 'sales' },
    { label: '价格从低到高', value: 'priceAsc' }
];
</script>
`;

/** 菜单栏样式 */
const menuStyle = `
<template>
    <ux-dropdown
        height="52"
        title-size="16"
        arrow-icon="arrow-down-fill"
        arrow-icon-size="16"
        active-color="#2979ff"
        inactive-color="#606266"
        :border-bottom="true"
    >
        <ux-dropdown-item v-model="sort" name="sort" title="排序" :options="sortOptions" />
        <ux-dropdown-item v-model="filter" name="filter" title="筛选" :options="filterOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const sort = ref<string | number>('');
const filter = ref<string | number>('');

const sortOptions: DropdownOption[] = [
    { label: '综合排序', value: 'default' },
    { label: '销量优先', value: 'sales' }
];

const filterOptions: DropdownOption[] = [
    { label: '全部', value: 'all' },
    { label: '促销中', value: 'onSale' }
];
</script>
`;

/** 面板与遮罩 */
const mask = `
<template>
    <ux-dropdown
        mask-bg-color="rgba(0, 0, 0, 0)"
        :panel-border="true"
        :mask-close-able="false"
        :duration="800"
        :border-radius="12"
    >
        <ux-dropdown-item v-model="sort" name="sort" title="排序" :options="sortOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const sort = ref<string | number>('');

const sortOptions: DropdownOption[] = [
    { label: '综合排序', value: 'default' },
    { label: '销量优先', value: 'sales' }
];
</script>
`;

/** 固定在顶部 */
const fixed = `
<template>
    <ux-dropdown navbar="default" :fixed="true" :offset-top="20" :z-index="1200">
        <ux-dropdown-item v-model="sort" name="sort" title="排序" :options="sortOptions" />
        <ux-dropdown-item v-model="filter" name="filter" title="筛选" :options="filterOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const sort = ref<string | number>('');
const filter = ref<string | number>('');

const sortOptions: DropdownOption[] = [
    { label: '综合排序', value: 'default' },
    { label: '销量优先', value: 'sales' }
];

const filterOptions: DropdownOption[] = [
    { label: '全部', value: 'all' },
    { label: '促销中', value: 'onSale' }
];
</script>
`;

/** 禁用与隐藏 */
const disabled = `
<template>
    <ux-dropdown>
        <ux-dropdown-item v-model="sort" name="sort" title="排序（禁用）" disabled :options="sortOptions" />
        <ux-dropdown-item v-model="filter" name="filter" title="筛选" :show="false" :options="filterOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const sort = ref<string | number>('');
const filter = ref<string | number>('');

const sortOptions: DropdownOption[] = [
    { label: '综合排序', value: 'default' },
    { label: '销量优先', value: 'sales' }
];

const filterOptions: DropdownOption[] = [
    { label: '全部', value: 'all' },
    { label: '促销中', value: 'onSale' }
];
</script>
`;

/** 长列表与实例方法 */
const long = `
<template>
    <ux-row :gutter="8">
        <ux-col :span="4">
            <ux-button size="small" type="primary" text="打开" @click="onOpen"></ux-button>
        </ux-col>
        <ux-col :span="4">
            <ux-button size="small" text="关闭" @click="onClose"></ux-button>
        </ux-col>
        <ux-col :span="4">
            <ux-button size="small" text="重测" @click="onRefresh"></ux-button>
        </ux-col>
    </ux-row>
    <ux-gap :height="10" />
    <ux-dropdown ref="dropdownRef">
        <ux-dropdown-item v-model="area" name="area" title="区域" :max-height="180" :options="areaOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

const area = ref<string | number>('');
const dropdownRef = ref<any>(null);

/** 长列表交给 max-height 截断，超出部分在面板内滚动 */
const areaOptions: DropdownOption[] = [];
for (let i = 1; i <= 20; i++) {
    areaOptions.push({ label: '区域 ' + i.toString(), value: i });
}

function onOpen(): void {
    dropdownRef.value?.open('area');
}

function onClose(): void {
    dropdownRef.value?.close();
}

function onRefresh(): void {
    dropdownRef.value?.refresh();
}
</script>
`;

/** 业务组合：列表筛选条 */
const combo = `
<template>
    <view style="display: flex; flex-direction: row; align-items: center; height: 44px; background-color: #ffffff;">
        <view style="flex: 3; display: flex; flex-direction: row; align-items: center; justify-content: center; height: 44px;" @click="onLocationTap">
            <ux-icon name="map" color="#606266" size="16"></ux-icon>
            <text :max-lines="1" style="font-size: 14px; color: #606266; max-width: 72px; min-width: 0; flex-shrink: 1; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 1;">北京市朝阳区三里屯太古里</text>
            <ux-icon name="arrow-down" color="#606266" size="12"></ux-icon>
        </view>
        <view style="flex: 3; display: flex; flex-direction: row; align-items: center; justify-content: center; height: 44px;">
            <ux-dropdown ref="comboRef" :border-bottom="false" panel-width="screen" :title-size="14" @change="onComboChange">
                <ux-dropdown-item v-model="recommend" name="sort" title="综合推荐" :options="recommendOptions" :highlight-selected="recommendActive" />
            </ux-dropdown>
        </view>
        <view style="flex: 2; display: flex; flex-direction: row; align-items: center; justify-content: center; height: 44px;" @click="onSalesTap">
            <text :style="salesTextStyle">{{ salesLabel }}</text>
        </view>
        <view style="flex: 2; display: flex; flex-direction: row; align-items: center; justify-content: center; height: 44px;" @click="onFilterTap">
            <text style="font-size: 14px; color: #606266;">筛选</text>
            <ux-icon name="list-dot" color="#606266" size="16"></ux-icon>
        </view>
    </view>
    <ux-gap :height="10"></ux-gap>
    <ux-alert-tips type="primary" :show-icon="true" :title="tip"></ux-alert-tips>
</template>

<script setup lang="ts">
import type { DropdownOption } from '@/uni_modules/uview-pro-x';

/** 排序组当前高亮项：综合推荐与销量二选一，位置与筛选不参与 */
const sortKey = ref<'recommend' | 'sales'>('recommend');
const salesAsc = ref<boolean>(false);
const recommend = ref<string | number>('');
const tip = ref<string>('位置与筛选只发事件，销量直接高亮，综合推荐展开面板。');
const comboRef = ref<any>(null);

/**
 * 综合推荐高亮：选中过值才亮，切到销量时一律不亮；
 * 高亮撤掉了，标题仍停在所选文案上
 */
const recommendActive = computed((): boolean => {
    if (sortKey.value != 'recommend') return false;
    return recommend.value != '';
});

const recommendOptions: DropdownOption[] = [
    { label: '综合', value: 'default' },
    { label: '好评优先', value: 'good' },
    { label: '新品优先', value: 'new' }
];

/** 销量文案：高亮时带升降序箭头，不另做面板 */
const salesLabel = computed((): string => {
    if (sortKey.value != 'sales') return '销量';
    return salesAsc.value ? '销量 ↑' : '销量 ↓';
});

const salesTextStyle = computed((): string => {
    return sortKey.value == 'sales'
        ? 'font-size: 14px; color: #2979ff; font-weight: bold;'
        : 'font-size: 14px; color: #606266;';
});

/** 位置：只触发业务，标题不上色 */
function onLocationTap(): void {
    comboRef.value?.close();
    tip.value = '位置：交给业务弹窗，标题不参与高亮';
}

/** 筛选：同上 */
function onFilterTap(): void {
    comboRef.value?.close();
    tip.value = '筛选：交给业务弹窗，标题不参与高亮';
}

/**
 * 销量：排序组互斥，点一下直接高亮，再点一下切升降序；
 * 综合推荐只留已选文案，高亮交给 highlight-selected 撤掉
 */
function onSalesTap(): void {
    comboRef.value?.close();
    if (sortKey.value == 'sales') {
        salesAsc.value = !salesAsc.value;
    } else {
        sortKey.value = 'sales';
        salesAsc.value = false;
    }
    tip.value = '排序切到销量：无面板，直接高亮';
}

/** 综合推荐展开即视为排序组切回综合推荐；收起时 name 为空，不处理 */
function onComboChange(name: string): void {
    if (name == '') return;
    sortKey.value = 'recommend';
    tip.value = '排序切到综合推荐：展开面板';
}
</script>
`;

/** 面板宽度与水平对齐 */
const panelSize = `
<template>
    <ux-subsection :list="widthOptions" :current="widthIndex" @change="onWidthChange" />
    <ux-gap :height="10"></ux-gap>
    <ux-dropdown :panel-width="panelWidth">
        <ux-dropdown-item v-model="sort" name="sort" title="排序" :options="sortOptions" />
        <!-- 单项 panel-width 优先于父级 -->
        <ux-dropdown-item v-model="filter" name="filter" title="筛选" :panel-width="120" :options="filterOptions" />
    </ux-dropdown>
</template>

<script setup lang="ts">
import type { DropdownOption, SubsectionListItem } from '@/uni_modules/uview-pro-x';

const widthOptions: SubsectionListItem[] = [
    { name: '跟随菜单栏' },
    { name: '铺满视口' },
    { name: '固定 180' }
];
const widthIndex = ref<number>(0);
/** menu / screen / 数值，数值按 config.unit；百分比相对视口宽 */
const panelWidth = computed((): string | number => {
    if (widthIndex.value == 1) return 'screen';
    return widthIndex.value == 2 ? 180 : 'menu';
});

const sort = ref<string | number>('');
const sortOptions: DropdownOption[] = [
    { label: '默认', value: 'default' },
    { label: '最新', value: 'new' }
];
/** 第二个标题：多标题时面板以正在展开的那一项为中心 */
const filter = ref<string | number>('');
const filterOptions: DropdownOption[] = [
    { label: '全部', value: 'all' },
    { label: '有货', value: 'stock' }
];

function onWidthChange(index: number): void {
    widthIndex.value = index;
}
</script>
`;

export const codes = {
    basic,
    selected,
    custom,
    direction,
    menuStyle,
    mask,
    fixed,
    disabled,
    long,
    combo,
    panelSize
};
