/**
 * verificationCode 演示代码片段
 * 每个片段为可直接运行的完整示例（含 template / script）
 * 说明：组件不提供界面，只回传提示语；按钮与文字由页面自己铺，点击前用实例 canGetCode 判断是否可再次获取
 */

/** 基础用法 */
const basic = `
<template>
    <ux-verification-code
        ref="codeRef"
        :seconds="5"
        @change="onChange"
        @start="onStart"
        @end="onEnd"
    />
    <ux-row :gutter="8">
        <ux-col :span="6">
            <ux-button size="small" type="primary" @click="onGet">{{ label }}</ux-button>
        </ux-col>
        <ux-col :span="6">
            <ux-button size="small" @click="onReset">重置</ux-button>
        </ux-col>
    </ux-row>
</template>

<script setup lang="ts">
const codeRef = ref<any | null>(null);
const tip = ref<string>('');

// @change 每秒回传当前提示语（开始前 / 倒计时中 / 结束后），直接绑到按钮文字上
const label = computed((): string => (tip.value != '' ? tip.value : '获取验证码'));

function onChange(text: string): void {
    tip.value = text;
}

// 组件自身不弹任何提示，开始与结束由业务自行处理
function onStart(): void {
    uni.showToast({ title: '开始倒计时', icon: 'none' });
}

function onEnd(): void {
    uni.showToast({ title: '倒计时结束', icon: 'none' });
}

// 点击前先看实例 canGetCode，为 false 说明还在倒计时
function onGet(): void {
    const inst = codeRef.value;
    if (inst == null) return;
    if (!inst.canGetCode) {
        uni.showToast({ title: '倒计时中，请稍候', icon: 'none' });
        return;
    }
    inst.start();
}

function onReset(): void {
    codeRef.value?.reset();
}
</script>
`;

/** 自定义秒数 */
const seconds = `
<template>
    <ux-subsection :list="options" :current="index" @change="onSelect" />
    <ux-gap :height="10" />
    <ux-verification-code ref="codeRef" :seconds="seconds" @change="onChange" />
    <ux-button size="small" type="primary" @click="onGet">{{ label }}</ux-button>
</template>

<script setup lang="ts">
import type { SubsectionListItem } from '@/uni_modules/uview-pro-x';

const codeRef = ref<any | null>(null);
const index = ref<number>(0);
const tip = ref<string>('');

const options: SubsectionListItem[] = [{ name: '60 秒' }, { name: '30 秒' }, { name: '10 秒' }];

// seconds 支持 number 与字符串，值变化时组件内部剩余秒数同步复位
const seconds = computed((): number => (index.value === 0 ? 60 : index.value === 1 ? 30 : 10));

const label = computed((): string => (tip.value != '' ? tip.value : '获取验证码'));

// 切换秒数时先重置，避免进行中的倒计时继续沿用旧秒数
function onSelect(i: number): void {
    codeRef.value?.reset();
    index.value = i;
    tip.value = '';
}

function onChange(text: string): void {
    tip.value = text;
}

function onGet(): void {
    codeRef.value?.start();
}
</script>
`;

/** 自定义文案 */
const customText = `
<template>
    <ux-subsection :list="options" :current="index" @change="onSelect" />
    <ux-gap :height="10" />
    <ux-verification-code
        ref="codeRef"
        :seconds="30"
        :start-text="startText"
        :change-text="changeText"
        :end-text="endText"
        @change="onChange"
    />
    <ux-button size="small" type="primary" @click="onGet">{{ label }}</ux-button>
</template>

<script setup lang="ts">
import type { SubsectionListItem } from '@/uni_modules/uview-pro-x';

const codeRef = ref<any | null>(null);
const index = ref<number>(0);
const tip = ref<string>('');

const options: SubsectionListItem[] = [{ name: '默认文案' }, { name: '{s} 占位' }, { name: 'X 占位' }];

// 三个文案 prop 传空串时取语言包默认文案
const startText = computed((): string => (index.value === 0 ? '' : index.value === 1 ? '发送验证码' : '重新发送验证码'));
// change-text 含 {s} 时替换全部 {s}；不含 {s} 时按 v1 规则替换首个 x/X
const changeText = computed((): string => (index.value === 1 ? '还有 {s} 秒后可重发' : index.value === 2 ? 'X秒后可重发' : ''));
const endText = computed((): string => (index.value === 0 ? '' : '重新发送'));

const label = computed((): string => (tip.value != '' ? tip.value : (startText.value != '' ? startText.value : '获取验证码')));

function onSelect(i: number): void {
    codeRef.value?.reset();
    index.value = i;
    tip.value = '';
}

function onChange(text: string): void {
    tip.value = text;
}

function onGet(): void {
    codeRef.value?.start();
}
</script>
`;

/** 续接倒计时 */
const keepRunning = `
<template>
    <!-- 两个实例各传不同 unique-key：存储 key = unique-key + '_$uCountDownTimestamp' -->
    <ux-verification-code
        ref="loginRef"
        :seconds="30"
        :keep-running="true"
        unique-key="login"
        @change="onLoginChange"
    />
    <ux-button size="small" type="primary" @click="onLoginGet">{{ loginLabel }}</ux-button>
    <ux-gap :height="10" />
    <ux-verification-code
        ref="registerRef"
        :seconds="30"
        :keep-running="true"
        unique-key="register"
        @change="onRegisterChange"
    />
    <ux-button size="small" type="primary" @click="onRegisterGet">{{ registerLabel }}</ux-button>
</template>

<script setup lang="ts">
const loginRef = ref<any | null>(null);
const registerRef = ref<any | null>(null);
const loginTip = ref<string>('');
const registerTip = ref<string>('');

// 开启 keep-running 后到期时间戳写入本地存储，H5 刷新或离开页面再进入时按剩余秒数续接
const loginLabel = computed((): string => (loginTip.value != '' ? loginTip.value : '获取验证码'));
const registerLabel = computed((): string => (registerTip.value != '' ? registerTip.value : '获取验证码'));

function onLoginChange(text: string): void {
    loginTip.value = text;
}

function onRegisterChange(text: string): void {
    registerTip.value = text;
}

function onLoginGet(): void {
    loginRef.value?.start();
}

function onRegisterGet(): void {
    registerRef.value?.start();
}
</script>
`;

/** 中途重置 */
const resetMethod = `
<template>
    <ux-verification-code ref="codeRef" :seconds="60" @change="onChange" @start="onStart" @end="onEnd" />
    <ux-row :gutter="8">
        <ux-col :span="6">
            <ux-button size="small" type="primary" @click="onGet">{{ label }}</ux-button>
        </ux-col>
        <ux-col :span="6">
            <ux-button size="small" @click="onReset">重置</ux-button>
        </ux-col>
    </ux-row>
</template>

<script setup lang="ts">
const codeRef = ref<any | null>(null);
const tip = ref<string>('');

const label = computed((): string => (tip.value != '' ? tip.value : '获取验证码'));

function onChange(text: string): void {
    tip.value = text;
}

function onStart(): void {
    uni.showToast({ title: '开始倒计时', icon: 'none' });
}

function onEnd(): void {
    uni.showToast({ title: '倒计时结束', icon: 'none' });
}

function onGet(): void {
    codeRef.value?.start();
}

// 倒计时中途 reset()：清定时器、canGetCode 恢复 true，提示语切回开始前文案
function onReset(): void {
    codeRef.value?.reset();
}
</script>
`;

export const codes = {
    basic,
    seconds,
    customText,
    keepRunning,
    resetMethod
};
